import type { Metadata } from "next";
import ProjectsList from "@/components/features/projectsList/ProjectsList";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { getPublicProjects } from "@/services/cms";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected frontend applications, websites, and technical explorations built by Muhammad Asrul.",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <main className="px-container relative min-h-screen overflow-x-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
      <section className="relative z-10 flex w-full flex-col gap-12">
        <ScrollReveal direction="up">
          <SectionTitle
            as="h1"
            eyebrow="Selected work"
            meta={`${String(projects.length).padStart(2, "0")} projects`}
            title="Projects"
            description="Web applications, company sites, and interactive experiments. Each entry includes a full technical write-up."
          />
        </ScrollReveal>

        <ProjectsList projects={projects} />
      </section>

      <Blob className="bg-accent_primary/40 md:bg-accent_primary/45 top-10 -left-20 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
      <Blob className="md:bg-accent_secondary/40 -right-20 bottom-10 h-60 w-60 bg-blue-500/35 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
    </main>
  );
}
