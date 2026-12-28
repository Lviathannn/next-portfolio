"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import FilterButton from "./FilterButton";
import SkillsCard from "./SkillsCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { SkillFilter } from "./SkillsTabs";

export type SkillItem = {
  id: string;
  title: string;
  logo: string;
};

type Props = {
  initialFilter: SkillFilter;
  skillsByTab: Record<SkillFilter, SkillItem[]>;
};

const TAB_ORDER: SkillFilter[] = ["all", "language", "library", "tools"];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type PanelVariantContext = {
  direction: number;
  distance: number;
  reduced: boolean;
};

const panelVariants = {
  enter: ({ direction, distance }: PanelVariantContext) => ({
    opacity: 0,
    x: direction * distance,
  }),
  center: ({ reduced }: PanelVariantContext) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: reduced ? 0.01 : 0.22,
      ease: EASE_OUT,
    },
  }),
  exit: ({ direction, distance, reduced }: PanelVariantContext) => ({
    opacity: 0,
    x: -direction * distance,
    transition: {
      duration: reduced ? 0.01 : 0.16,
      ease: EASE_OUT,
    },
  }),
};

export default function SkillsTabsClient({
  initialFilter,
  skillsByTab,
}: Props) {
  const prefersReducedMotion = useReducedMotion();
  const [{ filter: activeFilter, direction }, setTabState] = useState<{
    filter: SkillFilter;
    direction: number;
  }>({
    filter: initialFilter,
    direction: 0,
  });

  const handleSelect = (nextFilter: SkillFilter) => {
    if (nextFilter === activeFilter) return;

    const prevIndex = TAB_ORDER.indexOf(activeFilter);
    const nextIndex = TAB_ORDER.indexOf(nextFilter);

    setTabState({
      filter: nextFilter,
      direction: nextIndex > prevIndex ? 1 : -1,
    });

    const target =
      nextFilter === "all" ? "/skills" : `/skills?filter=${nextFilter}`;
    window.history.replaceState(null, "", target);
  };

  const counts: Record<SkillFilter, number> = {
    all: skillsByTab.all.length,
    language: skillsByTab.language.length,
    library: skillsByTab.library.length,
    tools: skillsByTab.tools.length,
  };

  const activeSkills = skillsByTab[activeFilter];
  const panelContext: PanelVariantContext = {
    direction,
    distance: prefersReducedMotion ? 0 : 18,
    reduced: Boolean(prefersReducedMotion),
  };

  return (
    <div className="flex w-full flex-col gap-8">
      <ScrollReveal direction="up" delay={0.05} className="w-full">
        <FilterButton
          filter={activeFilter}
          counts={counts}
          onSelect={handleSelect}
        />
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.1} className="w-full">
        <AnimatePresence mode="wait" initial={false} custom={panelContext}>
          <motion.div
            key={activeFilter}
            id={`skills-panel-${activeFilter}`}
            role="tabpanel"
            aria-labelledby={`skills-tab-${activeFilter}`}
            custom={panelContext}
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5"
          >
            {activeSkills.map((skill, idx) => (
              <motion.div
                key={`${activeFilter}-${skill.id}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 10, scale: 0.97 }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    duration: prefersReducedMotion ? 0.01 : 0.24,
                    delay: prefersReducedMotion
                      ? 0
                      : Math.min(idx * 0.025, 0.22),
                    ease: EASE_OUT,
                  },
                }}
                className="h-full"
              >
                <SkillsCard title={skill.title} logo={skill.logo} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </ScrollReveal>
    </div>
  );
}
