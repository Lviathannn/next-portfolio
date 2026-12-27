import GithubStat from "@/components/features/gridcard/GithubStat";
import LeetcodeStat from "@/components/features/gridcard/LeetcodeStat";
import LocationMapCard from "@/components/features/gridcard/LocationMapCard";
import SkillGridCard from "@/components/features/gridcard/SkillGridCard";
import WakatimeStat from "@/components/features/gridcard/WakatimeStat";

type Props = {};

export default function StatSection({}: Props) {
  return (
    <section className="flex flex-col items-center gap-5">
      <div className="mx-auto grid w-full auto-cols-auto auto-rows-auto grid-cols-1 gap-5 sm:grid-cols-bento-sm md:grid-cols-bento-md lg:grid-cols-bento-lg">
        <SkillGridCard />
        <GithubStat />
        <WakatimeStat />
        <LeetcodeStat />
        <LocationMapCard />
      </div>
    </section>
  );
}
