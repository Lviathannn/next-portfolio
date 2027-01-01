"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { Briefcase, GraduationCap } from "lucide-react";
import type { EducationItem, ExperienceItem } from "@portfolio/types";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GridCard } from "@/components/features/gridcard/GridCard";
import type { CmsLandingPageData } from "@/services/cms";
import { cn } from "@/utils/utils";

type TimelineTab = "experience" | "education";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatMonthToken(raw: string): string {
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const monthIdx = Number(match[2]) - 1;
  const month = MONTH_NAMES[monthIdx];
  return month ? `${month} ${match[1]}` : trimmed;
}

function formatEmploymentType(raw: string): string {
  if (raw === "Fulltime") return "Full-time";
  return raw;
}

const DEFAULT_EXPERIENCES: ExperienceItem[] = [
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

const DEFAULT_EDUCATIONS: EducationItem[] = [
  {
    institution: "Alterra Academy",
    program: "Frontend Engineering With React",
    period: "2024",
    type: "Bootcamp",
    summary:
      "Intensive frontend engineering bootcamp focused on component architecture, modern React patterns, Next.js, and production TypeScript workflows.",
    skills: ["HTML", "JavaScript", "React.js", "Next.js", "TypeScript"],
  },
  {
    institution: "STMIK Mardira Indonesia",
    program: "Teknik Informatika",
    period: "2021 — 2025",
    type: "University",
    summary:
      "Undergraduate informatics studies covering algorithms, data structures, software engineering principles, and full-stack web fundamentals.",
    skills: ["HTML", "JavaScript", "PHP", "C++", "Python"],
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function TimelineRail({ children }: { children: ReactNode }) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 70%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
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
        className="from-accent_primary via-accent_secondary absolute top-2 bottom-2 left-4 w-0.5 origin-top -translate-x-1/2 bg-linear-to-b to-cyan-400/70 md:left-1/2"
      />

      <div className="flex flex-col gap-12 md:gap-16">{children}</div>
    </div>
  );
}

function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <TimelineRail>
      {items.map((exp, index) => {
        const isLeft = index % 2 === 0;
        const orderLabel = String(index + 1).padStart(2, "0");

        return (
          <div
            key={`${exp.company}-${index}`}
            className="relative grid grid-cols-1 md:grid-cols-2 md:items-start"
          >
            {/* Timeline dot node */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }
              }
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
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
                  : { opacity: 0, x: isLeft ? 12 : -12 }
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 0.06, ease: EASE_OUT }}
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
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className={cn(
                "pl-10 sm:pl-12 md:pl-0",
                isLeft ? "md:order-1 md:pr-12" : "md:order-2 md:pl-12",
              )}
            >
              <GridCard className="relative w-full">
                <article className="z-10 flex w-full flex-col rounded-2xl p-6 text-white transition-colors duration-150 sm:p-8">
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

                  {/* Numbered contributions */}
                  <ol className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {exp.highlights.map((item, itemIdx) => (
                      <li
                        key={`${item}-${itemIdx}`}
                        className="flex items-baseline gap-3 text-sm leading-relaxed text-slate-300"
                      >
                        <span className="font-firacode text-accent_primary w-5 shrink-0 text-xs font-medium tabular-nums">
                          {itemIdx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>

                  {/* Stack footer */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {exp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-firacode rounded-md border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-slate-300"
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
    </TimelineRail>
  );
}

function EducationTimeline({ items }: { items: EducationItem[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <TimelineRail>
      {items.map((edu, index) => {
        const isLeft = index % 2 === 0;
        const orderLabel = String(index + 1).padStart(2, "0");

        return (
          <div
            key={`${edu.institution}-${index}`}
            className="relative grid grid-cols-1 md:grid-cols-2 md:items-start"
          >
            {/* Timeline dot node */}
            <motion.div
              initial={
                prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }
              }
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="absolute top-7 left-4 z-10 flex -translate-x-1/2 items-center justify-center md:left-1/2"
            >
              <span
                className={cn(
                  "dark:bg-primary flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 bg-slate-100",
                  index === 0
                    ? "border-accent_primary"
                    : "border-slate-400 dark:border-white/35",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    index === 0
                      ? "bg-accent_primary"
                      : "bg-slate-400 dark:bg-white/50",
                  )}
                />
              </span>
            </motion.div>

            {/* Period & type on the opposite side of the rail (Desktop) */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, x: isLeft ? 12 : -12 }
              }
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: 0.06, ease: EASE_OUT }}
              className={cn(
                "hidden pt-5 md:flex md:flex-col md:gap-1",
                isLeft
                  ? "md:order-2 md:items-start md:pl-12 md:text-left"
                  : "md:order-1 md:items-end md:pr-12 md:text-right",
              )}
            >
              <p className="font-firacode text-sm font-medium text-slate-800 tabular-nums dark:text-slate-100">
                {edu.period}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {edu.type}
              </p>
            </motion.div>

            {/* Education card */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className={cn(
                "pl-10 sm:pl-12 md:pl-0",
                isLeft ? "md:order-1 md:pr-12" : "md:order-2 md:pl-12",
              )}
            >
              <GridCard className="relative w-full">
                <article className="z-10 flex w-full flex-col rounded-2xl p-6 text-white transition-colors duration-150 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-firacode text-xs text-slate-400 tabular-nums">
                      {orderLabel} · {edu.type}
                    </span>
                  </div>

                  <header className="mt-4">
                    <h3 className="text-xl leading-snug font-medium tracking-[-0.02em] text-white sm:text-2xl">
                      {edu.institution}
                    </h3>
                    <p className="text-accent_primary mt-1 text-sm font-medium">
                      {edu.program}
                    </p>

                    {/* Mobile period & type */}
                    <p className="font-firacode mt-3 text-xs text-slate-400 tabular-nums md:hidden">
                      {edu.period} · {edu.type}
                    </p>
                  </header>

                  <p className="mt-6 border-t border-white/10 pt-5 text-sm leading-relaxed text-slate-300">
                    {edu.summary}
                  </p>

                  {/* Skills footer */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {edu.skills.map((skill) => (
                      <span
                        key={skill}
                        className="font-firacode rounded-md border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              </GridCard>
            </motion.div>
          </div>
        );
      })}
    </TimelineRail>
  );
}

type ExperienceSectionProps = {
  experience?: CmsLandingPageData["experience"];
};

export default function ExperienceSection({
  experience,
}: ExperienceSectionProps) {
  const [activeTab, setActiveTab] = useState<TimelineTab>("experience");
  const prefersReducedMotion = useReducedMotion();

  const header = experience?.sectionHeader ?? {
    eyebrow: "Background",
    title: "Experience & Education",
    description:
      "Production frontend roles paired with formal informatics studies",
    meta: "2024 — Present",
  };

  const experienceItems: ExperienceItem[] =
    experience?.items && experience.items.length > 0
      ? experience.items.map((item) => ({
          company: item.company,
          role: item.role,
          location: item.location,
          period: `${formatMonthToken(item.startDate)} — ${formatMonthToken(item.endDate)}`,
          employmentType: formatEmploymentType(item.type),
          isCurrent: item.endDate.trim().toLowerCase() === "present",
          highlights: item.jobdesks,
          tags: item.techStack,
        }))
      : DEFAULT_EXPERIENCES;

  const educationItems: EducationItem[] =
    experience?.educations && experience.educations.length > 0
      ? experience.educations
      : DEFAULT_EDUCATIONS;

  const tabItems: {
    value: TimelineTab;
    label: string;
    count: number;
    Icon: typeof Briefcase;
    meta: string;
  }[] = [
    {
      value: "experience",
      label: "Experience",
      count: experienceItems.length,
      Icon: Briefcase,
      meta: experience?.experienceTabMeta || "2024 — Present",
    },
    {
      value: "education",
      label: "Education",
      count: educationItems.length,
      Icon: GraduationCap,
      meta: experience?.educationTabMeta || "2021 — 2025",
    },
  ];

  const currentTabConfig =
    tabItems.find((tab) => tab.value === activeTab) ?? tabItems[0];

  const handleTabChange = (nextValue: string) => {
    if (nextValue === "experience" || nextValue === "education") {
      setActiveTab(nextValue);
    }
  };

  return (
    <section
      id="experience"
      className="relative flex scroll-mt-24 flex-col items-center gap-12 py-24"
    >
      {/* Anchor alias so #education links land cleanly on this unified section */}
      <span
        id="education"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 scroll-mt-24"
      />

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="relative z-10 flex w-full flex-col gap-12"
      >
        <ScrollReveal direction="up" className="w-full">
          <SectionTitle
            as="h2"
            eyebrow={header.eyebrow}
            title={header.title}
            description={header.description}
            meta={currentTabConfig.meta}
            action={
              <LayoutGroup id="career-timeline-tabs">
                <TabsList
                  variant="segmented"
                  aria-label="Filter background timeline"
                  className="w-full md:w-auto"
                >
                  {tabItems.map(({ value, label, count, Icon }) => {
                    const isActive = activeTab === value;

                    return (
                      <TabsTrigger
                        key={value}
                        value={value}
                        variant="segmented"
                        className="flex-1 md:flex-initial"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="career-timeline-active-pill"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.01 }
                                : { duration: 0.22, ease: EASE_OUT }
                            }
                            className="dark:bg-dark pointer-events-none absolute inset-0 rounded-lg bg-white shadow-xs ring-1 ring-slate-900/5 dark:ring-white/10"
                          />
                        )}

                        <Icon
                          size={16}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className={cn(
                            "relative z-10 shrink-0 transition-colors duration-150",
                            isActive
                              ? "text-accent_hover dark:text-accent_primary"
                              : "text-slate-400 dark:text-slate-500",
                          )}
                        />
                        <span className="relative z-10">{label}</span>
                        <span
                          className={cn(
                            "font-firacode relative z-10 text-[11px] tabular-nums transition-colors duration-150",
                            isActive
                              ? "text-accent_hover dark:text-accent_primary"
                              : "text-slate-400 dark:text-slate-500",
                          )}
                        >
                          {String(count).padStart(2, "0")}
                        </span>
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </LayoutGroup>
            }
          />
        </ScrollReveal>

        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "experience" ? (
            <TabsContent key="experience" value="experience" forceMount asChild>
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: prefersReducedMotion ? 0.01 : 0.22,
                    ease: EASE_OUT,
                  },
                }}
                exit={{
                  opacity: 0,
                  y: prefersReducedMotion ? 0 : -6,
                  transition: {
                    duration: prefersReducedMotion ? 0.01 : 0.14,
                    ease: EASE_OUT,
                  },
                }}
              >
                <ExperienceTimeline items={experienceItems} />
              </motion.div>
            </TabsContent>
          ) : (
            <TabsContent key="education" value="education" forceMount asChild>
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: prefersReducedMotion ? 0.01 : 0.22,
                    ease: EASE_OUT,
                  },
                }}
                exit={{
                  opacity: 0,
                  y: prefersReducedMotion ? 0 : -6,
                  transition: {
                    duration: prefersReducedMotion ? 0.01 : 0.14,
                    ease: EASE_OUT,
                  },
                }}
              >
                <EducationTimeline items={educationItems} />
              </motion.div>
            </TabsContent>
          )}
        </AnimatePresence>
      </Tabs>

      <Blob className="top-28 -left-24 h-56 w-56 bg-blue-500/35 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
      <Blob className="bg-accent_primary/35 -right-24 bottom-16 h-56 w-56 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
    </section>
  );
}
