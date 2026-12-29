import { createFileRoute } from "@tanstack/react-router";
import { ProjectFormPage } from "@/features/projects/components/ProjectFormPage";

export const Route = createFileRoute("/_authenticated/projects/$slug/edit")({
  component: EditProjectRoute,
});

function EditProjectRoute() {
  const { slug } = Route.useParams();
  return <ProjectFormPage mode="edit" slug={slug} />;
}
