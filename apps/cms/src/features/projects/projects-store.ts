import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { buildMultipartFormData } from "@/lib/form-data";
import type { MediaItem } from "@/lib/media-api";
import type { ProjectFormValues } from "./schemas";
import type { ProjectRecord } from "./types";

export const PROJECTS_QUERY_KEY = ["projects"] as const;

let cachedProjects: ProjectRecord[] = [];

function extractApiError(error: unknown, fallback: string): Error {
  if (error instanceof AxiosError) {
    const message =
      (error.response?.data as { error?: string } | undefined)?.error ??
      error.message;
    return new Error(message || fallback);
  }
  return error instanceof Error ? error : new Error(fallback);
}

function buildProjectImageFolders(count: number): Record<string, string> {
  const folders: Record<string, string> = {};
  for (let i = 0; i < count; i += 1) {
    folders[`images.${i}`] = "projects";
  }
  return folders;
}

export function useProjectsQuery() {
  return useQuery<ProjectRecord[]>({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: async () => {
      try {
        const { data } = await api.get<{ data: ProjectRecord[] }>(
          "/api/projects",
        );
        cachedProjects = data.data;
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to load projects");
      }
    },
  });
}

export function getProjectBySlugSync(slug: string): ProjectRecord | undefined {
  return cachedProjects.find((project) => project.slug === slug);
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: ProjectFormValues): Promise<ProjectRecord> => {
      try {
        const { formData } = buildMultipartFormData(values, {
          folders: buildProjectImageFolders(values.images.length),
        });

        const { data } = await api.post<{
          data: ProjectRecord;
          uploadedMedia: MediaItem[];
        }>("/api/projects", formData);

        await queryClient.invalidateQueries({ queryKey: ["media"] });

        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to create project");
      }
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, (prev) => {
        const next = [created, ...(prev ?? [])];
        cachedProjects = next;
        return next;
      });
    },
  });
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      slug: string;
      values: ProjectFormValues;
    }): Promise<ProjectRecord> => {
      const { slug, values } = params;

      try {
        const { formData } = buildMultipartFormData(values, {
          folders: buildProjectImageFolders(values.images.length),
        });

        const { data } = await api.put<{
          data: ProjectRecord;
          uploadedMedia: MediaItem[];
        }>(`/api/projects/${encodeURIComponent(slug)}`, formData);

        await queryClient.invalidateQueries({ queryKey: ["media"] });

        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to update project");
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, (prev) => {
        const next = (prev ?? []).map((item) =>
          item.id === updated.id || item.slug === updated.slug ? updated : item,
        );
        cachedProjects = next;
        return next;
      });
    },
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      try {
        await api.delete(`/api/projects/${encodeURIComponent(id)}`);
        return id;
      } catch (error) {
        throw extractApiError(error, "Failed to delete project");
      }
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, (prev) => {
        const next = (prev ?? []).filter((item) => item.id !== deletedId);
        cachedProjects = next;
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ["media"] });
    },
  });
}

export function useReorderProjectsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      orderedProjects: ProjectRecord[],
    ): Promise<ProjectRecord[]> => {
      try {
        const { data } = await api.patch<{ data: ProjectRecord[] }>(
          "/api/projects/reorder",
          {
            orderedIds: orderedProjects.map((project) => project.id),
          },
        );
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to save project order");
      }
    },
    onMutate: async (orderedProjects) => {
      await queryClient.cancelQueries({ queryKey: PROJECTS_QUERY_KEY });
      const previous =
        queryClient.getQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY);
      queryClient.setQueryData<ProjectRecord[]>(
        PROJECTS_QUERY_KEY,
        orderedProjects,
      );
      cachedProjects = orderedProjects;
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData<ProjectRecord[]>(
          PROJECTS_QUERY_KEY,
          context.previous,
        );
        cachedProjects = context.previous;
      }
    },
    onSuccess: (savedProjects) => {
      queryClient.setQueryData<ProjectRecord[]>(
        PROJECTS_QUERY_KEY,
        savedProjects,
      );
      cachedProjects = savedProjects;
    },
  });
}
