import { AxiosError } from "axios";
import { api } from "./api";

export type MediaUsageRef = {
  area: "Landing Page" | "Projects" | "Skills" | "Terminal" | string;
  label: string;
};

export type MediaItem = {
  id: string;
  publicId: string;
  url: string;
  filename: string;
  folder: string;
  resourceType: "image" | "raw" | "video" | string;
  format: string | null;
  bytes: number;
  width: number | null;
  height: number | null;
  alt: string | null;
  inUse?: boolean;
  usedBy?: MediaUsageRef[];
  createdAt: string;
  updatedAt: string;
};

export type MediaListResponse = {
  data: MediaItem[];
  configured: boolean;
};

function extractApiError(error: unknown, fallback: string): Error {
  if (error instanceof AxiosError) {
    const message =
      (error.response?.data as { error?: string } | undefined)?.error ??
      error.message;
    return new Error(message || fallback);
  }
  return error instanceof Error ? error : new Error(fallback);
}

export async function listMedia(
  type?: "image" | "raw",
): Promise<MediaListResponse> {
  try {
    const { data } = await api.get<MediaListResponse>("/api/media", {
      params: type ? { type } : undefined,
    });
    return data;
  } catch (error) {
    throw extractApiError(error, "Failed to load media library");
  }
}

export async function uploadMedia(params: {
  file: File;
  folder?: string;
  alt?: string;
}): Promise<MediaItem> {
  try {
    const formData = new FormData();
    formData.append("file", params.file);
    if (params.folder) formData.append("folder", params.folder);
    if (params.alt) formData.append("alt", params.alt);

    const { data } = await api.post<{ data: MediaItem }>(
      "/api/media/upload",
      formData,
    );

    return data.data;
  } catch (error) {
    throw extractApiError(error, "Failed to upload file to S3 storage");
  }
}

export async function deleteMedia(id: string): Promise<void> {
  try {
    await api.delete(`/api/media/${id}`);
  } catch (error) {
    throw extractApiError(error, "Failed to delete media item");
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
