"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import Blob from "@/components/ui/Blob";
import SectionTitle from "@/components/ui/SectionTitle";
import { GridCard } from "@/components/features/gridcard/GridCard";
import { cn } from "@/utils/utils";

type ExperienceItem = {
  role: string;
  company: string;
  period: string;
  location: string;
  isCurrent?: boolean;
  highlights: string[];
  tags: string[];
};

const experiences: ExperienceItem[] = [
  {
    role: "Frontend Engineer",
    company: "PT. Bank Sinarmas, Tbk.",
    period: "April 2026 — Present",
    location: "South Tangerang, Indonesia",
    isCurrent: true,
    highlights: [
      "Developed and maintained robust web applications by collaborating with stakeholders to translate business requirements into technical solutions.",
      "Collaborated closely with Backend Engineers and QA teams to ensure seamless API integration, efficient debugging, and delivery of high-quality, scalable features.",
      "Conducted code reviews to maintain high standards of code quality, performance, and adherence to best practices within the development team.",
    ],
    tags: ["Next.js", "TypeScript", "Micro Frontend", "Code Review"],
  },
  {
    role: "Frontend Engineer",
    company: "Synapsis ID",
    period: "May 2024 — January 2026",
    location: "East Jakarta, Indonesia",
    highlights: [
      "Developed websites aligned with Business Analyst requirements, ensuring functionality and business objectives are met.",
      "Collaborated with Backend Developers and UI/UX Designers to deliver websites that adhere to Product Requirement Documents (PRD) and provide an optimal user experience.",
      "Debugged and resolved issues reported by QA, improving stability and performance.",
    ],
    tags: ["React.js", "Next.js", "TypeScript", "Tailwind CSS"],
  },
];

export default function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement>(null);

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
        {/* Static timeline rail */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-0 left-4 w-[2px] -translate-x-1/2 bg-slate-200 md:left-1/2 dark:bg-white/10"
        />

        {/* Scroll-driven animated progress line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleY }}
          className="from-accent_primary via-accent_secondary absolute top-2 bottom-0 left-4 w-[2px] origin-top -translate-x-1/2 bg-gradient-to-b to-cyan-400 md:left-1/2"
        />

        <div className="flex flex-col gap-12 md:gap-16">
          {experiences.map((exp, index) => {
            const isLeft = index % 2 === 0;

            return (
              <div
                key={exp.company}
                className="relative grid grid-cols-1 md:grid-cols-2 md:items-start"
              >
                {/* Timeline Node */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="absolute top-6 left-4 z-10 flex -translate-x-1/2 items-center justify-center md:left-1/2"
                >
                  <span className="border-accent_primary dark:bg-primary flex h-4 w-4 items-center justify-center rounded-full border-2 bg-slate-100">
                    <span className="bg-accent_primary h-1.5 w-1.5 rounded-full" />
                  </span>
                </motion.div>

                {/* Period & Location meta on the opposite side (Desktop) */}
                <motion.div
                  initial={{ opacity: 0, x: isLeft ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cn(
                    "hidden pt-5 md:flex md:flex-col md:gap-1.5",
                    isLeft
                      ? "md:order-2 md:items-start md:pl-12 md:text-left"
                      : "md:order-1 md:items-end md:pr-12 md:text-right",
                  )}
                >
                  <span className="text-accent_hover dark:text-accent_primary inline-flex items-center gap-2 font-mono text-sm font-medium">
                    <Calendar size={14} />
                    {exp.period}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin size={14} />
                    {exp.location}
                  </span>
                </motion.div>

                {/* Experience Card matching StatSection GridCard */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cn(
                    "pl-12 md:pl-0",
                    isLeft ? "md:order-1 md:pr-12" : "md:order-2 md:pl-12",
                  )}
                >
                  <GridCard className="relative w-full">
                    <article className="z-10 flex w-full flex-col gap-4 px-5 py-7 text-white sm:px-6">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-accent_primary text-2xl font-semibold">
                            {exp.role}
                          </h3>
                          <p className="mt-1 inline-flex items-center gap-1.5 text-base text-slate-300">
                            <Briefcase
                              size={15}
                              className="text-accent_secondary"
                            />
                            {exp.company}
                          </p>
                        </div>

                        {exp.isCurrent && (
                          <span className="bg-accent_primary/15 text-accent_primary rounded-full px-2.5 py-0.5 font-mono text-xs font-medium">
                            Current
                          </span>
                        )}
                      </div>

                      {/* Period & Location meta (Mobile) */}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 md:hidden">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Calendar size={12} />
                          {exp.period}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {exp.location}
                        </span>
                      </div>

                      <ul className="space-y-2 text-sm leading-relaxed text-slate-300">
                        {exp.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="bg-accent_primary mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-1 flex flex-wrap gap-2">
                        {exp.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-200 ring-1 ring-white/10"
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
