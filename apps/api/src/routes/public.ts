import { Hono } from "hono";
import {
  asc,
  db,
  desc,
  eq,
  schema,
  type ProjectDbRecord,
  type SkillDbRecord,
  type TerminalCommandDbRecord,
} from "@portfolio/db";

const LANDING_PAGE_ID = "default";

function getDomain(rawUrl: string | null): string {
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

function toPublicProject(row: ProjectDbRecord) {
  const images = Array.isArray(row.images)
    ? row.images.filter((item): item is string => Boolean(item?.trim()))
    : [];
  const cover = row.thumbnail ?? images[0] ?? "";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    image: cover,
    images: images.length > 0 ? images : cover ? [cover] : [],
    tags: Array.isArray(row.techStack) ? row.techStack : [],
    gitHub: row.repoUrl ?? "",
    demo: row.url ?? "",
    domain: getDomain(row.url),
    year: row.year,
    role: row.role,
    category: row.category,
    readTime: row.readTime,
    contentHtml: row.contentHtml,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toPublicSkill(row: SkillDbRecord) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.type,
    image: row.image,
  };
}

function toPublicCommand(row: TerminalCommandDbRecord) {
  return {
    id: row.id,
    command: row.command,
    aliases: Array.isArray(row.aliases) ? row.aliases : [],
    description: row.description,
    enabled: row.enabled,
    outputType: row.outputType,
    boundSource: row.boundSource,
    heading: row.heading,
    subtitle: row.subtitle,
    keyValueRows: Array.isArray(row.keyValueRows) ? row.keyValueRows : [],
    timelineItems: Array.isArray(row.timelineItems) ? row.timelineItems : [],
    groups: Array.isArray(row.groups) ? row.groups : [],
    links: Array.isArray(row.links) ? row.links : [],
    richTextHtml: row.richTextHtml,
  };
}

export const publicRoutes = new Hono();

publicRoutes.use("*", async (c, next) => {
  await next();
  if (c.res.status === 200 && !c.req.path.includes("/terminal")) {
    c.header(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300",
    );
  }
});

/**
 * Aggregated endpoint for the Next.js homepage to fetch all portfolio content in 1 round-trip.
 */
publicRoutes.get("/portfolio", async (c) => {
  const [landingRows, projectRows, skillRows, commandRows] = await Promise.all([
    db
      .select()
      .from(schema.landingPage)
      .where(eq(schema.landingPage.id, LANDING_PAGE_ID))
      .limit(1),
    db
      .select()
      .from(schema.projects)
      .orderBy(asc(schema.projects.sortOrder), desc(schema.projects.createdAt)),
    db
      .select()
      .from(schema.skills)
      .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.createdAt)),
    db
      .select()
      .from(schema.terminalCommands)
      .where(eq(schema.terminalCommands.enabled, true))
      .orderBy(
        asc(schema.terminalCommands.sortOrder),
        asc(schema.terminalCommands.createdAt),
      ),
  ]);

  const landingPage = landingRows[0]?.content ?? null;
  const projects = projectRows.map(toPublicProject);
  const skills = skillRows.map(toPublicSkill);
  const terminalCommands = commandRows.map(toPublicCommand);

  const featuredSlugs = Array.isArray(
    (landingPage as { featuredProject?: { projectSlugs?: unknown } } | null)
      ?.featuredProject?.projectSlugs,
  )
    ? (landingPage as { featuredProject: { projectSlugs: string[] } })
        .featuredProject.projectSlugs
    : [];

  const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
  const featuredProjects =
    featuredSlugs.length > 0
      ? featuredSlugs
          .map((slug) => projectBySlug.get(slug))
          .filter((item): item is ReturnType<typeof toPublicProject> =>
            Boolean(item),
          )
      : projects.slice(0, 4);

  return c.json({
    data: {
      landingPage,
      featuredProjects,
      projects,
      skills,
      terminalCommands,
    },
  });
});

publicRoutes.get("/landing-page", async (c) => {
  const [record] = await db
    .select()
    .from(schema.landingPage)
    .where(eq(schema.landingPage.id, LANDING_PAGE_ID))
    .limit(1);

  return c.json({
    data: record?.content ?? null,
    updatedAt: record?.updatedAt ?? null,
  });
});

publicRoutes.get("/projects", async (c) => {
  const rows = await db
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.sortOrder), desc(schema.projects.createdAt));

  return c.json({ data: rows.map(toPublicProject) });
});

publicRoutes.get("/projects/:slug", async (c) => {
  const slug = c.req.param("slug");
  const [row] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.slug, slug))
    .limit(1);

  if (!row) {
    return c.json({ error: "Project not found" }, 404);
  }

  return c.json({ data: toPublicProject(row) });
});

publicRoutes.get("/skills", async (c) => {
  const rows = await db
    .select()
    .from(schema.skills)
    .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.createdAt));

  return c.json({ data: rows.map(toPublicSkill) });
});

publicRoutes.get("/terminal", async (c) => {
  const rows = await db
    .select()
    .from(schema.terminalCommands)
    .where(eq(schema.terminalCommands.enabled, true))
    .orderBy(
      asc(schema.terminalCommands.sortOrder),
      asc(schema.terminalCommands.createdAt),
    );

  c.header("Cache-Control", "no-store");
  return c.json({ data: rows.map(toPublicCommand) });
});

publicRoutes.get("/terminal/execute/:command", async (c) => {
  const rawInput = c.req.param("command").trim().toLowerCase();
  c.header("Cache-Control", "no-store");

  if (!rawInput) {
    return c.json({ error: "Command is required" }, 400);
  }

  const rows = await db
    .select()
    .from(schema.terminalCommands)
    .where(eq(schema.terminalCommands.enabled, true))
    .orderBy(
      asc(schema.terminalCommands.sortOrder),
      asc(schema.terminalCommands.createdAt),
    );

  const matched = rows.find((row) => {
    if (row.command.toLowerCase() === rawInput) return true;
    const aliases = Array.isArray(row.aliases) ? row.aliases : [];
    return aliases.some((alias) => alias.toLowerCase() === rawInput);
  });

  if (!matched) {
    return c.json({ error: `Command not found: ${rawInput}` }, 404);
  }

  const command = toPublicCommand(matched);
  let boundData: Record<string, unknown> | null = null;

  if (command.outputType === "bound") {
    switch (command.boundSource) {
      case "about":
      case "experience":
      case "education":
      case "contact":
      case "cv": {
        const [landing] = await db
          .select()
          .from(schema.landingPage)
          .where(eq(schema.landingPage.id, LANDING_PAGE_ID))
          .limit(1);
        boundData = { landingPage: landing?.content ?? null };
        break;
      }
      case "skills": {
        const skillRows = await db
          .select()
          .from(schema.skills)
          .orderBy(asc(schema.skills.sortOrder), asc(schema.skills.createdAt));
        boundData = { skills: skillRows.map(toPublicSkill) };
        break;
      }
      case "projects": {
        const projectRows = await db
          .select()
          .from(schema.projects)
          .orderBy(
            asc(schema.projects.sortOrder),
            desc(schema.projects.createdAt),
          );
        boundData = { projects: projectRows.map(toPublicProject) };
        break;
      }
    }
  }

  return c.json({
    data: {
      command,
      boundData,
    },
  });
});
