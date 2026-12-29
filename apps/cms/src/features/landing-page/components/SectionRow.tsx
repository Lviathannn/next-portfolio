import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionRowProps = {
  title: string;
  description: string;
  meta?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * Two-column editorial settings row (left: context & description, right: fields).
 * Avoids heavy box-inside-box nesting while keeping clear visual grouping.
 */
export function SectionRow({
  title,
  description,
  meta,
  action,
  className,
  children,
}: SectionRowProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 py-7 first:pt-2 last:pb-2 lg:grid-cols-12 lg:gap-10",
        className,
      )}
    >
      <div className="space-y-2 lg:col-span-4">
        <div className="flex items-center justify-between gap-2 lg:block lg:space-y-1.5">
          <div className="flex items-center gap-2">
            <h2 className="text-foreground text-sm font-medium">{title}</h2>
            {meta && (
              <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
                {meta}
              </span>
            )}
          </div>
          {action && <div className="lg:pt-2">{action}</div>}
        </div>
        <p className="text-muted-foreground max-w-[34ch] text-xs leading-relaxed">
          {description}
        </p>
      </div>

      <div className="space-y-5 lg:col-span-8">{children}</div>
    </div>
  );
}
