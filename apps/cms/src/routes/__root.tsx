import { useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { TopLoader } from "@/components/layout/TopLoader";
import { Button } from "@/components/ui/button";
import { getProjectBySlugSync } from "@/features/projects/projects-store";
import { getTerminalCommandByIdSync } from "@/features/terminal/terminal-store";

export type RouterContext = {
  queryClient: QueryClient;
};

const ROUTE_TITLES: Record<string, string> = {
  "/": "Landing Page · Asrul CMS",
  "/projects": "Projects · Asrul CMS",
  "/projects/new": "Create Project · Asrul CMS",
  "/skills": "Skills · Asrul CMS",
  "/terminal": "Terminal · Asrul CMS",
  "/terminal/new": "Add Command · Asrul CMS",
  "/gallery": "Gallery · Asrul CMS",
  "/login": "Sign in · Asrul CMS",
  "/forgot-password": "Reset password · Asrul CMS",
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  pendingComponent: RootPendingComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  useEffect(() => {
    if (ROUTE_TITLES[pathname]) {
      document.title = ROUTE_TITLES[pathname];
      return;
    }

    if (pathname.startsWith("/projects/")) {
      const [slug, action] = pathname
        .slice("/projects/".length)
        .split("/")
        .filter(Boolean);
      const project = slug ? getProjectBySlugSync(slug) : undefined;
      if (action === "edit") {
        document.title = project
          ? `Edit ${project.title} · Asrul CMS`
          : "Edit Project · Asrul CMS";
        return;
      }
      document.title = project
        ? `${project.title} · Asrul CMS`
        : "Project Detail · Asrul CMS";
      return;
    }

    if (pathname.startsWith("/terminal/")) {
      const [id] = pathname
        .slice("/terminal/".length)
        .split("/")
        .filter(Boolean);
      const command = id ? getTerminalCommandByIdSync(id) : undefined;
      document.title = command
        ? `Edit $ ${command.command} · Asrul CMS`
        : "Edit Command · Asrul CMS";
      return;
    }

    document.title = "Asrul CMS";
  }, [pathname]);

  return (
    <>
      <TopLoader />
      <Outlet />
    </>
  );
}

function RootPendingComponent() {
  return <LoadingScreen label="Loading workspace" />;
}

function NotFoundComponent() {
  return (
    <main className="bg-background flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <BrandLogo />
      <div className="space-y-2">
        <p className="text-primary font-mono text-xs">404</p>
        <h1 className="text-foreground text-2xl font-medium tracking-[-0.02em]">
          Page not found
        </h1>
        <p className="text-muted-foreground text-sm">
          The page you requested does not exist in Asrul CMS.
        </p>
      </div>
      <Button asChild variant="outline" size="sm">
        <Link to="/">Return to dashboard</Link>
      </Button>
    </main>
  );
}
