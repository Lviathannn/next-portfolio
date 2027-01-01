import crypto from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import {
  asc,
  db,
  desc,
  eq,
  or,
  schema,
  type MediaRecord,
  type ProjectDbRecord,
} from "@portfolio/db";
import {
  MediaUploadError,
  cleanupUnusedMediaUrls,
  processMultipartFormPayload,
  rollbackUploadedMedia,
} from "../lib/media-service.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

const projectPayloadSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(4).max(220),
  description: z.string().trim().min(10).max(300),
  images: z.array(z.string().trim()).max(8).default([]),
  url: z.string().trim().optional().nullable(),
  repoUrl: z.string().trim().optional().nullable(),
  category: z.enum(["Web App", "Landing Page", "Mobile App", "Other"]),
  year: z
    .string()
    .trim()
    .regex(/^\d{4}$/),
  role: z.string().trim().min(2),
  readTime: z.string().trim().min(1),
  techStack: z.array(z.string().trim().min(1)).min(1),
  contentHtml: z.string().min(1),
  sortOrder: z.number().int().optional(),
});

function createSlug(title: string): string {
  return (
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `project-${Date.now()}`
  );
}

function serializeProject(row: ProjectDbRecord) {
  const images = Array.isArray(row.images)
    ? row.images.filter((item): item is string => Boolean(item?.trim()))
    : [];
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    thumbnail: row.thumbnail ?? images[0] ?? null,
    images,
    url: row.url ?? null,
    repoUrl: row.repoUrl ?? null,
    techStack: Array.isArray(row.techStack) ? row.techStack : [],
    category: row.category,
    year: row.year,
    role: row.role,
    readTime: row.readTime,
    contentHtml: row.contentHtml,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
  };
}

async function parseProjectRequest(c: {
  req: {
    header: (name: string) => string | undefined;
    formData: () => Promise<FormData>;
    json: () => Promise<unknown>;
  };
}): Promise<{
  payload: Record<string, unknown>;
  uploadedMedia: MediaRecord[];
}> {
  const contentType = c.req.header("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await c.req.formData();
    const defaultFolders: Record<string, string> = {};
    for (let i = 0; i < 8; i += 1) {
      defaultFolders[`images.${i}`] = "projects";
    }
    return processMultipartFormPayload<Record<string, unknown>>(formData, {
      defaultFolders,
    });
  }

  const json = await c.req.json();
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    throw new MediaUploadError("Payload must be a JSON object", 400);
  }
  return { payload: json as Record<string, unknown>, uploadedMedia: [] };
}

const reorderProjectsSchema = z.object({
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, "orderedIds must contain at least one project ID"),
});

export const projectsRoutes = new Hono<{ Variables: AppVariables }>();

projectsRoutes.use("*", requireAuth);

projectsRoutes.get("/", async (c) => {
  const rows = await db
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.sortOrder), desc(schema.projects.createdAt));

  return c.json({ data: rows.map(serializeProject) });
});

projectsRoutes.patch("/reorder", async (c) => {
  const rawBody = await c.req.json().catch(() => null);
  const parsed = reorderProjectsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid reorder payload",
        issues: parsed.error.issues,
      },
      400,
    );
  }

  const orderedIds = Array.from(new Set(parsed.data.orderedIds));
  const now = new Date();

  await db.transaction(async (tx) => {
    for (let index = 0; index < orderedIds.length; index += 1) {
      await tx
        .update(schema.projects)
        .set({ sortOrder: index, updatedAt: now })
        .where(eq(schema.projects.id, orderedIds[index]));
    }
  });

  const rows = await db
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.sortOrder), desc(schema.projects.createdAt));

  return c.json({ data: rows.map(serializeProject) });
});

projectsRoutes.get("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const [row] = await db
    .select()
    .from(schema.projects)
    .where(or(eq(schema.projects.slug, slug), eq(schema.projects.id, slug)))
    .limit(1);

  if (!row) {
    return c.json({ error: "Project not found" }, 404);
  }

  return c.json({ data: serializeProject(row) });
});

projectsRoutes.post("/", async (c) => {
  let rawPayload: Record<string, unknown>;
  let uploadedMedia: MediaRecord[] = [];

  try {
    const parsed = await parseProjectRequest(c);
    rawPayload = parsed.payload;
    uploadedMedia = parsed.uploadedMedia;
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }

  const result = projectPayloadSchema.safeParse(rawPayload);
  if (!result.success) {
    await rollbackUploadedMedia(uploadedMedia);
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid project payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const cleanImages = data.images.filter(Boolean);
  const baseSlug = createSlug(data.title);
  const existingRows = await db
    .select({ slug: schema.projects.slug })
    .from(schema.projects);
  const existingSlugs = new Set(existingRows.map((item) => item.slug));

  let uniqueSlug = baseSlug;
  let counter = 2;
  while (existingSlugs.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const now = new Date();
  const [created] = await db
    .insert(schema.projects)
    .values({
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      thumbnail: cleanImages[0] ?? null,
      images: cleanImages,
      url: data.url || null,
      repoUrl: data.repoUrl || null,
      techStack: data.techStack,
      category: data.category,
      year: data.year,
      role: data.role,
      readTime: data.readTime,
      contentHtml: data.contentHtml,
      sortOrder: data.sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return c.json(
    {
      data: serializeProject(created),
      uploadedMedia,
    },
    201,
  );
});

projectsRoutes.put("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const [existing] = await db
    .select()
    .from(schema.projects)
    .where(or(eq(schema.projects.slug, slug), eq(schema.projects.id, slug)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Project not found" }, 404);
  }

  let rawPayload: Record<string, unknown>;
  let uploadedMedia: MediaRecord[] = [];

  try {
    const parsed = await parseProjectRequest(c);
    rawPayload = parsed.payload;
    uploadedMedia = parsed.uploadedMedia;
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }

  const result = projectPayloadSchema.safeParse(rawPayload);
  if (!result.success) {
    await rollbackUploadedMedia(uploadedMedia);
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid project payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const cleanImages = data.images.filter(Boolean);
  const previousUrls = [
    existing.thumbnail,
    ...(Array.isArray(existing.images) ? existing.images : []),
  ].filter((url): url is string => Boolean(url));

  const [updated] = await db
    .update(schema.projects)
    .set({
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      thumbnail: cleanImages[0] ?? null,
      images: cleanImages,
      url: data.url || null,
      repoUrl: data.repoUrl || null,
      techStack: data.techStack,
      category: data.category,
      year: data.year,
      role: data.role,
      readTime: data.readTime,
      contentHtml: data.contentHtml,
      sortOrder: data.sortOrder ?? existing.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(schema.projects.id, existing.id))
    .returning();

  const nextUrlSet = new Set(
    [updated.thumbnail, ...cleanImages].filter((url): url is string =>
      Boolean(url),
    ),
  );
  const replacedUrls = previousUrls.filter((url) => !nextUrlSet.has(url));
  if (replacedUrls.length > 0) {
    await cleanupUnusedMediaUrls(replacedUrls);
  }

  return c.json({
    data: serializeProject(updated),
    uploadedMedia,
  });
});

projectsRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(schema.projects)
    .where(or(eq(schema.projects.id, id), eq(schema.projects.slug, id)))
    .returning();

  if (!deleted) {
    return c.json({ error: "Project not found" }, 404);
  }

  const deletedUrls = [
    deleted.thumbnail,
    ...(Array.isArray(deleted.images) ? deleted.images : []),
  ].filter((url): url is string => Boolean(url));
  if (deletedUrls.length > 0) {
    await cleanupUnusedMediaUrls(deletedUrls);
  }

  return c.json({ deleted: true, id: deleted.id, slug: deleted.slug });
});
