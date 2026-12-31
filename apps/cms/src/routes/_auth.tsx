import { Suspense } from "react";
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { AuthPreviewPanel } from "@/features/auth/components/AuthPreviewPanel";
import { sessionQueryOptions } from "@/lib/session-query";

export const Route = createFileRoute("/_auth")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(sessionQueryOptions);

    if (session) {
      throw redirect({ to: "/", replace: true });
    }
  },
  pendingComponent: AuthPending,
  component: AuthLayout,
});

function AuthPending() {
  return <LoadingScreen label="Checking session" />;
}

function AuthLayout() {
  return (
    <div className="bg-background text-foreground grid min-h-screen w-full grid-cols-1 lg:grid-cols-12">
      <AuthPreviewPanel />

      <main className="relative flex min-h-screen flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-5 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <span className="text-muted-foreground hidden font-mono text-xs lg:inline">
            Private workspace
          </span>
        </div>

        <div className="mx-auto my-12 w-full max-w-95">
          <Suspense
            fallback={<LoadingScreen fullScreen={false} label="Loading form" />}
          >
            <Outlet />
          </Suspense>
        </div>

        <footer className="border-border text-muted-foreground flex items-center justify-center border-t pt-6 font-mono text-xs">
          &copy; 2026 Muhammad Asrul. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
