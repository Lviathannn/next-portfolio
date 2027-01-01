import type { SkillFilter, SkillItem } from "@portfolio/types";
import { getPublicSkills } from "@/services/cms";
import { getClient } from "@/services/graphql/ApolloClient";
import {
  GET_ALL_SKILL,
  GET_LANGUAGE_SKILL,
  GET_LIBRARY_SKILL,
  GET_TOOLS_SKILL,
} from "@/services/graphql/hygraph-gql";
import SkillsTabsClient from "./SkillsTabsClient";

export type { SkillFilter };

type Props = {
  filter: SkillFilter;
};

function mapHygraphSkills(skills?: Skill[]): SkillItem[] {
  return (skills ?? [])
    .filter((skill) => Boolean(skill?.image?.url))
    .map((skill) => ({
      id: skill.id,
      title: skill.title,
      logo: skill.image.url,
    }));
}

export default async function SkillsTabs({ filter }: Props) {
  const cmsSkills = await getPublicSkills();

  if (cmsSkills.length > 0) {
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

    return (
      <SkillsTabsClient initialFilter={filter} skillsByTab={skillsByTab} />
    );
  }

  // Fallback to legacy Hygraph source when CMS API is not reachable
  const client = getClient();

  const [allRes, languageRes, libraryRes, toolsRes] = await Promise.all([
    client.query<SkillsData>({ query: GET_ALL_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_LANGUAGE_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_LIBRARY_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_TOOLS_SKILL }).catch(() => null),
  ]);

  const skillsByTab: Record<SkillFilter, SkillItem[]> = {
    all: mapHygraphSkills(allRes?.data?.skills),
    language: mapHygraphSkills(languageRes?.data?.skills),
    library: mapHygraphSkills(libraryRes?.data?.skills),
    tools: mapHygraphSkills(toolsRes?.data?.skills),
  };

  return <SkillsTabsClient initialFilter={filter} skillsByTab={skillsByTab} />;
}
