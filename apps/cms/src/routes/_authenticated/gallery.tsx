import { createFileRoute } from "@tanstack/react-router";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

export const Route = createFileRoute("/_authenticated/gallery")({
  component: GallerySection,
});

function GallerySection() {
  return (
    <section className="space-y-6">
      <PageHeader
        icon={Images}
        title="Gallery"
        subtitle="Upload and organize thumbnails, portraits, and reusable media assets."
      />
    </section>
  );
}
