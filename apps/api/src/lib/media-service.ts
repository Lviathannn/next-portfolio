import crypto from "node:crypto";
import { db, schema, type MediaRecord } from "@portfolio/db";
import { isCloudinaryConfigured, uploadBufferToCloudinary } from "./cloudinary";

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
  if (!isCloudinaryConfigured()) {
    throw new MediaUploadError(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to apps/api/.env.",
      503,
    );
  }

  const { isPdf } = validateUploadFile(params.file);
  const arrayBuffer = await params.file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const uploaded = await uploadBufferToCloudinary({
    buffer,
    filename: params.file.name,
    folder: params.folder,
    resourceType: isPdf ? "raw" : "image",
  });

  const [created] = await db
    .insert(schema.media)
    .values({
      id: crypto.randomUUID(),
      publicId: uploaded.public_id,
      url: uploaded.secure_url,
      filename: params.file.name,
      folder: uploaded.asset_folder || uploaded.folder || "portfolio-cms",
      resourceType: isPdf ? "raw" : "image",
      format: uploaded.format || (isPdf ? "pdf" : null),
      bytes: uploaded.bytes ?? params.file.size,
      width: uploaded.width ?? null,
      height: uploaded.height ?? null,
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

    // Validate all files upfront before touching Cloudinary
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

  if (!isCloudinaryConfigured()) {
    throw new MediaUploadError(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to apps/api/.env.",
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
