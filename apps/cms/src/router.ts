import { createRouter } from "@tanstack/react-router";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { queryClient } from "./lib/query-client";
import { routeTree } from "./routeTree.gen";

export const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: PageLoadingSkeleton,
  defaultPendingMs: 120,
  defaultPendingMinMs: 240,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
