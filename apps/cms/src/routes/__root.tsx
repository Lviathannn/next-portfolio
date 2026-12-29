import type { QueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";

export type RouterContext = {
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  pendingComponent: PendingComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  return <Outlet />;
}

function PendingComponent() {
  return (
    <main className="bg-background flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <BrandLogo />
      <div className="text-muted-foreground inline-flex items-center gap-2 font-mono text-xs">
        <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
        Loading workspace
      </div>
    </main>
  );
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
