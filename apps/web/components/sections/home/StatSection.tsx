import GithubStat from "@/components/features/gridcard/GithubStat";
import LeetcodeStat from "@/components/features/gridcard/LeetcodeStat";
import LocationMapCard from "@/components/features/gridcard/LocationMapCard";
import SkillGridCard from "@/components/features/gridcard/SkillGridCard";
import WakatimeStat from "@/components/features/gridcard/WakatimeStat";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { CmsLandingPageData, CmsSkill } from "@/services/cms";

type Props = {
  skills?: CmsSkill[];
  location?: CmsLandingPageData["experience"]["location"];
};

export default function StatSection({ skills, location }: Props) {
  return (
    <section className="flex flex-col items-center gap-5">
      <div className="sm:grid-cols-bento-sm md:grid-cols-bento-md lg:grid-cols-bento-lg mx-auto grid w-full auto-cols-auto auto-rows-auto grid-cols-1 gap-5">
        <ScrollReveal
          direction="up"
          delay={0}
          className="relative max-h-full sm:col-start-1 sm:col-end-4 sm:row-start-1 sm:row-end-3"
        >
          <SkillGridCard skills={skills} />
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          delay={0.08}
          className="relative sm:col-start-4 sm:col-end-6 sm:row-start-1 sm:row-end-2"
        >
          <GithubStat />
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          delay={0.14}
          className="relative sm:col-start-4 sm:col-end-6 sm:row-start-2 sm:row-end-3"
        >
          <WakatimeStat />
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          delay={0.1}
          className="relative w-full sm:col-start-1 sm:col-end-4"
        >
          <LeetcodeStat />
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          delay={0.18}
          className="relative h-[300px] sm:col-start-4 sm:col-end-6 sm:h-full sm:min-h-[300px]"
        >
          <LocationMapCard location={location} />
        </ScrollReveal>
      </div>
    </section>
  );
}
