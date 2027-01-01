import crypto from "node:crypto";
import { db, eq, inArray, schema, type MediaRecord } from "@portfolio/db";
import { deleteFromS3, isS3Configured, uploadBufferToS3 } from "./s3.js";

export type MediaUsageRef = {
  area: "Landing Page" | "Projects" | "Skills" | "Terminal";
  label: string;
};

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

export const ALLOWED_DOC_MIME = new Set(["application/pdf"]);

export const FILE_FIELD_PREFIX = "file:";

export class MediaUploadError extends Error {
  status: 400 | 503;

  constructor(message: string, status: 400 | 503 = 400) {
    super(message);
    this.name = "MediaUploadError";
    this.status = status;
  }
}

export function validateUploadFile(file: File): {
  isImage: boolean;
  isPdf: boolean;
} {
  if (file.size === 0) {
    throw new MediaUploadError(`Uploaded file "${file.name}" is empty`, 400);
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new MediaUploadError(
      `File "${file.name}" exceeds maximum size of 10 MB`,
      400,
    );
  }

  const isImage = ALLOWED_IMAGE_MIME.has(file.type);
  const isPdf = ALLOWED_DOC_MIME.has(file.type);

  if (!isImage && !isPdf) {
    throw new MediaUploadError(
      `Unsupported file type for "${file.name}". Allowed formats: JPEG, PNG, WebP, GIF, SVG, AVIF, and PDF.`,
      400,
    );
  }

  return { isImage, isPdf };
}

export async function uploadAndPersistMedia(params: {
  file: File;
  folder?: string;
  alt?: string;
}): Promise<MediaRecord> {
  if (!isS3Configured()) {
    throw new MediaUploadError(
      "S3 storage (RustFS) is not configured. Add S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and S3_BUCKET to apps/api/.env.",
      503,
    );
  }

  const { isPdf } = validateUploadFile(params.file);
  const arrayBuffer = await params.file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const uploaded = await uploadBufferToS3({
    buffer,
    filename: params.file.name,
    contentType:
      params.file.type ||
      (isPdf ? "application/pdf" : "application/octet-stream"),
    folder: params.folder,
  });

  const [created] = await db
    .insert(schema.media)
    .values({
      id: crypto.randomUUID(),
      publicId: uploaded.key,
      url: uploaded.url,
      filename: params.file.name,
      folder: uploaded.folder,
      resourceType: isPdf ? "raw" : "image",
      format: uploaded.format || (isPdf ? "pdf" : null),
      bytes: uploaded.bytes,
      width: null,
      height: null,
      alt: params.alt?.trim() ? params.alt.trim() : null,
    })
    .returning();

  return created;
}

const FORBIDDEN_PATH_SEGMENTS = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

function setValueAtPath(
  target: Record<string, unknown>,
  dotPath: string,
  value: unknown,
): void {
  const segments = dotPath.split(".").filter(Boolean);
  if (
    segments.length === 0 ||
    segments.some((seg) => FORBIDDEN_PATH_SEGMENTS.has(seg))
  ) {
    return;
  }

  let current: unknown = target;

  for (let i = 0; i < segments.length - 1; i++) {
    const key = segments[i];
    if (current === null || typeof current !== "object") return;

    if (Array.isArray(current)) {
      const idx = Number(key);
      if (!Number.isInteger(idx) || idx < 0) return;
      if (current[idx] === undefined || current[idx] === null) {
        const nextKey = segments[i + 1];
        current[idx] = /^\d+$/.test(nextKey) ? [] : {};
      }
      current = current[idx];
    } else {
      const record = current as Record<string, unknown>;
      if (record[key] === undefined || record[key] === null) {
        const nextKey = segments[i + 1];
        record[key] = /^\d+$/.test(nextKey) ? [] : {};
      }
      current = record[key];
    }
  }

  const lastKey = segments[segments.length - 1];
  if (current === null || typeof current !== "object") return;

  if (Array.isArray(current)) {
    const idx = Number(lastKey);
    if (Number.isInteger(idx) && idx >= 0) {
      current[idx] = value;
    }
  } else {
    (current as Record<string, unknown>)[lastKey] = value;
  }
}

export async function processMultipartFormPayload<
  TPayload extends Record<string, unknown>,
>(
  formData: FormData,
  options?: {
    defaultFolders?: Record<string, string>;
  },
): Promise<{
  payload: TPayload;
  uploadedMedia: MediaRecord[];
}> {
  const rawPayload = formData.get("payload");
  if (typeof rawPayload !== "string" || !rawPayload.trim()) {
    throw new MediaUploadError("Missing form payload", 400);
  }

  let parsedPayload: unknown;
  try {
    parsedPayload = JSON.parse(rawPayload);
  } catch {
    throw new MediaUploadError("Invalid JSON in form payload", 400);
  }

  if (
    parsedPayload === null ||
    typeof parsedPayload !== "object" ||
    Array.isArray(parsedPayload)
  ) {
    throw new MediaUploadError("Form payload must be a JSON object", 400);
  }

  let folderMap: Record<string, string> = {};
  const rawFolders = formData.get("folders");
  if (typeof rawFolders === "string" && rawFolders.trim()) {
    try {
      const parsed = JSON.parse(rawFolders);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        folderMap = parsed as Record<string, string>;
      }
    } catch {
      throw new MediaUploadError("Invalid JSON in folders metadata", 400);
    }
  }

  const pendingUploads: { fieldPath: string; file: File; folder?: string }[] =
    [];

  for (const [key, entry] of formData.entries()) {
    if (!key.startsWith(FILE_FIELD_PREFIX)) continue;
    if (!(entry instanceof File)) continue;

    const fieldPath = key.slice(FILE_FIELD_PREFIX.length).trim();
    if (!fieldPath) continue;

    // Validate all files upfront before touching S3 storage
    validateUploadFile(entry);

    pendingUploads.push({
      fieldPath,
      file: entry,
      folder: folderMap[fieldPath] ?? options?.defaultFolders?.[fieldPath],
    });
  }

  const payload = parsedPayload as TPayload;

  if (pendingUploads.length === 0) {
    return { payload, uploadedMedia: [] };
  }

  if (!isS3Configured()) {
    throw new MediaUploadError(
      "S3 storage (RustFS) is not configured. Add S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and S3_BUCKET to apps/api/.env.",
      503,
    );
  }

  const uploadedMedia: MediaRecord[] = [];

  for (const item of pendingUploads) {
    const mediaRecord = await uploadAndPersistMedia({
      file: item.file,
      folder: item.folder,
    });
    uploadedMedia.push(mediaRecord);
    setValueAtPath(payload, item.fieldPath, mediaRecord.url);
  }

  return { payload, uploadedMedia };
}

function normalizeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractHtmlUrls(html: string | null | undefined): string[] {
  if (!html) return [];
  const urls: string[] = [];
  const attrRegex = /(?:src|href)=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(html)) !== null) {
    const cleaned = normalizeUrl(match[1]);
    if (cleaned) urls.push(cleaned);
  }
  return urls;
}

export function extractLandingPageMediaEntries(
  content: unknown,
): { url: string; label: string }[] {
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return [];
  }

  const record = content as Record<string, unknown>;
  const entries: { url: string; label: string }[] = [];

  const about = record.about as Record<string, unknown> | undefined;
  const aboutImage = normalizeUrl(about?.image);
  if (aboutImage) {
    entries.push({ url: aboutImage, label: "About · Portrait" });
  }

  const aboutCv = normalizeUrl(about?.cv);
  if (aboutCv) {
    entries.push({ url: aboutCv, label: "About · CV" });
  }

  const hero = record.hero as Record<string, unknown> | undefined;
  if (Array.isArray(hero?.stackList)) {
    for (const item of hero.stackList) {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        const entry = item as Record<string, unknown>;
        const image = normalizeUrl(entry.image);
        if (image) {
          const name =
            typeof entry.name === "string" && entry.name.trim()
              ? entry.name.trim()
              : "Logo";
          entries.push({ url: image, label: `Hero Marquee · ${name}` });
        }
      }
    }
  }

  return entries;
}

export async function collectMediaUsageMap(): Promise<
  Map<string, MediaUsageRef[]>
> {
  const [landingRows, projectRows, skillRows, commandRows] = await Promise.all([
    db.select({ content: schema.landingPage.content }).from(schema.landingPage),
    db
      .select({
        title: schema.projects.title,
        thumbnail: schema.projects.thumbnail,
        images: schema.projects.images,
        contentHtml: schema.projects.contentHtml,
      })
      .from(schema.projects),
    db
      .select({ name: schema.skills.name, image: schema.skills.image })
      .from(schema.skills),
    db
      .select({
        command: schema.terminalCommands.command,
        links: schema.terminalCommands.links,
        richTextHtml: schema.terminalCommands.richTextHtml,
      })
      .from(schema.terminalCommands),
  ]);

  const usageMap = new Map<string, MediaUsageRef[]>();

  const addUsage = (rawUrl: unknown, ref: MediaUsageRef) => {
    const url = normalizeUrl(rawUrl);
    if (!url) return;
    const list = usageMap.get(url) ?? [];
    if (
      !list.some((item) => item.area === ref.area && item.label === ref.label)
    ) {
      list.push(ref);
      usageMap.set(url, list);
    }
  };

  for (const row of landingRows) {
    for (const entry of extractLandingPageMediaEntries(row.content)) {
      addUsage(entry.url, { area: "Landing Page", label: entry.label });
    }
  }

  for (const project of projectRows) {
    const ref: MediaUsageRef = { area: "Projects", label: project.title };
    addUsage(project.thumbnail, ref);
    if (Array.isArray(project.images)) {
      for (const img of project.images) {
        addUsage(img, ref);
      }
    }
    for (const htmlUrl of extractHtmlUrls(project.contentHtml)) {
      addUsage(htmlUrl, ref);
    }
  }

  for (const skill of skillRows) {
    addUsage(skill.image, { area: "Skills", label: skill.name });
  }

  for (const cmd of commandRows) {
    const ref: MediaUsageRef = { area: "Terminal", label: `$ ${cmd.command}` };
    if (Array.isArray(cmd.links)) {
      for (const link of cmd.links) {
        addUsage(link?.href, ref);
      }
    }
    for (const htmlUrl of extractHtmlUrls(cmd.richTextHtml)) {
      addUsage(htmlUrl, ref);
    }
  }

  return usageMap;
}

/**
 * Deletes candidate media URLs from S3 storage and `schema.media` ONLY if they are
 * no longer referenced anywhere across Landing Page, Projects, Skills, or Terminal.
 */
export async function cleanupUnusedMediaUrls(
  candidateUrls: Iterable<string | null | undefined>,
): Promise<string[]> {
  const uniqueCandidates = Array.from(
    new Set(
      Array.from(candidateUrls)
        .map((url) => normalizeUrl(url))
        .filter((url): url is string => Boolean(url)),
    ),
  );

  if (uniqueCandidates.length === 0) return [];

  const usageMap = await collectMediaUsageMap();
  const unusedUrls = uniqueCandidates.filter(
    (url) => (usageMap.get(url)?.length ?? 0) === 0,
  );

  if (unusedUrls.length === 0) return [];

  const mediaRows = await db
    .select()
    .from(schema.media)
    .where(inArray(schema.media.url, unusedUrls));

  const removedIds: string[] = [];

  for (const row of mediaRows) {
    if (isS3Configured()) {
      try {
        await deleteFromS3(row.publicId);
      } catch (err) {
        console.warn(
          `[media-cleanup] Failed to delete S3 object "${row.publicId}":`,
          err instanceof Error ? err.message : err,
        );
      }
    }
    await db.delete(schema.media).where(eq(schema.media.id, row.id));
    removedIds.push(row.id);
  }

  return removedIds;
}

/**
 * Cleans up freshly uploaded media files if the enclosing request fails validation.
 */
export async function rollbackUploadedMedia(
  uploadedMedia: MediaRecord[],
): Promise<void> {
  if (uploadedMedia.length === 0) return;
  for (const row of uploadedMedia) {
    if (isS3Configured()) {
      try {
        await deleteFromS3(row.publicId);
      } catch {
        // Best-effort rollback
      }
    }
    await db.delete(schema.media).where(eq(schema.media.id, row.id));
  }
}
