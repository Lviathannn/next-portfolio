import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { buildMultipartFormData } from "@/lib/form-data";
import { MOCK_SKILLS } from "./mock-skills";
import type { SkillFormValues } from "./schemas";
import type { SkillRecord } from "./types";

export const SKILLS_QUERY_KEY = ["skills"] as const;

let inMemorySkills: SkillRecord[] = [...MOCK_SKILLS];

export function useSkillsQuery() {
  return useQuery<SkillRecord[]>({
    queryKey: SKILLS_QUERY_KEY,
    queryFn: async () => inMemorySkills,
    initialData: () => inMemorySkills,
    staleTime: Infinity,
  });
}

function resolveSkillImage(value: string | File): string {
  if (value instanceof File) {
    return URL.createObjectURL(value);
  }
  return value.trim();
}

export function useCreateSkillMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: SkillFormValues): Promise<SkillRecord> => {
      // Builds FormData with changed image File ready for backend POST /api/skills
      buildMultipartFormData(values, {
        folders: { image: "skills" },
      });

      const created: SkillRecord = {
        id: `skill-${Date.now()}`,
        name: values.name.trim(),
        type: values.type,
        image: resolveSkillImage(values.image),
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemorySkills = [created, ...inMemorySkills];
      return created;
    },
    onSuccess: () => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, [
        ...inMemorySkills,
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

      // Builds FormData with changed image File ready for backend PUT /api/skills/:id
      buildMultipartFormData(values, {
        folders: { image: "skills" },
      });

      const existing = inMemorySkills.find((item) => item.id === id);
      if (!existing) {
        throw new Error("Skill not found");
      }

      const updated: SkillRecord = {
        ...existing,
        name: values.name.trim(),
        type: values.type,
        image: resolveSkillImage(values.image),
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemorySkills = inMemorySkills.map((item) =>
        item.id === id ? updated : item,
      );
      return updated;
    },
    onSuccess: () => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, [
        ...inMemorySkills,
      ]);
    },
  });
}

export function useDeleteSkillMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      inMemorySkills = inMemorySkills.filter((item) => item.id !== id);
      return id;
    },
    onSuccess: () => {
      queryClient.setQueryData<SkillRecord[]>(SKILLS_QUERY_KEY, [
        ...inMemorySkills,
      ]);
    },
  });
}
