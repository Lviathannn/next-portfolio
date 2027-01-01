import dynamic from "next/dynamic";
import ProjectSkeleton from "./ProjectSkeleton";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { CmsProject } from "@/services/cms";

const DynamicProjectCard = dynamic(() => import("./ProjectCard"), {
  loading: () => <ProjectSkeleton />,
});

function getHostname(url: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

type ProjectsListProps = {
  projects?: CmsProject[];
};

export default function ProjectsList({ projects }: ProjectsListProps) {
  const items = projects ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-white/10">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          No projects published yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((project, idx) => (
        <ScrollReveal
          key={project.slug}
          direction="up"
          delay={(idx % 3) * 0.06}
          className="h-full"
        >
          <DynamicProjectCard
            title={project.title}
            image={project.image}
            tags={project.tags}
            github={project.gitHub}
            visit={project.demo}
            slug={project.slug}
            domain={project.domain || getHostname(project.demo)}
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
      ))}
    </div>
  );
}
