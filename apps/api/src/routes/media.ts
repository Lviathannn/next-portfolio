import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { db, desc, eq, schema } from "@portfolio/db";
import { z } from "zod";
import { deleteFromS3, isS3Configured } from "../lib/s3.js";
import {
  MediaUploadError,
  collectMediaUsageMap,
  uploadAndPersistMedia,
} from "../lib/media-service.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

const updateMediaSchema = z.object({
  filename: z.string().trim().min(1).max(160).optional(),
  alt: z.string().trim().max(240).nullable().optional(),
});

export const mediaRoutes = new Hono<{ Variables: AppVariables }>();

mediaRoutes.use("*", requireAuth);

mediaRoutes.get("/", async (c) => {
  const typeFilter = c.req.query("type");

  const [rows, usageMap] = await Promise.all([
    typeFilter
      ? db
          .select()
          .from(schema.media)
          .where(eq(schema.media.resourceType, typeFilter))
          .orderBy(desc(schema.media.createdAt))
      : db.select().from(schema.media).orderBy(desc(schema.media.createdAt)),
    collectMediaUsageMap(),
  ]);

  const enriched = rows.map((row) => {
    const usedBy = usageMap.get(row.url) ?? [];
    return {
      ...row,
      inUse: usedBy.length > 0,
      usedBy,
    };
  });

  return c.json({
    data: enriched,
    configured: isS3Configured(),
  });
});

mediaRoutes.post("/upload", async (c) => {
  const formData = await c.req.formData();
  const file = formData.get("file");
  const folder = formData.get("folder");
  const alt = formData.get("alt");

  if (!(file instanceof File)) {
    return c.json({ error: "No file provided" }, 400);
  }

  try {
    const created = await uploadAndPersistMedia({
      file,
      folder: typeof folder === "string" ? folder : undefined,
      alt: typeof alt === "string" ? alt : undefined,
    });

    return c.json({ data: created }, 201);
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }
});

mediaRoutes.patch("/:id", zValidator("json", updateMediaSchema), async (c) => {
  const id = c.req.param("id");
  const body = c.req.valid("json");

  const [updated] = await db
    .update(schema.media)
    .set({
      ...(body.filename !== undefined ? { filename: body.filename } : {}),
      ...(body.alt !== undefined ? { alt: body.alt } : {}),
      updatedAt: new Date(),
    })
    .where(eq(schema.media.id, id))
    .returning();

  if (!updated) {
    return c.json({ error: "Media item not found" }, 404);
  }

  return c.json({ data: updated });
});

mediaRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const [existing] = await db
    .select()
    .from(schema.media)
    .where(eq(schema.media.id, id))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Media item not found" }, 404);
  }

  const usageMap = await collectMediaUsageMap();
  const usedBy = usageMap.get(existing.url) ?? [];
  if (usedBy.length > 0) {
    return c.json(
      {
        error: `Asset is currently in use (${usedBy.map((u) => u.label).join(", ")}) and cannot be deleted.`,
        usedBy,
      },
      409,
    );
  }

  if (isS3Configured()) {
    await deleteFromS3(existing.publicId);
  }

  await db.delete(schema.media).where(eq(schema.media.id, id));

  return c.json({ success: true, id });
});
