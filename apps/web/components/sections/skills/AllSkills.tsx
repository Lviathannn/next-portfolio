import SkillSkeleton from "@/components/features/skillsList/SkillSkeleton";
import { getClient } from "@/services/graphql/ApolloClient";
import { GET_ALL_SKILL } from "@/services/graphql/hygraph-gql";
import dynamic from "next/dynamic";

const SkillsCard = dynamic(
  () => import("@/components/features/skillsList/SkillsCard"),
  {
    loading: () => <SkillSkeleton />,
  },
);

export default async function AllSkills() {
  const { data } = await getClient().query<SkillsData>({
    query: GET_ALL_SKILL,
  });

  return (
    <>
      {data?.skills.map((skill) => (
        <SkillsCard
          key={skill.id}
          title={skill.title}
          logo={skill?.image?.url}
        />
      ))}
    </>
  );
}
