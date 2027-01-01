export type SkillType = "Language" | "Libraries" | "Tools";

export type SkillRecord = {
  id: string;
  slug?: string;
  name: string;
  type: SkillType;
  image: string;
  updatedAt: string;
};

export const SKILL_TYPES: SkillType[] = ["Language", "Libraries", "Tools"];

export const SKILL_TYPE_OPTIONS: { value: SkillType; label: string }[] =
  SKILL_TYPES.map((type) => ({
    value: type,
    label: type,
  }));
