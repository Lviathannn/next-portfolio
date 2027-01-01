import type { ProjectArticle } from "@portfolio/types";

export type CmsSectionHeader = {
  eyebrow: string;
  title: string;
  description: string;
  meta: string;
};

export type CmsHeroMarqueeItem = {
  name: string;
  image: string;
};

export type CmsLandingPageData = {
  hero: {
    title: string;
    subtitle: string;
    description: string;
    stackList: (CmsHeroMarqueeItem | string)[];
    buttons: {
      variant: string;
      text: string;
      icon: string;
      url?: string;
    }[];
  };
  about: {
    sectionHeader: CmsSectionHeader;
    title: string;
    description: string;
    cv: string;
    button: {
      text: string;
      icon: string;
      variant: string;
    };
    socials: {
      icon: string;
      url: string;
      alt: string;
    }[];
    image: string;
  };
  experience: {
    sectionHeader: CmsSectionHeader;
    experienceTabMeta: string;
    educationTabMeta: string;
    items: {
      company: string;
      role: string;
      location: string;
      startDate: string;
      endDate: string;
      type: string;
      jobdesks: string[];
      techStack: string[];
    }[];
    educations: {
      institution: string;
      program: string;
      period: string;
      type: "University" | "Bootcamp" | "Certification";
      summary: string;
      skills: string[];
    }[];
    skillsSet: string[];
    location: {
      label: string;
      region: string;
      latitude: string;
      longitude: string;
    };
  };
  featuredProject: {
    sectionHeader: CmsSectionHeader;
    actionLabel: string;
    actionHref: string;
    projectSlugs: string[];
  };
  contact: {
    location: string;
    title: string;
    description: string;
    information: {
      icon: string;
      title: string;
      value: string;
      url: string;
    }[];
    button1: {
      text: string;
      variant: string;
      icon: string;
      url: string;
    };
    button2: {
      text: string;
      variant: string;
      icon: string;
      email: string;
    };
  };
  footer: {
    title: string;
    subtitle: string;
    navigations: {
      href: string;
      icon: string;
      text: string;
    }[];
    socials: {
      title: string;
      url: string;
      icon: string;
    }[];
    information: string[];
  };
};

export type CmsSkill = {
  id: string;
  slug: string;
  name: string;
  type: "Language" | "Libraries" | "Tools";
  image: string;
};

export type CmsProject = ProjectArticle & {
  id?: string;
};

export type CmsTerminalCommand = {
  id: string;
  command: string;
  aliases: string[];
  description: string;
  enabled: boolean;
  outputType:
    "bound" | "key-value" | "timeline" | "grouped-list" | "links" | "rich-text";
  boundSource:
    | "about"
    | "experience"
    | "education"
    | "skills"
    | "projects"
    | "contact"
    | "cv";
  heading: string;
  subtitle: string;
  keyValueRows: { key: string; value: string; href?: string }[];
  timelineItems: {
    title: string;
    subtitle: string;
    period: string;
    meta?: string;
    bullets: string[];
  }[];
  groups: { label: string; items: string[] }[];
  links: { label: string; href: string; download?: boolean }[];
  richTextHtml: string;
};

export type PublicPortfolioPayload = {
  landingPage: CmsLandingPageData | null;
  featuredProjects: CmsProject[];
  projects: CmsProject[];
  skills: CmsSkill[];
  terminalCommands: CmsTerminalCommand[];
};

const CMS_API_URL = (
  process.env.CMS_API_URL ||
  process.env.NEXT_PUBLIC_CMS_API_URL ||
  "http://localhost:4000"
).replace(/\/+$/, "");

async function fetchCmsJson<T>(path: string): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${CMS_API_URL}${path}`, {
      next: { revalidate: 60 },
      signal: controller.signal,
    });

    if (!response.ok) return null;

    const json = (await response.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getPublicPortfolio(): Promise<PublicPortfolioPayload> {
  const data = await fetchCmsJson<PublicPortfolioPayload>(
    "/api/public/portfolio",
  );

  if (!data) {
    return {
      landingPage: null,
      featuredProjects: [],
      projects: [],
      skills: [],
      terminalCommands: [],
    };
  }

  return {
    landingPage: data.landingPage ?? null,
    featuredProjects: Array.isArray(data.featuredProjects)
      ? data.featuredProjects
      : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    skills: Array.isArray(data.skills) ? data.skills : [],
    terminalCommands: Array.isArray(data.terminalCommands)
      ? data.terminalCommands
      : [],
  };
}

export async function getPublicLandingPage(): Promise<CmsLandingPageData | null> {
  return fetchCmsJson<CmsLandingPageData>("/api/public/landing-page");
}

export async function getPublicProjects(): Promise<CmsProject[]> {
  const data = await fetchCmsJson<CmsProject[]>("/api/public/projects");
  return Array.isArray(data) ? data : [];
}

export async function getPublicProjectBySlug(
  slug: string,
): Promise<CmsProject | null> {
  return fetchCmsJson<CmsProject>(
    `/api/public/projects/${encodeURIComponent(slug)}`,
  );
}

export async function getPublicSkills(): Promise<CmsSkill[]> {
  const data = await fetchCmsJson<CmsSkill[]>("/api/public/skills");
  return Array.isArray(data) ? data : [];
}
