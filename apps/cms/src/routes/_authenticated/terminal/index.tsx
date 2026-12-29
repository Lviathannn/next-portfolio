import { createFileRoute } from "@tanstack/react-router";
import { TerminalWorkspace } from "@/features/terminal/components/TerminalWorkspace";

export const Route = createFileRoute("/_authenticated/terminal/")({
  component: TerminalWorkspace,
});
