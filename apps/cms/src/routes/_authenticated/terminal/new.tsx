import { createFileRoute } from "@tanstack/react-router";
import { TerminalCommandFormPage } from "@/features/terminal/components/TerminalCommandFormPage";

export const Route = createFileRoute("/_authenticated/terminal/new")({
  component: CreateTerminalCommandRoute,
});

function CreateTerminalCommandRoute() {
  return <TerminalCommandFormPage mode="create" />;
}
