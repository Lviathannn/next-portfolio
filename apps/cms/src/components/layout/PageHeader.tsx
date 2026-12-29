import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-end",
        className,
      )}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <Icon
            size={20}
            strokeWidth={1.5}
            className="text-primary shrink-0"
            aria-hidden="true"
          />
          <h1 className="text-foreground text-xl leading-tight font-medium tracking-[-0.02em] sm:text-2xl">
            {title}
          </h1>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {subtitle}
        </p>
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
