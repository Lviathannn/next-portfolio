export type ProjectCategory =
  "Web App" | "Landing Page" | "Mobile App" | "Other";

export type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string | null;
  images: string[];
  url: string | null;
  techStack: string[];
  repoUrl: string | null;
  category: ProjectCategory;
  year: string;
  role: string;
  readTime: string;
  contentHtml: string;
  updatedAt: string;
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  "Web App",
  "Landing Page",
  "Mobile App",
  "Other",
];
