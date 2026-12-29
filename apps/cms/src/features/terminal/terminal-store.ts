import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MOCK_TERMINAL_COMMANDS } from "./mock-commands";
import type { TerminalCommandFormValues } from "./schemas";
import type { TerminalCommandRecord } from "./types";

export const TERMINAL_COMMANDS_QUERY_KEY = ["terminal-commands"] as const;

let inMemoryCommands: TerminalCommandRecord[] = [...MOCK_TERMINAL_COMMANDS];

export function useTerminalCommandsQuery() {
  return useQuery<TerminalCommandRecord[]>({
    queryKey: TERMINAL_COMMANDS_QUERY_KEY,
    queryFn: async () => inMemoryCommands,
    initialData: () => inMemoryCommands,
    staleTime: Infinity,
  });
}

export function getTerminalCommandByIdSync(
  id: string,
): TerminalCommandRecord | undefined {
  return inMemoryCommands.find((item) => item.id === id);
}

export function useCreateTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      values: TerminalCommandFormValues,
    ): Promise<TerminalCommandRecord> => {
      const normalizedCmd = values.command.trim().toLowerCase();
      const duplicate = inMemoryCommands.some(
        (item) => item.command === normalizedCmd,
      );
      if (duplicate) {
        throw new Error(`Command "$ ${normalizedCmd}" already exists`);
      }

      const created: TerminalCommandRecord = {
        id: `cmd-${Date.now()}`,
        command: normalizedCmd,
        aliases: values.aliases
          .map((a) => a.trim().toLowerCase())
          .filter(Boolean),
        description: values.description.trim(),
        enabled: values.enabled,
        outputType: values.outputType,
        boundSource: values.boundSource,
        heading: values.heading.trim(),
        subtitle: values.subtitle.trim(),
        keyValueRows: values.keyValueRows,
        timelineItems: values.timelineItems,
        groups: values.groups,
        links: values.links,
        richTextHtml: values.richTextHtml,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemoryCommands = [...inMemoryCommands, created];
      return created;
    },
    onSuccess: () => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        [...inMemoryCommands],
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
      const { id, values } = params;
      const normalizedCmd = values.command.trim().toLowerCase();

      const duplicate = inMemoryCommands.some(
        (item) => item.id !== id && item.command === normalizedCmd,
      );
      if (duplicate) {
        throw new Error(`Command "$ ${normalizedCmd}" already exists`);
      }

      const existing = inMemoryCommands.find((item) => item.id === id);
      if (!existing) {
        throw new Error("Command not found");
      }

      const updated: TerminalCommandRecord = {
        ...existing,
        command: normalizedCmd,
        aliases: values.aliases
          .map((a) => a.trim().toLowerCase())
          .filter(Boolean),
        description: values.description.trim(),
        enabled: values.enabled,
        outputType: values.outputType,
        boundSource: values.boundSource,
        heading: values.heading.trim(),
        subtitle: values.subtitle.trim(),
        keyValueRows: values.keyValueRows,
        timelineItems: values.timelineItems,
        groups: values.groups,
        links: values.links,
        richTextHtml: values.richTextHtml,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemoryCommands = inMemoryCommands.map((item) =>
        item.id === id ? updated : item,
      );
      return updated;
    },
    onSuccess: () => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        [...inMemoryCommands],
      );
    },
  });
}

export function useToggleTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<TerminalCommandRecord> => {
      const existing = inMemoryCommands.find((item) => item.id === id);
      if (!existing) throw new Error("Command not found");

      const updated: TerminalCommandRecord = {
        ...existing,
        enabled: !existing.enabled,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      inMemoryCommands = inMemoryCommands.map((item) =>
        item.id === id ? updated : item,
      );
      return updated;
    },
    onSuccess: () => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        [...inMemoryCommands],
      );
    },
  });
}

export function useDeleteTerminalCommandMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<string> => {
      inMemoryCommands = inMemoryCommands.filter((item) => item.id !== id);
      return id;
    },
    onSuccess: () => {
      queryClient.setQueryData<TerminalCommandRecord[]>(
        TERMINAL_COMMANDS_QUERY_KEY,
        [...inMemoryCommands],
      );
    },
  });
}
