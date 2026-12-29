import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buildMultipartFormData } from "@/lib/form-data";
import { MOCK_PROJECTS } from "./mock-projects";
import { createProjectSlug, type ProjectFormValues } from "./schemas";
import type { ProjectRecord } from "./types";

export const PROJECTS_QUERY_KEY = ["projects"] as const;

let inMemoryProjects: ProjectRecord[] = [...MOCK_PROJECTS];

export function useProjectsQuery() {
  return useQuery<ProjectRecord[]>({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: async () => inMemoryProjects,
    initialData: () => inMemoryProjects,
    staleTime: Infinity,
  });
}

export function getProjectBySlugSync(slug: string): ProjectRecord | undefined {
  return inMemoryProjects.find((project) => project.slug === slug);
}

function resolvePreviewThumbnail(value: string | File | null): string | null {
  if (value instanceof File) {
    return URL.createObjectURL(value);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return null;
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: ProjectFormValues): Promise<ProjectRecord> => {
      // Builds FormData with changed thumbnail File ready for backend POST /api/projects
      buildMultipartFormData(values, {
        folders: { thumbnail: "projects" },
      });

      const baseSlug =
        createProjectSlug(values.title) || `project-${Date.now()}`;
      const existingSlugs = new Set(inMemoryProjects.map((item) => item.slug));
      let uniqueSlug = baseSlug;
      let counter = 2;
      while (existingSlugs.has(uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${counter}`;
        counter += 1;
      }

      const created: ProjectRecord = {
        id: `proj-${Date.now()}`,
        slug: uniqueSlug,
        title: values.title.trim(),
        thumbnail: resolvePreviewThumbnail(values.thumbnail),
        url: values.url.trim() || null,
        repoUrl: values.repoUrl.trim() || null,
        techStack: values.techStack,
        category: values.category,
        year: values.year.trim(),
        role: values.role.trim(),
        readTime: values.readTime.trim(),
        contentHtml: values.contentHtml,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemoryProjects = [created, ...inMemoryProjects];
      return created;
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, [
        ...inMemoryProjects,
      ]);
      return created;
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

      // Builds FormData with changed thumbnail File ready for backend PUT /api/projects/:slug
      buildMultipartFormData(values, {
        folders: { thumbnail: "projects" },
      });

      const existing = inMemoryProjects.find((item) => item.slug === slug);
      if (!existing) {
        throw new Error("Project not found");
      }

      const updated: ProjectRecord = {
        ...existing,
        title: values.title.trim(),
        thumbnail: resolvePreviewThumbnail(values.thumbnail),
        url: values.url.trim() || null,
        repoUrl: values.repoUrl.trim() || null,
        techStack: values.techStack,
        category: values.category,
        year: values.year.trim(),
        role: values.role.trim(),
        readTime: values.readTime.trim(),
        contentHtml: values.contentHtml,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemoryProjects = inMemoryProjects.map((item) =>
        item.slug === slug ? updated : item,
      );
      return updated;
    },
    onSuccess: () => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, [
        ...inMemoryProjects,
      ]);
    },
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      inMemoryProjects = inMemoryProjects.filter((item) => item.id !== id);
      return id;
    },
    onSuccess: () => {
      queryClient.setQueryData<ProjectRecord[]>(PROJECTS_QUERY_KEY, [
        ...inMemoryProjects,
      ]);
    },
  });
}
