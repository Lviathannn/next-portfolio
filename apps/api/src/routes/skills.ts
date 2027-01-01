import crypto from "node:crypto";
import { Hono } from "hono";
import { z } from "zod";
import {
  asc,
  db,
  desc,
  eq,
  schema,
  type MediaRecord,
  type SkillDbRecord,
} from "@portfolio/db";
import {
  MediaUploadError,
  cleanupUnusedMediaUrls,
  processMultipartFormPayload,
  rollbackUploadedMedia,
} from "../lib/media-service.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

const skillPayloadSchema = z.object({
  name: z.string().trim().min(1).max(60),
  type: z.enum(["Language", "Libraries", "Tools"]),
  image: z.string().trim().min(1, "Skill icon image is required"),
  sortOrder: z.number().int().optional(),
});

function createSkillSlug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `skill-${Date.now()}`
  );
}

function serializeSkill(row: SkillDbRecord) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.type,
    image: row.image,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
  };
}

async function parseSkillRequest(c: {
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
    return processMultipartFormPayload<Record<string, unknown>>(formData, {
      defaultFolders: { image: "skills" },
    });
  }

  const json = await c.req.json();
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    throw new MediaUploadError("Payload must be a JSON object", 400);
  }
  return { payload: json as Record<string, unknown>, uploadedMedia: [] };
}

export const skillsRoutes = new Hono<{ Variables: AppVariables }>();

skillsRoutes.use("*", requireAuth);

skillsRoutes.get("/", async (c) => {
  const rows = await db
    .select()
    .from(schema.skills)
    .orderBy(asc(schema.skills.sortOrder), desc(schema.skills.createdAt));

  return c.json({ data: rows.map(serializeSkill) });
});

skillsRoutes.post("/", async (c) => {
  let rawPayload: Record<string, unknown>;
  let uploadedMedia: MediaRecord[] = [];

  try {
    const parsed = await parseSkillRequest(c);
    rawPayload = parsed.payload;
    uploadedMedia = parsed.uploadedMedia;
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }

  const result = skillPayloadSchema.safeParse(rawPayload);
  if (!result.success) {
    await rollbackUploadedMedia(uploadedMedia);
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid skill payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const baseSlug = createSkillSlug(data.name);
  const existingRows = await db
    .select({ slug: schema.skills.slug })
    .from(schema.skills);
  const existingSlugs = new Set(existingRows.map((item) => item.slug));

  let uniqueSlug = baseSlug;
  let counter = 2;
  while (existingSlugs.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const now = new Date();
  const [created] = await db
    .insert(schema.skills)
    .values({
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      name: data.name,
      type: data.type,
      image: data.image,
      sortOrder: data.sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return c.json(
    {
      data: serializeSkill(created),
      uploadedMedia,
    },
    201,
  );
});

skillsRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const [existing] = await db
    .select()
    .from(schema.skills)
    .where(eq(schema.skills.id, id))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Skill not found" }, 404);
  }

  let rawPayload: Record<string, unknown>;
  let uploadedMedia: MediaRecord[] = [];

  try {
    const parsed = await parseSkillRequest(c);
    rawPayload = parsed.payload;
    uploadedMedia = parsed.uploadedMedia;
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }

  const result = skillPayloadSchema.safeParse(rawPayload);
  if (!result.success) {
    await rollbackUploadedMedia(uploadedMedia);
    return c.json(
      {
        error: result.error.issues[0]?.message ?? "Invalid skill payload",
        issues: result.error.issues,
      },
      400,
    );
  }

  const data = result.data;
  const [updated] = await db
    .update(schema.skills)
    .set({
      name: data.name,
      type: data.type,
      image: data.image,
      sortOrder: data.sortOrder ?? existing.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(schema.skills.id, id))
    .returning();

  if (existing.image && existing.image !== updated.image) {
    await cleanupUnusedMediaUrls([existing.image]);
  }

  return c.json({
    data: serializeSkill(updated),
    uploadedMedia,
  });
});

skillsRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(schema.skills)
    .where(eq(schema.skills.id, id))
    .returning();

  if (!deleted) {
    return c.json({ error: "Skill not found" }, 404);
  }

  if (deleted.image) {
    await cleanupUnusedMediaUrls([deleted.image]);
  }

  return c.json({ deleted: true, id: deleted.id });
});
