import AboutSection from "@/components/sections/home/AboutSection";
import ContactSection from "@/components/sections/home/ContactSection";
import ExperienceSection from "@/components/sections/home/ExperienceSection";
import FeaturedProjectsSection from "@/components/sections/home/FeaturedProjectsSection";
import MainSection from "@/components/sections/home/MainSection";
import StatSection from "@/components/sections/home/StatSection";
import { getPublicPortfolio, type CmsSkill } from "@/services/cms";

export const revalidate = 60;

function resolveSkillsByKeys(
  allSkills: CmsSkill[],
  keys?: string[],
): CmsSkill[] {
  if (!keys || keys.length === 0 || allSkills.length === 0) return allSkills;

  const byKey = new Map<string, CmsSkill>();
  for (const skill of allSkills) {
    byKey.set(skill.slug.toLowerCase(), skill);
    byKey.set(skill.id.toLowerCase(), skill);
    byKey.set(skill.name.toLowerCase(), skill);
  }

  const resolved = keys
    .map((key) => byKey.get(key.toLowerCase()))
    .filter((item): item is CmsSkill => Boolean(item));

  return resolved.length > 0 ? resolved : allSkills;
}

export default async function Home() {
  const portfolio = await getPublicPortfolio();
  const { landingPage, featuredProjects, skills, terminalCommands } = portfolio;

  const heroStackSkills =
    landingPage?.hero?.stackList && landingPage.hero.stackList.length > 0
      ? resolveSkillsByKeys(skills, landingPage.hero.stackList)
      : undefined;

  const statSkills = resolveSkillsByKeys(
    skills,
    landingPage?.experience?.skillsSet,
  );

  return (
    <main className="px-container py-container max-w-full overflow-x-clip xl:py-36">
      <MainSection
        hero={landingPage?.hero}
        stackSkills={heroStackSkills}
        terminalCommands={terminalCommands}
        portfolio={portfolio}
      />

      <AboutSection about={landingPage?.about} />

      <ExperienceSection experience={landingPage?.experience} />

      <StatSection
        skills={statSkills}
        location={landingPage?.experience?.location}
      />

      <FeaturedProjectsSection
        section={landingPage?.featuredProject}
        projects={featuredProjects}
      />

      <ContactSection contact={landingPage?.contact} />
    </main>
  );
}
