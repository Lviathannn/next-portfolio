import { queryOptions } from "@tanstack/react-query";
import { authClient } from "./auth-client";

export type AuthSessionData = NonNullable<
  Awaited<ReturnType<typeof authClient.getSession>>["data"]
>;

export const sessionQueryKey = ["auth", "session"] as const;

export const sessionQueryOptions = queryOptions({
  queryKey: sessionQueryKey,
  queryFn: async (): Promise<AuthSessionData | null> => {
    try {
      const { data, error } = await authClient.getSession();
      if (error) return null;
      return data ?? null;
    } catch {
      return null;
    }
  },
  staleTime: 10_000,
  retry: false,
});
