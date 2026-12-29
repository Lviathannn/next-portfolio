import { createFileRoute } from "@tanstack/react-router";
import { ProjectDetailWorkspace } from "@/features/projects/components/ProjectDetailWorkspace";

export const Route = createFileRoute("/_authenticated/projects/$slug/")({
  component: ProjectDetailRoute,
});

function ProjectDetailRoute() {
  const { slug } = Route.useParams();
  return <ProjectDetailWorkspace slug={slug} />;
}
