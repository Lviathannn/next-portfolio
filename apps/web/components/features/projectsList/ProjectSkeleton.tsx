import { Skeleton } from "../../ui/skeleton";

export default function ProjectSkeleton() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/85 dark:border-white/10 dark:bg-dark/85">
      <Skeleton className="aspect-video w-full rounded-none bg-slate-200 dark:bg-white/5" />
      <div className="flex flex-1 flex-col p-6">
        <Skeleton className="h-5 w-40 bg-slate-200 dark:bg-white/10" />
        <Skeleton className="mt-2 h-4 w-32 bg-slate-200 dark:bg-white/5" />
        <div className="mt-4 mb-6 flex gap-2">
          <Skeleton className="h-6 w-16 bg-slate-200 dark:bg-white/5" />
          <Skeleton className="h-6 w-20 bg-slate-200 dark:bg-white/5" />
          <Skeleton className="h-6 w-16 bg-slate-200 dark:bg-white/5" />
        </div>
        <div className="mt-auto flex justify-between border-t border-slate-200/80 pt-4 dark:border-white/10">
          <Skeleton className="h-4 w-24 bg-slate-200 dark:bg-white/10" />
          <Skeleton className="h-4 w-16 bg-slate-200 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}
