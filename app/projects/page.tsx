import type { Metadata } from "next";
import ProjectsList from "@/components/features/projectsList/ProjectsList";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { projects } from "@/constants/dummy";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected frontend applications, websites, and technical explorations built by Muhammad Asrul.",
};

export default function ProjectsPage() {
  return (
    <main className="px-container relative min-h-screen overflow-x-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
      <section className="relative z-10 flex w-full flex-col gap-12">
        <ScrollReveal direction="up">
          <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-end dark:border-white/10">
            <div className="max-w-3xl">
              <p className="font-firacode text-[13px] font-medium text-accent_hover dark:text-accent_primary">
                Selected work
              </p>
              <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-slate-900 sm:text-5xl dark:text-white">
                Projects
              </h1>
              <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Web applications, company sites, and interactive experiments.
                Each entry includes a full technical write-up.
              </p>
            </div>

            <p className="font-firacode shrink-0 text-[13px] tabular-nums text-slate-500 dark:text-slate-400">
              {String(projects.length).padStart(2, "0")} projects
            </p>
          </header>
        </ScrollReveal>

        <ProjectsList />
      </section>

      <Blob className="-left-20 top-10 h-60 w-60 bg-accent_primary/40 blur-2xl md:h-72 md:w-72 md:bg-accent_primary/45 md:blur-[95px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
      <Blob className="-right-20 bottom-10 h-60 w-60 bg-blue-500/35 blur-2xl md:h-72 md:w-72 md:bg-accent_secondary/40 md:blur-[95px] lg:-right-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
    </main>
  );
}
