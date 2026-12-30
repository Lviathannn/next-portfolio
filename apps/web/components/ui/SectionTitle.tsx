import type { ReactNode } from "react";
import { cn } from "@/utils/utils";

type Props = {
  title: string;
  eyebrow?: string;
  description?: string;
  meta?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
  tagStyle?: string;
  as?: "h1" | "h2";
};

export default function SectionTitle({
  title,
  eyebrow,
  description,
  meta,
  action,
  align = "left",
  className,
  tagStyle,
  as: Heading = "h2",
}: Props) {
  const isCentered = align === "center";
  const labelText = eyebrow ?? title;
  const hasTopRow = Boolean(eyebrow || meta);

  return (
    <header
      className={cn(
        "w-full",
        isCentered
          ? "mx-auto flex max-w-2xl flex-col items-center text-center"
          : "flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8",
        className,
      )}
    >
      <div className={cn("min-w-0", !isCentered && "max-w-xl")}>
        {hasTopRow && (
          <div
            className={cn(
              "font-firacode flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium",
              isCentered && "justify-center",
            )}
          >
            {eyebrow && (
              <span
                className={cn(
                  "text-accent_hover dark:text-accent_primary",
                  tagStyle,
                )}
              >
                {labelText}
              </span>
            )}
            {eyebrow && meta && (
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-white/20"
              >
                ·
              </span>
            )}
            {meta && (
              <span className="text-slate-500 tabular-nums dark:text-slate-400">
                {meta}
              </span>
            )}
          </div>
        )}

        <Heading className="mt-2 text-3xl leading-[1.12] font-medium tracking-[-0.03em] text-slate-950 sm:text-4xl dark:text-white">
          {title}
        </Heading>

        {description && (
          <p
            className={cn(
              "mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-400",
              isCentered ? "mx-auto max-w-[50ch]" : "max-w-[52ch]",
            )}
          >
            {description}
          </p>
        )}
      </div>

      {action && (
        <div
          className={cn("shrink-0", isCentered ? "mt-6" : "w-full md:w-auto")}
        >
          {action}
        </div>
      )}
    </header>
  );
}
