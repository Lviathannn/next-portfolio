import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { buildMultipartFormData } from "@/lib/form-data";
import type { MediaItem } from "@/lib/media-api";
import type { SkillFormValues } from "./schemas";
import type { SkillRecord } from "./types";

export const SKILLS_QUERY_KEY = ["skills"] as const;

function extractApiError(error: unknown, fallback: string): Error {
  if (error instanceof AxiosError) {
    const message =
      (error.response?.data as { error?: string } | undefined)?.error ??
      error.message;
    return new Error(message || fallback);
  }
  return error instanceof Error ? error : new Error(fallback);
}

export function useSkillsQuery() {
  return useQuery<SkillRecord[]>({
    queryKey: SKILLS_QUERY_KEY,
    queryFn: async () => {
      try {
        const { data } = await api.get<{ data: SkillRecord[] }>("/api/skills");
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to load skills");
      }
    },
  });
}

export function useCreateSkillMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: SkillFormValues): Promise<SkillRecord> => {
      try {
        const { formData } = buildMultipartFormData(values, {
          folders: { image: "skills" },
        });

        const { data } = await api.post<{
          data: SkillRecord;
          uploadedMedia: MediaItem[];
        }>("/api/skills", formData);

        if (data.uploadedMedia.length > 0) {
          await queryClient.invalidateQueries({ queryKey: ["media"] });
        }

        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to create skill");
      }
    },
    onSuccess: (created) => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, (prev) => [
        created,
        ...(prev ?? []),
      ]);
    },
  });
}

export function useUpdateSkillMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      values: SkillFormValues;
    }): Promise<SkillRecord> => {
      const { id, values } = params;

      try {
        const { formData } = buildMultipartFormData(values, {
          folders: { image: "skills" },
        });

        const { data } = await api.put<{
          data: SkillRecord;
          uploadedMedia: MediaItem[];
        }>(`/api/skills/${encodeURIComponent(id)}`, formData);

        if (data.uploadedMedia.length > 0) {
          await queryClient.invalidateQueries({ queryKey: ["media"] });
        }

        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to update skill");
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, (prev) =>
        (prev ?? []).map((item) => (item.id === updated.id ? updated : item)),
      );
    },
  });
}

export function useDeleteSkillMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      try {
        await api.delete(`/api/skills/${encodeURIComponent(id)}`);
        return id;
      } catch (error) {
        throw extractApiError(error, "Failed to delete skill");
      }
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, (prev) =>
        (prev ?? []).filter((item) => item.id !== deletedId),
      );
    },
  });
}
