export type SelectOption = {
  value: string;
  label: string;
  meta?: string;
};

export type ExperienceEmploymentType = "Fulltime" | "Intern" | "Part Time";

export const EXPERIENCE_TYPE_OPTIONS: SelectOption[] = [
  { value: "Fulltime", label: "Fulltime" },
  { value: "Intern", label: "Intern" },
  { value: "Part Time", label: "Part Time" },
];

export type EducationProgramType = "University" | "Bootcamp" | "Certification";

export const EDUCATION_TYPE_OPTIONS: SelectOption[] = [
  { value: "University", label: "University" },
  { value: "Bootcamp", label: "Bootcamp" },
  { value: "Certification", label: "Certification" },
];

/**
 * Shared Skills options (later hydrated from Skills API / Skills page).
 */
export const SKILL_CATALOG_OPTIONS: SelectOption[] = [
  { value: "html5", label: "HTML 5", meta: "Language" },
  { value: "css3", label: "CSS 3", meta: "Language" },
  { value: "sass", label: "SASS", meta: "Language" },
  { value: "javascript", label: "JavaScript", meta: "Language" },
  { value: "typescript", label: "TypeScript", meta: "Language" },
  { value: "react", label: "React JS", meta: "Library" },
  { value: "nextjs", label: "Next JS", meta: "Library" },
  { value: "tailwindcss", label: "Tailwind CSS", meta: "Library" },
  { value: "framer-motion", label: "Framer Motion", meta: "Library" },
  { value: "redux-toolkit", label: "Redux Toolkit", meta: "Library" },
  { value: "tanstack-query", label: "TanStack Query", meta: "Library" },
  { value: "vscode", label: "VS Code", meta: "Tools" },
  { value: "figma", label: "Figma", meta: "Tools" },
  { value: "git", label: "Git", meta: "Tools" },
  { value: "github", label: "GitHub", meta: "Tools" },
  { value: "pnpm", label: "PNPM", meta: "Tools" },
  { value: "turborepo", label: "Turborepo", meta: "Tools" },
  { value: "postgresql", label: "PostgreSQL", meta: "Tools" },
];

/**
 * Shared Projects options (later hydrated from Projects API / Projects page).
 */
export const PROJECT_CATALOG_OPTIONS: SelectOption[] = [
  { value: "my-portfolio", label: "My Portfolio", meta: "Web application" },
  {
    value: "sabreena-construction",
    label: "Sabreena Construction",
    meta: "Company website",
  },
  { value: "my-quran", label: "My Qur'an", meta: "Reading web app" },
  {
    value: "hash-table-implementation",
    label: "Hash Table Implementation",
    meta: "Educational tool",
  },
  {
    value: "old-portfolio",
    label: "Old Portfolio",
    meta: "Personal website",
  },
  {
    value: "pmii-website",
    label: "PMII Website",
    meta: "Organization portal",
  },
  {
    value: "azizah-mukarromah-website",
    label: "Azizah Mukarromah Website",
    meta: "Campaign website",
  },
  { value: "pokedex", label: "Pokedex", meta: "Web application" },
];

export const TECH_STACK_SUGGESTIONS: string[] = [
  "HTML",
  "JavaScript",
  "Next.js",
  "React.js",
  "TypeScript",
  "Tailwind CSS",
  "Micro Frontend",
  "Code Review",
  "GraphQL",
  "Apollo Client",
  "TanStack Query",
  "Hono.js",
  "Drizzle ORM",
  "PostgreSQL",
  "Turborepo",
  "Vite",
  "Shadcn UI",
  "Motion",
  "PHP",
  "C++",
  "Python",
];
