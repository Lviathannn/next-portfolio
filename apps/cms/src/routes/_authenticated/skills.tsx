import { createFileRoute } from "@tanstack/react-router";
import { Code2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const Route = createFileRoute("/_authenticated/skills")({
  component: SkillsSection,
});

function SkillsSection() {
  return (
    <section className="space-y-6">
      <PageHeader
        icon={Code2}
        title="Skills"
        subtitle="Manage languages, libraries, frameworks, and tools across skill categories."
      />
    </section>
  );
}
