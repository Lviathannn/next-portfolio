import { AxiosError } from "axios";
import type { LandingPageFormValues } from "@/features/landing-page/schemas";
import { api } from "./api";
import { buildMultipartFormData } from "./form-data";
import type { MediaItem } from "./media-api";

const LANDING_PAGE_MEDIA_FOLDERS: Record<string, string> = {
  "about.image": "about",
  "about.cv": "documents",
};

export type LandingPageResponse = {
  data: LandingPageFormValues | null;
  updatedAt: string | null;
};

export type SaveLandingPageResponse = {
  data: LandingPageFormValues;
  uploadedMedia: MediaItem[];
  updatedAt: string;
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

export async function getLandingPage(): Promise<LandingPageResponse> {
  try {
    const { data } = await api.get<LandingPageResponse>("/api/landing-page");
    return data;
  } catch (error) {
    throw extractApiError(error, "Failed to load landing page content");
  }
}

export async function saveLandingPage(
  values: LandingPageFormValues,
): Promise<SaveLandingPageResponse> {
  try {
    const folders: Record<string, string> = {
      ...LANDING_PAGE_MEDIA_FOLDERS,
    };

    values.hero.stackList.forEach((_, index) => {
      folders[`hero.stackList.${index}.image`] = "marquee";
    });

    const { formData } = buildMultipartFormData(values, {
      folders,
    });

    const { data } = await api.put<SaveLandingPageResponse>(
      "/api/landing-page",
      formData,
    );

    return data;
  } catch (error) {
    throw extractApiError(error, "Failed to save landing page content");
  }
}
