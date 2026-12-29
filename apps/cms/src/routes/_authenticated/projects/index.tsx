import { createFileRoute } from "@tanstack/react-router";
import { ProjectsWorkspace } from "@/features/projects/components/ProjectsWorkspace";

export const Route = createFileRoute("/_authenticated/projects/")({
  component: ProjectsWorkspace,
});
