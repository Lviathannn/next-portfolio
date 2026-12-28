import AboutSection from "@/components/sections/home/AboutSection";
import ContactSection from "@/components/sections/home/ContactSection";
import ExperienceSection from "@/components/sections/home/ExperienceSection";
import FeaturedProjectsSection from "@/components/sections/home/FeaturedProjectsSection";
import MainSection from "@/components/sections/home/MainSection";
import StatSection from "@/components/sections/home/StatSection";

export default function Home() {
  return (
    <main className="px-container py-container max-w-full overflow-x-clip xl:py-36">
      <MainSection />

      <AboutSection />

      <ExperienceSection />

      <StatSection />

      <FeaturedProjectsSection />

      <ContactSection />
    </main>
  );
}
