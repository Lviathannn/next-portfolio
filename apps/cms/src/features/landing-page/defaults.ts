import type { LandingPageFormValues } from "./schemas";

export const defaultLandingPageValues: LandingPageFormValues = {
  hero: {
    title: "Hello, I'm Asrul",
    subtitle: "Frontend Engineer",
    description:
      "Frontend Engineer specializing in Next.js and TypeScript, focused on building fast, maintainable web applications with refined user experiences.",
    stackList: [
      "nextjs",
      "tailwindcss",
      "postgresql",
      "turborepo",
      "tanstack-query",
    ],
    buttons: [
      {
        variant: "default",
        text: "About Me",
        icon: "code",
        url: "#about",
      },
      {
        variant: "outline",
        text: "Contact Me",
        icon: "mail",
        url: "mailto:work.asrul@gmail.com",
      },
    ],
  },
  about: {
    sectionHeader: {
      eyebrow: "Profile",
      title: "About Me",
      description: "Background, engineering focus, and downloadable resume",
      meta: "Frontend Engineer",
    },
    title: "Muhammad Asrul Rifa Anwar",
    description:
      "I am a Frontend Engineer specializing in Next.js and TypeScript, with a strong foundation in JavaScript and modern web architecture. Skilled in designing and developing websites tailored to client requirements, focused on performance, scalability, and user experience.",
    cv: "/myCV.pdf",
    button: {
      text: "Download CV",
      icon: "download",
      variant: "default",
    },
    socials: [
      {
        icon: "code-2",
        url: "https://github.com/Lviathannn",
        alt: "GitHub profile",
      },
      {
        icon: "briefcase",
        url: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
        alt: "LinkedIn profile",
      },
      {
        icon: "globe",
        url: "https://www.instagram.com/lviathann/",
        alt: "Instagram profile",
      },
    ],
    image: "/me.jpeg",
  },
  experience: {
    sectionHeader: {
      eyebrow: "Background",
      title: "Experience & Education",
      description:
        "Production frontend roles paired with formal informatics studies",
      meta: "2024 — Present",
    },
    experienceTabMeta: "2024 — Present",
    educationTabMeta: "2021 — 2025",
    items: [
      {
        company: "PT. Bank Sinarmas, Tbk.",
        role: "Frontend Engineer",
        location: "South Tangerang, Indonesia",
        startDate: "2026-04",
        endDate: "Present",
        type: "Fulltime",
        jobdesks: [
          "Build and maintain production web applications, translating business requirements into reliable frontend architecture.",
          "Partner with Backend Engineers and QA teams on API integration, debugging, and shipping scalable features.",
          "Review pull requests to uphold code quality, runtime performance, and shared engineering standards.",
        ],
        techStack: ["Next.js", "TypeScript", "Micro Frontend", "Code Review"],
      },
      {
        company: "Synapsis ID",
        role: "Frontend Engineer",
        location: "East Jakarta, Indonesia",
        startDate: "2024-05",
        endDate: "2026-01",
        type: "Fulltime",
        jobdesks: [
          "Built web applications aligned with Business Analyst specifications and core product objectives.",
          "Collaborated with Backend Developers and UI/UX Designers to ship interfaces faithful to PRDs.",
          "Investigated and resolved QA-reported issues, improving application stability and responsiveness.",
        ],
        techStack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS"],
      },
    ],
    educations: [
      {
        institution: "Alterra Academy",
        program: "Frontend Engineering With React",
        period: "2024",
        type: "Bootcamp",
        summary:
          "Intensive frontend engineering bootcamp focused on component architecture, modern React patterns, Next.js, and production TypeScript workflows.",
        skills: ["HTML", "JavaScript", "React.js", "Next.js", "TypeScript"],
      },
      {
        institution: "STMIK Mardira Indonesia",
        program: "Teknik Informatika",
        period: "2021 — 2025",
        type: "University",
        summary:
          "Undergraduate informatics studies covering algorithms, data structures, software engineering principles, and full-stack web fundamentals.",
        skills: ["HTML", "JavaScript", "PHP", "C++", "Python"],
      },
    ],
    skillsSet: [
      "typescript",
      "react",
      "nextjs",
      "tailwindcss",
      "tanstack-query",
      "turborepo",
    ],
    location: {
      label: "Banjaranyar, Ciamis",
      region: "Jawa Barat, Indonesia",
      latitude: "-7.509568",
      longitude: "108.582619",
    },
  },
  featuredProject: {
    sectionHeader: {
      eyebrow: "Selected work",
      title: "Featured Projects",
      description: "Highlighted web applications and technical case studies",
      meta: "",
    },
    actionLabel: "All projects",
    actionHref: "/projects",
    projectSlugs: [
      "my-portfolio",
      "sabreena-construction",
      "my-quran",
      "hash-table-implementation",
    ],
  },
  contact: {
    location: "West Java, Indonesia",
    title: "Get in touch with Asrul",
    description:
      "For Next.js and TypeScript work, frontend engineering roles, or product collaborations, email is the fastest way to reach me.",
    information: [
      {
        icon: "mail",
        title: "Email",
        value: "work.asrul@gmail.com",
        url: "mailto:work.asrul@gmail.com",
      },
      {
        icon: "message-circle",
        title: "WhatsApp",
        value: "+62 819-5280-1343",
        url: "https://wa.me/6281952801343",
      },
      {
        icon: "code-2",
        title: "GitHub",
        value: "Open profile",
        url: "https://github.com/Lviathannn",
      },
      {
        icon: "briefcase",
        title: "LinkedIn",
        value: "Open profile",
        url: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
      },
    ],
    button1: {
      text: "Send an email",
      variant: "default",
      icon: "arrow-up-right",
      url: "mailto:work.asrul@gmail.com",
    },
    button2: {
      text: "Copy email",
      variant: "outline",
      icon: "copy",
      email: "work.asrul@gmail.com",
    },
  },
  footer: {
    title: "Muhammad Asrul Rifa Anwar",
    subtitle: "Frontend Engineer",
    navigations: [
      { href: "/", icon: "home", text: "Home" },
      { href: "/skills", icon: "code-2", text: "Skills" },
      { href: "/projects", icon: "terminal", text: "Projects" },
    ],
    socials: [
      {
        title: "GitHub",
        url: "https://github.com/Lviathannn",
        icon: "code-2",
      },
      {
        title: "LinkedIn",
        url: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
        icon: "briefcase",
      },
      {
        title: "Instagram",
        url: "https://www.instagram.com/lviathann/",
        icon: "globe",
      },
    ],
    information: [
      "Banjaranyar - Ciamis",
      "Jawa Barat - Indonesia",
      "+6281952801343",
      "work.asrul@gmail.com",
    ],
  },
};
