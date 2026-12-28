import dynamic from "next/dynamic";
import ProjectSkeleton from "./ProjectSkeleton";
import { projects } from "@/constants/dummy";
import { projectArticles } from "@/constants/featuredProjects";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { ProjectType } from "@/@types/type";

const DynamicProjectCard = dynamic(() => import("./ProjectCard"), {
  loading: () => <ProjectSkeleton />,
});

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function ProjectsList() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects?.map((project: ProjectType, idx: number) => {
        const matchedArticle = projectArticles.find(
          (item) => item.gitHub === project.gitHub,
        );

        return (
          <ScrollReveal
            key={project.title}
            direction="up"
            delay={(idx % 3) * 0.06}
            className="h-full"
          >
            <DynamicProjectCard
              title={matchedArticle?.title ?? project.title}
              image={project.image}
              tags={project.tags}
              github={project.gitHub}
              visit={matchedArticle?.demo ?? project.demo}
              slug={matchedArticle?.slug}
              domain={matchedArticle?.domain ?? getHostname(project.demo)}
            >
              {project.tags.slice(0, 3).map((tag: string) => (
                <span
                  key={tag}
                  className="font-firacode rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[13px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
              {project.tags.length > 3 && (
                <span className="font-firacode rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[13px] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                  +{project.tags.length - 3}
                </span>
              )}
            </DynamicProjectCard>
          </ScrollReveal>
        );
      })}
    </div>
  );
}
