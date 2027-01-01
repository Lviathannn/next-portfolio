import crypto from "node:crypto";
import path from "node:path";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../env.js";

export function isS3Configured(): boolean {
  return Boolean(
    env.S3_ENDPOINT?.trim() &&
    env.S3_ACCESS_KEY_ID?.trim() &&
    env.S3_SECRET_ACCESS_KEY?.trim() &&
    env.S3_BUCKET?.trim(),
  );
}

let cachedClient: S3Client | null = null;

function getS3Client(): S3Client {
  if (cachedClient) return cachedClient;

  if (
    !env.S3_ENDPOINT ||
    !env.S3_ACCESS_KEY_ID ||
    !env.S3_SECRET_ACCESS_KEY ||
    !env.S3_BUCKET
  ) {
    throw new Error(
      "S3 storage (RustFS) is not configured. Set S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and S3_BUCKET in apps/api/.env.",
    );
  }

  cachedClient = new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT.trim().replace(/\/+$/, ""),
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID.trim(),
      secretAccessKey: env.S3_SECRET_ACCESS_KEY.trim(),
    },
  });

  return cachedClient;
}

export function sanitizeFolder(folder?: string): string {
  const prefix = env.S3_PREFIX.trim().replace(/^\/+|\/+$/g, "");
  const cleaned = folder
    ?.trim()
    .replace(/[^a-zA-Z0-9/_-]/g, "")
    .replace(/^\/+|\/+$/g, "");

  if (prefix && cleaned) return `${prefix}/${cleaned}`;
  return cleaned || prefix || "uploads";
}

export function buildS3PublicUrl(objectKey: string): string {
  const key = objectKey.replace(/^\/+/, "");
  const explicitPublicUrl = env.S3_PUBLIC_URL?.trim().replace(/\/+$/, "");

  if (explicitPublicUrl) {
    return `${explicitPublicUrl}/${key}`;
  }

  const endpoint = (env.S3_ENDPOINT ?? "").trim().replace(/\/+$/, "");
  const bucket = (env.S3_BUCKET ?? "").trim();

  if (env.S3_FORCE_PATH_STYLE) {
    return `${endpoint}/${bucket}/${key}`;
  }

  const parsed = new URL(endpoint);
  return `${parsed.protocol}//${bucket}.${parsed.host}/${key}`;
}

/**
 * Ensures the target RustFS/S3 bucket exists (creates it if missing)
 * and optionally applies a public-read policy so public portfolio assets load directly.
 */
export async function ensureS3BucketExists(options?: {
  publicRead?: boolean;
}): Promise<void> {
  const client = getS3Client();
  const bucket = env.S3_BUCKET!;

  let exists = true;
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    exists = false;
  }

  if (!exists) {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
  }

  if (options?.publicRead) {
    const policy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicReadGetObject",
          Effect: "Allow",
          Principal: "*",
          Action: ["s3:GetObject"],
          Resource: [`arn:aws:s3:::${bucket}/*`],
        },
      ],
    };

    try {
      await client.send(
        new PutBucketPolicyCommand({
          Bucket: bucket,
          Policy: JSON.stringify(policy),
        }),
      );
    } catch {
      // Some restricted access keys cannot modify bucket policies — ignore safely
    }
  }
}

type UploadBufferParams = {
  buffer: Buffer;
  filename: string;
  contentType: string;
  folder?: string;
  /**
   * Optional fixed filename stem (without extension) for idempotent uploads (e.g. seed scripts).
   * When omitted, appends a timestamp + short random suffix to avoid collisions.
   */
  deterministicKeyName?: string;
};

export type S3UploadResult = {
  key: string;
  url: string;
  folder: string;
  format: string | null;
  bytes: number;
};

export async function uploadBufferToS3({
  buffer,
  filename,
  contentType,
  folder,
  deterministicKeyName,
}: UploadBufferParams): Promise<S3UploadResult> {
  const client = getS3Client();
  const targetFolder = sanitizeFolder(folder);

  const ext = path
    .extname(filename)
    .toLowerCase()
    .replace(/[^.a-z0-9]/g, "");
  const stem = (deterministicKeyName ?? path.basename(filename, ext))
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 64);

  const finalName = deterministicKeyName
    ? `${stem || "asset"}${ext}`
    : `${stem || "asset"}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}${ext}`;

  const objectKey = `${targetFolder}/${finalName}`;

  await client.send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return {
    key: objectKey,
    url: buildS3PublicUrl(objectKey),
    folder: targetFolder,
    format: ext ? ext.slice(1) : null,
    bytes: buffer.byteLength,
  };
}

export async function deleteFromS3(objectKey: string): Promise<void> {
  const client = getS3Client();
  const cleanedKey = objectKey.replace(/^\/+/, "");
  if (!cleanedKey) return;

  await client.send(
    new DeleteObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: cleanedKey,
    }),
  );
}
