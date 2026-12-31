import { BrandLogo } from "@/components/BrandLogo";
import { Skeleton } from "@/components/ui/skeleton";

type LoadingScreenProps = {
  label?: string;
  fullScreen?: boolean;
};

/**
 * Full-screen loading view (equivalent to Next.js root app/loading.tsx).
 * Used during initial SPA boot, auth session verification, and top-level route suspense.
 */
export function LoadingScreen({
  label = "Loading workspace",
  fullScreen = true,
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        fullScreen
          ? "flex min-h-screen w-full items-center justify-center bg-[#090a0e] p-6"
          : "flex min-h-60 w-full items-center justify-center p-6"
      }
    >
      <BrandLogo size="lg" className="cms-logo-breathe" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * In-layout dashboard skeleton (equivalent to Next.js app/(dashboard)/loading.tsx).
 * Renders inside the authenticated shell while route chunks or primary data load.
 */
export function PageLoadingSkeleton() {
  return (
    <div role="status" aria-label="Loading page content" className="space-y-6">
      {/* PageHeader skeleton */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-center">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-8 rounded-lg" />
            <Skeleton className="h-6 w-40" />
          </div>
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>

      {/* Tabs / filter bar skeleton */}
      <div className="flex items-center gap-3 border-b border-white/[0.07] pb-3">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-5 w-24" />
      </div>

      {/* Editorial 2-column content skeleton */}
      <div className="divide-y divide-white/[0.07]">
        {[0, 1].map((row) => (
          <div
            key={row}
            className="grid grid-cols-1 gap-6 py-6 first:pt-1 lg:grid-cols-12 lg:gap-10"
          >
            <div className="space-y-2 lg:col-span-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-56 max-w-full" />
              <Skeleton className="h-3.5 w-44 max-w-full" />
            </div>

            <div className="space-y-4 lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-24 w-full rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
