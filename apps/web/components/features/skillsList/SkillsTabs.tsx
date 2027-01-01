import type { SkillFilter, SkillItem } from "@portfolio/types";
import { getPublicSkills, type CmsSkill } from "@/services/cms";
import SkillsTabsClient from "./SkillsTabsClient";

export type { SkillFilter };

type Props = {
  filter: SkillFilter;
  skills?: CmsSkill[];
};

export default async function SkillsTabs({ filter, skills }: Props) {
  const cmsSkills = skills ?? (await getPublicSkills());

  const toItem = (skill: (typeof cmsSkills)[number]): SkillItem => ({
    id: skill.id,
    title: skill.name,
    logo: skill.image,
  });

  const skillsByTab: Record<SkillFilter, SkillItem[]> = {
    all: cmsSkills.map(toItem),
    language: cmsSkills.filter((s) => s.type === "Language").map(toItem),
    library: cmsSkills.filter((s) => s.type === "Libraries").map(toItem),
    tools: cmsSkills.filter((s) => s.type === "Tools").map(toItem),
  };

  return <SkillsTabsClient initialFilter={filter} skillsByTab={skillsByTab} />;
}
