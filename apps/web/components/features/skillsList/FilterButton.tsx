"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "@/utils/utils";
import type { SkillFilter } from "./SkillsTabs";

type Props = {
  filter: SkillFilter;
  counts?: Record<SkillFilter, number>;
  onSelect: (nextFilter: SkillFilter) => void;
};

const tabs: { value: SkillFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "language", label: "Languages" },
  { value: "library", label: "Libraries" },
  { value: "tools", label: "Tools" },
];

export default function FilterButton({ filter, counts, onSelect }: Props) {
  const prefersReducedMotion = useReducedMotion();

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 450, damping: 35, mass: 0.8 };

  return (
    <LayoutGroup id="skills-tabs">
      <div
        role="tablist"
        aria-label="Filter skills by category"
        className="flex w-full items-center gap-2 overflow-x-auto border-b border-slate-200 pb-0 dark:border-white/10 sm:gap-3"
      >
      {tabs.map((tab) => {
        const isActive = filter === tab.value;
        const count = counts?.[tab.value];

        return (
          <button
            key={tab.value}
            id={`skills-tab-${tab.value}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`skills-panel-${tab.value}`}
            onClick={() => onSelect(tab.value)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-t-lg px-3.5 pt-2 pb-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:text-slate-950 dark:focus-visible:text-white",
              isActive
                ? "text-slate-950 dark:text-white"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {isActive && (
              <motion.span
                layoutId="skills-active-tab-bg"
                aria-hidden="true"
                transition={springTransition}
                className="pointer-events-none absolute inset-x-0 top-0 bottom-1 -z-10 rounded-lg bg-slate-900/[0.045] dark:bg-white/[0.06]"
              />
            )}

            <span className="relative z-10">{tab.label}</span>

            {typeof count === "number" && (
              <span
                className={cn(
                  "font-firacode relative z-10 text-[11px] tabular-nums transition-colors duration-150",
                  isActive
                    ? "text-accent_hover dark:text-accent_primary"
                    : "text-slate-400 dark:text-slate-500",
                )}
              >
                {count}
              </span>
            )}

            {isActive && (
              <motion.span
                layoutId="skills-active-tab-indicator"
                aria-hidden="true"
                transition={springTransition}
                className="bg-accent_hover dark:bg-accent_primary pointer-events-none absolute inset-x-0 bottom-0 h-[2px] rounded-full"
              />
            )}
          </button>
        );
      })}
      </div>
    </LayoutGroup>
  );
}
