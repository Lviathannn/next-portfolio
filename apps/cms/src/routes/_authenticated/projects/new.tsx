import { createFileRoute } from "@tanstack/react-router";
import { ProjectFormPage } from "@/features/projects/components/ProjectFormPage";

export const Route = createFileRoute("/_authenticated/projects/new")({
  component: CreateProjectRoute,
});

function CreateProjectRoute() {
  return <ProjectFormPage mode="create" />;
}
