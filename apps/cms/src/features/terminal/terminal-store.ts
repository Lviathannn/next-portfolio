import { AxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { TerminalCommandFormValues } from "./schemas";
import type { TerminalCommandRecord } from "./types";

export const TERMINAL_COMMANDS_QUERY_KEY = ["terminal-commands"] as const;

let cachedCommands: TerminalCommandRecord[] = [];

function extractApiError(error: unknown, fallback: string): Error {
  if (error instanceof AxiosError) {
    const message =
      (error.response?.data as { error?: string } | undefined)?.error ??
      error.message;
    return new Error(message || fallback);
  }
  return error instanceof Error ? error : new Error(fallback);
}

export function useTerminalCommandsQuery() {
  return useQuery<TerminalCommandRecord[]>({
    queryKey: TERMINAL_COMMANDS_QUERY_KEY,
    queryFn: async () => {
      try {
        const { data } = await api.get<{ data: TerminalCommandRecord[] }>(
          "/api/terminal",
        );
        cachedCommands = data.data;
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to load terminal commands");
      }
    },
  });
}

export function getTerminalCommandByIdSync(
  id: string,
): TerminalCommandRecord | undefined {
  return cachedCommands.find((item) => item.id === id);
}

export function useCreateTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      values: TerminalCommandFormValues,
    ): Promise<TerminalCommandRecord> => {
      try {
        const { data } = await api.post<{ data: TerminalCommandRecord }>(
          "/api/terminal",
          values,
        );
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to create terminal command");
      }
    },
    onSuccess: (created) => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        (prev) => {
          const next = [...(prev ?? []), created];
          cachedCommands = next;
          return next;
        },
      );
    },
  });
}

export function useUpdateTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      values: TerminalCommandFormValues;
    }): Promise<TerminalCommandRecord> => {
      try {
        const { data } = await api.put<{ data: TerminalCommandRecord }>(
          `/api/terminal/${encodeURIComponent(params.id)}`,
          params.values,
        );
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to update terminal command");
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        (prev) => {
          const next = (prev ?? []).map((item) =>
            item.id === updated.id ? updated : item,
          );
          cachedCommands = next;
          return next;
        },
      );
    },
  });
}

export function useToggleTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<TerminalCommandRecord> => {
      try {
        const { data } = await api.patch<{ data: TerminalCommandRecord }>(
          `/api/terminal/${encodeURIComponent(id)}/toggle`,
        );
        return data.data;
      } catch (error) {
        throw extractApiError(error, "Failed to toggle command status");
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        (prev) => {
          const next = (prev ?? []).map((item) =>
            item.id === updated.id ? updated : item,
          );
          cachedCommands = next;
          return next;
        },
      );
    },
  });
}

export function useDeleteTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      try {
        await api.delete(`/api/terminal/${encodeURIComponent(id)}`);
        return id;
      } catch (error) {
        throw extractApiError(error, "Failed to delete terminal command");
      }
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        (prev) => {
          const next = (prev ?? []).filter((item) => item.id !== deletedId);
          cachedCommands = next;
          return next;
        },
      );
    },
  });
}
