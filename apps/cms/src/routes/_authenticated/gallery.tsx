import { createFileRoute } from "@tanstack/react-router";
import { GalleryWorkspace } from "@/features/gallery/components/GalleryWorkspace";

export const Route = createFileRoute("/_authenticated/gallery")({
  component: GallerySection,
});

function GallerySection() {
  return <GalleryWorkspace />;
}
