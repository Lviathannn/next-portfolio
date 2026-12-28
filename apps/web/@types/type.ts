import type {
  ProjectType,
  SkillCardProps,
  SkillType,
} from "@portfolio/types";
import type { LucideIcon } from "lucide-react";

export type { ProjectType, SkillCardProps, SkillType };

export type LinksType = {
  name: string;
  href: string;
  Icon: LucideIcon;
}[];

export type projectCardProps = {
  title: string;
  image: string;
  github: string;
  visit: string;
  slug?: string;
  domain?: string;
  tags?: string[];
  children?: React.ReactNode;
};
