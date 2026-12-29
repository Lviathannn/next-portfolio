import { createFileRoute } from "@tanstack/react-router";
import { TerminalCommandFormPage } from "@/features/terminal/components/TerminalCommandFormPage";

export const Route = createFileRoute("/_authenticated/terminal/$id/edit")({
  component: EditTerminalCommandRoute,
});

function EditTerminalCommandRoute() {
  const { id } = Route.useParams();
  return <TerminalCommandFormPage mode="edit" id={id} />;
}
