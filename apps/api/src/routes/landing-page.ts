import { Hono } from "hono";
import { db, eq, schema, type MediaRecord } from "@portfolio/db";
import {
  MediaUploadError,
  cleanupUnusedMediaUrls,
  extractLandingPageMediaEntries,
  processMultipartFormPayload,
} from "../lib/media-service.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

const LANDING_PAGE_ID = "default";

const DEFAULT_MEDIA_FOLDERS: Record<string, string> = {
  "about.image": "about",
  "about.cv": "documents",
};

export const landingPageRoutes = new Hono<{ Variables: AppVariables }>();

landingPageRoutes.use("*", requireAuth);

landingPageRoutes.get("/", async (c) => {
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

landingPageRoutes.put("/", async (c) => {
  const [previousRecord] = await db
    .select({ content: schema.landingPage.content })
    .from(schema.landingPage)
    .where(eq(schema.landingPage.id, LANDING_PAGE_ID))
    .limit(1);

  const previousUrls = extractLandingPageMediaEntries(
    previousRecord?.content,
  ).map((entry) => entry.url);

  const contentType = c.req.header("content-type") ?? "";
  let content: Record<string, unknown>;
  let uploadedMedia: MediaRecord[] = [];

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await c.req.formData();
      const processed = await processMultipartFormPayload<
        Record<string, unknown>
      >(formData, {
        defaultFolders: DEFAULT_MEDIA_FOLDERS,
      });
      content = processed.payload;
      uploadedMedia = processed.uploadedMedia;
    } else {
      const json = await c.req.json();
      if (!json || typeof json !== "object" || Array.isArray(json)) {
        return c.json({ error: "Payload must be a JSON object" }, 400);
      }
      content = json as Record<string, unknown>;
    }
  } catch (error) {
    if (error instanceof MediaUploadError) {
      return c.json({ error: error.message }, error.status);
    }
    throw error;
  }

  const now = new Date();
  const [saved] = await db
    .insert(schema.landingPage)
    .values({
      id: LANDING_PAGE_ID,
      content,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: schema.landingPage.id,
      set: {
        content,
        updatedAt: now,
      },
    })
    .returning();

  const nextUrlSet = new Set(
    extractLandingPageMediaEntries(saved.content).map((entry) => entry.url),
  );
  const replacedUrls = previousUrls.filter((url) => !nextUrlSet.has(url));
  if (replacedUrls.length > 0) {
    await cleanupUnusedMediaUrls(replacedUrls);
  }

  return c.json({
    data: saved.content,
    uploadedMedia,
    updatedAt: saved.updatedAt,
  });
});
