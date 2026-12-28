export type SkillFilter = "all" | "language" | "library" | "tools";

export type SkillCategory = "language" | "library" | "tools";

export type SkillItem = {
  id: string;
  title: string;
  logo: string;
};

export type SkillCardProps = {
  title: string;
  logo: string;
};

export type SkillType = {
  title: string;
  logo: string;
}[];
