import {
  Outlet,
  createFileRoute,
  redirect,
  useRouterState,
} from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthPreviewPanel } from "@/features/auth/components/AuthPreviewPanel";
import { sessionQueryOptions } from "@/lib/session-query";

export const Route = createFileRoute("/_auth")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(sessionQueryOptions);

    if (session) {
      throw redirect({ to: "/", replace: true });
    }
  },
  component: AuthLayout,
});

function AuthLayout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const stepLabel = pathname.includes("forgot-password")
    ? "02 / Reset password"
    : "01 / Sign in";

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
          <span className="text-muted-foreground font-mono text-xs">
            {stepLabel}
          </span>
        </div>

        <div className="mx-auto my-12 w-full max-w-[380px]">
          <Outlet />
        </div>

        <footer className="border-border text-muted-foreground flex items-center justify-between border-t pt-6 font-mono text-xs">
          <span>Muhammad Asrul</span>
          <span>BetterAuth</span>
        </footer>
      </main>
    </div>
  );
}
