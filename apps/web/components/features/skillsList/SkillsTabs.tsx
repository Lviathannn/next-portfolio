import type { SkillFilter, SkillItem } from "@portfolio/types";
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

function mapSkills(skills?: Skill[]): SkillItem[] {
  return (skills ?? [])
    .filter((skill) => Boolean(skill?.image?.url))
    .map((skill) => ({
      id: skill.id,
      title: skill.title,
      logo: skill.image.url,
    }));
}

export default async function SkillsTabs({ filter }: Props) {
  const client = getClient();

  const [allRes, languageRes, libraryRes, toolsRes] = await Promise.all([
    client.query<SkillsData>({ query: GET_ALL_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_LANGUAGE_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_LIBRARY_SKILL }).catch(() => null),
    client.query<SkillsData>({ query: GET_TOOLS_SKILL }).catch(() => null),
  ]);

  const skillsByTab: Record<SkillFilter, SkillItem[]> = {
    all: mapSkills(allRes?.data?.skills),
    language: mapSkills(languageRes?.data?.skills),
    library: mapSkills(libraryRes?.data?.skills),
    tools: mapSkills(toolsRes?.data?.skills),
  };

  return <SkillsTabsClient initialFilter={filter} skillsByTab={skillsByTab} />;
}
