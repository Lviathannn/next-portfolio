"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { normalizeImageSrc } from "@/components/ui/ServeImage";
import {
  featuredProjects as defaultFeaturedProjects,
  type FeaturedProject,
} from "@/constants/featuredProjects";
import type { CmsLandingPageData, CmsProject } from "@/services/cms";

type StackedProjectCardProps = {
  project: FeaturedProject | CmsProject;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

const STACK_BASE_TOP_REM = 5;
const STACK_STEP_REM = 1.25;

function StackedProjectCard({
  project,
  index,
  total,
  progress,
}: StackedProjectCardProps) {
  const targetScale = 1 - (total - 1 - index) * 0.04;
  const rangeStart = index / total;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const topRem = STACK_BASE_TOP_REM + index * STACK_STEP_REM;
  const bottomSpacerRem = (total - 1 - index) * STACK_STEP_REM;

  return (
    <div
      className="sticky w-full"
      style={{
        top: `${topRem}rem`,
        paddingBottom: `${bottomSpacerRem}rem`,
        zIndex: index + 1,
      }}
    >
      <motion.div
        style={index < total - 1 ? { scale } : undefined}
        className="relative origin-top transform-gpu will-change-transform"
      >
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`Read case study for ${project.title}`}
          className="group bg-primary hover:border-accent_primary/40 focus-visible:ring-accent_primary block overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)] transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
        >
          <div className="flex items-center justify-between gap-3 bg-[#12141b] px-4 pt-3 pb-1">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex shrink-0 items-center gap-1.5 pb-2.5">
                <span className="h-3 w-3 rounded-full bg-red-500" />
                <span className="h-3 w-3 rounded-full bg-yellow-500" />
                <span className="h-3 w-3 rounded-full bg-green-500" />
              </div>
            </div>
            <span className="font-firacode group-hover:text-accent_primary pb-2.5 text-xs text-slate-400 transition-colors">
              {project.title}
            </span>
          </div>

          <div className="bg-dark relative aspect-video w-full overflow-hidden">
            {normalizeImageSrc(project.image) && (
              <Image
                src={normalizeImageSrc(project.image)!}
                alt={project.title}
                fill
                sizes="(max-width: 1024px) 100vw, 80vw"
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
              />
            )}

            <div className="from-primary/95 via-primary/85 to-primary/35 absolute inset-0 flex flex-col justify-end bg-gradient-to-t p-5 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-8">
              <div className="flex translate-y-3 flex-col gap-4 transition-transform duration-200 group-hover:translate-y-0 group-focus-visible:translate-y-0">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div className="max-w-2xl space-y-1.5">
                    <span className="font-firacode text-accent_primary text-xs font-medium">
                      Featured Project {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-xl font-bold text-white sm:text-3xl">
                      {project.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-200 sm:line-clamp-none sm:text-sm">
                      {project.description}
                    </p>
                  </div>

                  <span className="text-accent_primary inline-flex shrink-0 items-center gap-1.5 text-sm font-medium">
                    Read article
                    <ArrowUpRight size={16} />
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-firacode rounded-md bg-white/10 px-2 py-1 text-[11px] text-slate-100 ring-1 ring-white/15"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}

type FeaturedProjectsSectionProps = {
  section?: CmsLandingPageData["featuredProject"];
  projects?: CmsProject[];
};

export default function FeaturedProjectsSection({
  section,
  projects,
}: FeaturedProjectsSectionProps) {
  const stackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  const header = section?.sectionHeader ?? {
    eyebrow: "Selected work",
    title: "Featured Projects",
    description: "Here are some of my best projects",
    meta: "",
  };
  const actionLabel = section?.actionLabel || "All projects";
  const actionHref = section?.actionHref || "/projects";
  const items =
    projects && projects.length > 0 ? projects : defaultFeaturedProjects;

  return (
    <section
      id="featured-projects"
      className="relative flex scroll-mt-24 flex-col items-center gap-16 py-24"
    >
      <ScrollReveal direction="up" className="w-full">
        <SectionTitle
          as="h2"
          eyebrow={header.eyebrow}
          title={header.title}
          description={header.description}
          meta={header.meta || undefined}
          action={
            <Link
              href={actionHref}
              className="hover:text-accent_hover dark:hover:text-accent_primary inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors dark:text-slate-200"
            >
              <span>{actionLabel}</span>
              <ArrowUpRight size={16} strokeWidth={1.5} />
            </Link>
          }
        />
      </ScrollReveal>

      <div
        ref={stackRef}
        className="relative z-10 flex w-full flex-col gap-10 pb-24 md:gap-12 md:pb-32"
      >
        {items.map((project, index) => (
          <StackedProjectCard
            key={project.slug}
            project={project}
            index={index}
            total={items.length}
            progress={scrollYProgress}
          />
        ))}
      </div>

      <Blob className="bg-accent_primary/35 top-32 -left-24 h-56 w-56 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
      <Blob className="-right-24 bottom-24 h-56 w-56 bg-cyan-500/30 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-40 lg:h-80 lg:w-80 lg:blur-[110px]" />
    </section>
  );
}
