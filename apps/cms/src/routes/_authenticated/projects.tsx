import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const Route = createFileRoute("/_authenticated/projects")({
  component: ProjectsSection,
});

function ProjectsSection() {
  return (
    <section className="space-y-6">
      <PageHeader
        icon={FolderKanban}
        title="Projects"
        subtitle="Create and edit featured projects, live URLs, tags, and WYSIWYG technical articles."
      />
    </section>
  );
}
