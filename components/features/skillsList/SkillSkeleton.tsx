import { Skeleton } from "../../ui/skeleton";

export default function SkillSkeleton() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 rounded-xl border border-slate-200/90 bg-white/80 p-6 dark:border-white/10 dark:bg-dark/80 sm:py-8">
      <Skeleton className="h-12 w-12 rounded-lg bg-slate-200 dark:bg-white/10 sm:h-14 sm:w-14" />
      <Skeleton className="h-4 w-20 bg-slate-200 dark:bg-white/10" />
    </div>
  );
}
