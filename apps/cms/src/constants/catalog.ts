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
