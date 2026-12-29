import { createFileRoute } from "@tanstack/react-router";
import { SkillsWorkspace } from "@/features/skills/components/SkillsWorkspace";

export const Route = createFileRoute("/_authenticated/skills")({
  component: SkillsWorkspace,
});
