import { createFileRoute } from "@tanstack/react-router";
import { LandingPageWorkspace } from "@/features/landing-page/components/LandingPageWorkspace";

export const Route = createFileRoute("/_authenticated/")({
  component: LandingPageRoute,
});

function LandingPageRoute() {
  return <LandingPageWorkspace />;
}
