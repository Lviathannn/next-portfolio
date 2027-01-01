import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import CardSkeleton from "@/components/ui/CardSkeleton";
import type { CmsSkill } from "@/services/cms";
import { GridCard } from "./GridCard";

const SkillCard = dynamic(() => import("../../ui/SkillCard"), {
  loading: () => <CardSkeleton />,
});

type Props = {
  skills?: CmsSkill[];
};

export default function SkillGridCard({ skills }: Props) {
  const iconUrls = (skills ?? []).map((skill) => skill.image).filter(Boolean);

  return (
    <GridCard className="relative h-full max-h-full w-full">
      <div className="z-10 flex w-full flex-col gap-5 py-8 text-white">
        <div className="text-accent_primary px-5">
          <h3 className="text-3xl font-semibold">Skill</h3>
          <p className="text-lg text-slate-300">My TechStack</p>
        </div>
        <div
          className="grid max-h-96 w-full grid-cols-3 gap-5 overflow-auto px-5 sm:max-h-125 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
          id="skill"
        >
          {iconUrls.map((imgUrl, index) => (
            <Suspense key={`${imgUrl}-${index}`} fallback={<CardSkeleton />}>
              <SkillCard imgUrl={imgUrl} />
            </Suspense>
          ))}
        </div>
      </div>
    </GridCard>
  );
}
