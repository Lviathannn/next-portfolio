import type { Metadata } from "next";
import SkillsTabs, {
  type SkillFilter,
} from "@/components/features/skillsList/SkillsTabs";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";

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
  const { filter } = await searchParams;
  const activeFilter: SkillFilter = VALID_FILTERS.includes(
    filter as SkillFilter,
  )
    ? (filter as SkillFilter)
    : "all";

  return (
    <main className="px-container relative min-h-screen overflow-x-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
      <section className="relative z-10 flex w-full flex-col gap-12">
        <ScrollReveal direction="up">
          <header className="max-w-3xl">
            <p className="font-firacode text-accent_hover dark:text-accent_primary text-[13px] font-medium">
              Tech stack &amp; tooling
            </p>
            <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-slate-900 sm:text-5xl dark:text-white">
              Skills
            </h1>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Languages, frameworks, libraries, and everyday tools I use to
              build fast, maintainable web applications.
            </p>
          </header>
        </ScrollReveal>

        <SkillsTabs filter={activeFilter} />
      </section>

      <Blob className="bg-accent_primary/40 md:bg-accent_primary/45 top-10 -left-20 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
      <Blob className="bg-accent_secondary/35 md:bg-accent_secondary/40 -right-20 bottom-10 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[95px] lg:-right-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
    </main>
  );
}
