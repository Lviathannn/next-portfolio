import {
  Code2,
  FolderKanban,
  Images,
  LayoutTemplate,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export type CmsRoutePath =
  "/" | "/projects" | "/skills" | "/terminal" | "/gallery";

export type CmsNavItem = {
  label: string;
  to: CmsRoutePath;
  description: string;
  icon: LucideIcon;
};

export const cmsNavItems: CmsNavItem[] = [
  {
    label: "Landing Page",
    to: "/",
    description: "Hero, about section, experience timeline, and contact info",
    icon: LayoutTemplate,
  },
  {
    label: "Projects",
    to: "/projects",
    description: "Featured case studies, technical articles, and project links",
    icon: FolderKanban,
  },
  {
    label: "Skills",
    to: "/skills",
    description: "Languages, libraries, frameworks, and development tools",
    icon: Code2,
  },
  {
    label: "Terminal",
    to: "/terminal",
    description: "Interactive CLI commands, aliases, and output templates",
    icon: Terminal,
  },
  {
    label: "Gallery",
    to: "/gallery",
    description: "Uploaded project thumbnails, portraits, and media assets",
    icon: Images,
  },
];

export function getNavItemByPathname(pathname: string): CmsNavItem {
  const exact = cmsNavItems.find((item) =>
    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to),
  );
  return exact ?? cmsNavItems[0];
}
