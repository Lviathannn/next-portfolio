import { Suspense, useState } from "react";
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { CmsNavbar } from "@/components/layout/CmsNavbar";
import { CmsSidebar } from "@/components/layout/CmsSidebar";
import {
  LoadingScreen,
  PageLoadingSkeleton,
} from "@/components/layout/LoadingScreen";
import { sessionQueryOptions } from "@/lib/session-query";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.fetchQuery(sessionQueryOptions);

    if (!session) {
      throw redirect({
        to: "/login",
        replace: true,
        search: {
          redirect: location.pathname !== "/" ? location.pathname : undefined,
        },
      });
    }

    return { session };
  },
  pendingComponent: AuthenticatedPending,
  component: AuthenticatedLayout,
});

function AuthenticatedPending() {
  return <LoadingScreen label="Checking session" />;
}

function AuthenticatedLayout() {
  const { session } = Route.useRouteContext();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="text-foreground flex min-h-screen w-full bg-[#090a0e]">
      <CmsSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Inset workspace canvas on desktop, full-bleed on mobile */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:p-2 lg:pl-0">
        <div className="flex min-h-full flex-1 flex-col bg-[#11131a] lg:rounded-2xl lg:border lg:border-white/8">
          <CmsNavbar
            user={session.user}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />

          <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:py-7">
            <Suspense fallback={<PageLoadingSkeleton />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
