import {
  v2 as cloudinary,
  type UploadApiOptions,
  type UploadApiResponse,
} from "cloudinary";
import { env } from "../env";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET,
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export type CloudinaryResourceType = "image" | "raw" | "video" | "auto";

type UploadBufferParams = {
  buffer: Buffer;
  filename: string;
  folder?: string;
  resourceType?: CloudinaryResourceType;
};

export function sanitizeFolder(folder?: string): string {
  const cleaned = folder
    ?.trim()
    .replace(/[^a-zA-Z0-9/_-]/g, "")
    .replace(/^\/+|\/+$/g, "");

  return cleaned
    ? `${env.CLOUDINARY_FOLDER}/${cleaned}`
    : env.CLOUDINARY_FOLDER;
}

export async function uploadBufferToCloudinary({
  buffer,
  filename,
  folder,
  resourceType = "auto",
}: UploadBufferParams): Promise<UploadApiResponse> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in apps/api/.env.",
    );
  }

  const baseName = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);

  const options: UploadApiOptions = {
    folder: sanitizeFolder(folder),
    resource_type: resourceType,
    public_id: `${baseName || "asset"}-${Date.now()}`,
    overwrite: false,
    unique_filename: true,
  };

  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve(result);
      },
    );

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "raw" | "video" = "image",
): Promise<void> {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary is not configured.");
  }

  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true,
  });
}

export { cloudinary };
