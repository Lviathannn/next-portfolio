import { createFileRoute } from "@tanstack/react-router";
import { LayoutTemplate } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const Route = createFileRoute("/_authenticated/")({
  component: LandingPageSection,
});

function LandingPageSection() {
  return (
    <section className="space-y-6">
      <PageHeader
        icon={LayoutTemplate}
        title="Landing Page"
        subtitle="Manage hero copy, about profile, experience timeline, and contact details displayed on your homepage."
      />
    </section>
  );
}
