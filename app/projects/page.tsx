import ProjectsList from "@/components/features/projectsList/ProjectsList";
import Blob from "@/components/ui/Blob";
import SectionTitle from "@/components/ui/SectionTitle";

type Props = {};

export default function page({}: Props) {
  return (
    <main className="px-container py-container min-h-screen">
      <section className="flex flex-col items-center gap-16">
        <SectionTitle
          className="text-[2.1875rem] font-semibold text-slate-600 dark:text-white md:text-[2.8125rem] md:font-bold"
          title="My Projects"
          tagStyle="text-accent_primary font-bold"
        />
        <ProjectsList />
        <Blob className="bg-accent_primary fixed -left-20 -top-10 h-64 w-64 blur-[90px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[120px]" />
        <Blob className="bg-accent_secondary fixed -right-20 bottom-0 h-64 w-64 blur-[90px]   lg:-right-60 lg:h-96 lg:w-96 lg:blur-[120px]" />
      </section>
    </main>
  );
}
