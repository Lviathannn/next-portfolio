"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import Blob from "@/components/ui/Blob";
import { GridCard } from "@/components/features/gridcard/GridCard";
import { cn } from "@/utils/utils";

type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  location: string;
  employmentType: string;
  isCurrent?: boolean;
  highlights: string[];
  tags: string[];
};

const experiences: ExperienceItem[] = [
  {
    role: "Frontend Engineer",
    company: "PT. Bank Sinarmas, Tbk.",
    period: "Apr 2026 — Present",
    location: "South Tangerang, Indonesia",
    employmentType: "Full-time",
    isCurrent: true,
    highlights: [
      "Build and maintain production web applications, translating business requirements into reliable frontend architecture.",
      "Partner with Backend Engineers and QA teams on API integration, debugging, and shipping scalable features.",
      "Review pull requests to uphold code quality, runtime performance, and shared engineering standards.",
    ],
    tags: ["Next.js", "TypeScript", "Micro Frontend", "Code Review"],
  },
  {
    role: "Frontend Engineer",
    company: "Synapsis ID",
    period: "May 2024 — Jan 2026",
    location: "East Jakarta, Indonesia",
    employmentType: "Full-time",
    highlights: [
      "Built web applications aligned with Business Analyst specifications and core product objectives.",
      "Collaborated with Backend Developers and UI/UX Designers to ship interfaces faithful to PRDs.",
      "Investigated and resolved QA-reported issues, improving application stability and responsiveness.",
    ],
    tags: ["React.js", "Next.js", "TypeScript", "Tailwind CSS"],
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      id="experience"
      className="relative flex scroll-mt-24 flex-col items-center gap-16 py-24"
    >
      <div ref={timelineRef} className="relative z-10 w-full">
        {/* Static vertical timeline rail */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-4 w-px -translate-x-1/2 bg-slate-200 md:left-1/2 dark:bg-white/10"
        />

        {/* Scroll-driven vertical progress rail */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { scaleY }}
          className="from-accent_primary via-accent_secondary absolute top-2 bottom-2 left-4 w-[2px] origin-top -translate-x-1/2 bg-gradient-to-b to-cyan-400/70 md:left-1/2"
        />

        <div className="flex flex-col gap-12 md:gap-16">
          {experiences.map((exp, index) => {
            const isLeft = index % 2 === 0;
            const orderLabel = String(index + 1).padStart(2, "0");

            return (
              <div
                key={exp.company}
                className="relative grid grid-cols-1 md:grid-cols-2 md:items-start"
              >
                {/* Vertical timeline node */}
                <motion.div
                  initial={
                    prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }
                  }
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="absolute top-7 left-4 z-10 flex -translate-x-1/2 items-center justify-center md:left-1/2"
                >
                  <span
                    className={cn(
                      "dark:bg-primary flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 bg-slate-100",
                      exp.isCurrent
                        ? "border-accent_primary"
                        : "border-slate-400 dark:border-white/35",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        exp.isCurrent
                          ? "bg-accent_primary"
                          : "bg-slate-400 dark:bg-white/50",
                      )}
                    />
                  </span>
                </motion.div>

                {/* Period & location on the opposite side of the rail (Desktop) */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: isLeft ? 16 : -16 }
                  }
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08,
                    ease: EASE_OUT,
                  }}
                  className={cn(
                    "hidden pt-5 md:flex md:flex-col md:gap-1",
                    isLeft
                      ? "md:order-2 md:items-start md:pl-12 md:text-left"
                      : "md:order-1 md:items-end md:pr-12 md:text-right",
                  )}
                >
                  <p className="font-firacode text-sm font-medium text-slate-800 tabular-nums dark:text-slate-100">
                    {exp.period}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {exp.location}
                  </p>
                </motion.div>

                {/* Experience card */}
                <motion.div
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    ease: EASE_OUT,
                  }}
                  className={cn(
                    "pl-10 sm:pl-12 md:pl-0",
                    isLeft ? "md:order-1 md:pr-12" : "md:order-2 md:pl-12",
                  )}
                >
                  <GridCard className="relative w-full">
                    <article className="z-10 flex w-full flex-col rounded-2xl border border-white/10 p-6 text-white transition-colors duration-150 hover:border-white/20 sm:p-8">
                      {/* Quiet top metadata row */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-firacode text-xs text-slate-400 tabular-nums">
                          {orderLabel} · {exp.employmentType}
                        </span>

                        {exp.isCurrent && (
                          <span className="font-firacode inline-flex items-center gap-2 text-xs text-slate-200">
                            <span
                              aria-hidden="true"
                              className="bg-accent_primary h-1.5 w-1.5 rounded-full"
                            />
                            Current
                          </span>
                        )}
                      </div>

                      {/* Company & role hierarchy */}
                      <header className="mt-4">
                        <h3 className="text-xl leading-snug font-medium tracking-[-0.02em] text-white sm:text-2xl">
                          {exp.company}
                        </h3>
                        <p className="text-accent_primary mt-1 text-sm font-medium">
                          {exp.role}
                        </p>

                        {/* Mobile period & location */}
                        <p className="font-firacode mt-3 text-xs text-slate-400 tabular-nums md:hidden">
                          {exp.period} · {exp.location}
                        </p>
                      </header>

                      {/* Hairline-divided contributions */}
                      <ul className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                        {exp.highlights.map((item) => (
                          <li
                            key={item}
                            className="py-3.5 text-sm leading-relaxed text-slate-300 first:pt-3.5 last:pb-3.5"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>

                      {/* Stack footer */}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {exp.tags.map((tag) => (
                          <span
                            key={tag}
                            className="font-firacode rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  </GridCard>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      <Blob className="top-28 -left-24 h-56 w-56 bg-blue-500/35 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
      <Blob className="bg-accent_primary/35 -right-24 bottom-16 h-56 w-56 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
    </section>
  );
}
