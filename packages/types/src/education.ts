export type EducationItem = {
  institution: string;
  program: string;
  period: string;
  type: "University" | "Bootcamp" | "Certification";
  summary: string;
  skills: string[];
};
