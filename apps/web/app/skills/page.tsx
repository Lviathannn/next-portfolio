import type { Metadata } from "next";
import SkillsTabs, {
  type SkillFilter,
} from "@/components/features/skillsList/SkillsTabs";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { getPublicSkills } from "@/services/cms";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Languages, frameworks, styling systems, architecture patterns, and build tools used by Muhammad Asrul.",
};

const VALID_FILTERS: SkillFilter[] = ["all", "language", "library", "tools"];

type Props = {
  searchParams: Promise<{
    filter?: string;
  }>;
};

export default async function SkillsPage({ searchParams }: Props) {
  const [{ filter }, skills] = await Promise.all([
    searchParams,
    getPublicSkills(),
  ]);
  const activeFilter: SkillFilter = VALID_FILTERS.includes(
    filter as SkillFilter,
  )
    ? (filter as SkillFilter)
    : "all";

  return (
    <main className="px-container relative min-h-screen overflow-x-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
      <section className="relative z-10 flex w-full flex-col gap-12">
        <ScrollReveal direction="up">
          <SectionTitle
            as="h1"
            eyebrow="Tech stack & tooling"
            meta={`${String(skills.length).padStart(2, "0")} skills`}
            title="Skills"
            description="Languages, frameworks, libraries, and everyday tools I use to build fast, maintainable web applications."
          />
        </ScrollReveal>

        <SkillsTabs filter={activeFilter} skills={skills} />
      </section>

      <Blob className="bg-accent_primary/40 md:bg-accent_primary/45 top-10 -left-20 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
      <Blob className="bg-accent_secondary/35 md:bg-accent_secondary/40 -right-20 bottom-10 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
    </main>
  );
}
