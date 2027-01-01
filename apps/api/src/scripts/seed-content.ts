import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { db, eq, schema } from "@portfolio/db";
import {
  ensureS3BucketExists,
  isS3Configured,
  sanitizeFolder,
  uploadBufferToS3,
} from "../lib/s3.js";

const FORCE = process.argv.includes("--force");
const WEB_PUBLIC_DIR = path.resolve(process.cwd(), "../web/public");

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

const assetUrlCache = new Map<string, string>();

async function resolveS3Asset(
  localPath: string,
  folder: string,
): Promise<string> {
  if (localPath.startsWith("http://") || localPath.startsWith("https://")) {
    return localPath;
  }

  const cacheKey = `${folder}:${localPath}`;
  const cached = assetUrlCache.get(cacheKey);
  if (cached) return cached;

  if (!isS3Configured()) {
    throw new Error(
      "S3 storage (RustFS) is not configured in apps/api/.env. Set S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and S3_BUCKET before seeding media.",
    );
  }

  const relPath = localPath.replace(/^\/+/, "");
  const absPath = path.join(WEB_PUBLIC_DIR, relPath);
  const filename = path.basename(absPath);
  const ext = path.extname(filename).toLowerCase();
  const isPdf = ext === ".pdf";
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";
  const baseName = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  const targetFolder = sanitizeFolder(folder);
  const deterministicKey = `${targetFolder}/${baseName}${ext}`;

  // Reuse already-seeded asset in media table unless --force re-uploads from local disk
  const [existingMedia] = await db
    .select()
    .from(schema.media)
    .where(eq(schema.media.publicId, deterministicKey))
    .limit(1);

  if (existingMedia?.url && !FORCE) {
    assetUrlCache.set(cacheKey, existingMedia.url);
    return existingMedia.url;
  }

  let buffer: Buffer;
  try {
    buffer = await fs.readFile(absPath);
  } catch {
    if (existingMedia?.url) {
      assetUrlCache.set(cacheKey, existingMedia.url);
      return existingMedia.url;
    }
    return "";
  }
  const uploaded = await uploadBufferToS3({
    buffer,
    filename,
    contentType,
    folder,
    deterministicKeyName: baseName,
  });

  const now = new Date();
  await db
    .insert(schema.media)
    .values({
      id: crypto.randomUUID(),
      publicId: uploaded.key,
      url: uploaded.url,
      filename,
      folder: uploaded.folder,
      resourceType: isPdf ? "raw" : "image",
      format: uploaded.format || (isPdf ? "pdf" : null),
      bytes: uploaded.bytes,
      width: null,
      height: null,
      alt: baseName,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: schema.media.publicId,
      set: {
        url: uploaded.url,
        bytes: uploaded.bytes,
        updatedAt: now,
      },
    });

  console.log(`  Uploaded to S3 (RustFS): ${relPath} -> ${uploaded.url}`);
  assetUrlCache.set(cacheKey, uploaded.url);
  return uploaded.url;
}

const DEFAULT_LANDING_PAGE = {
  hero: {
    title: "Hello, I'm Asrul",
    subtitle: "Frontend Engineer",
    description:
      "Transforming Pixels into Poetry, Conjuring Captivating Web Journeys as a Front-End Wizard",
    stackList: [
      { name: "Next.js", image: "/nextjs.svg" },
      { name: "Tailwind CSS", image: "/tailwindcss.svg" },
      { name: "PostgreSQL", image: "/postgreSQL.png" },
      { name: "Turborepo", image: "/turborepo.png" },
      { name: "TanStack", image: "/tanstack.svg" },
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
      "I am a Frontend Engineer specializing in Next.js and TypeScript, with a strong foundation in JavaScript and modern web architecture. Skilled in designing and developing websites tailored to client requirements, with a focus on performance, scalability, and delivering exceptional user experiences.",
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
        alt: "GitHub",
      },
      {
        icon: "briefcase",
        url: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
        alt: "LinkedIn",
      },
      {
        icon: "globe",
        url: "https://www.instagram.com/lviathann/",
        alt: "Instagram",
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
      "html5",
      "css3",
      "sass",
      "javascript",
      "typescript",
      "react",
      "nextjs",
      "tailwindcss",
      "framer-motion",
      "redux-toolkit",
      "tanstack-query",
      "vscode",
      "figma",
      "git",
      "github",
      "npm",
      "turborepo",
      "postgresql",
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
      description: "Here are some of my best projects",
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
    title: "Get in touch with Me",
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
      {
        icon: "globe",
        title: "Instagram",
        value: "Open profile",
        url: "https://www.instagram.com/lviathann/",
      },
    ],
    button1: {
      text: "Send an email",
      variant: "default",
      icon: "mail",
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

const DEFAULT_SKILLS = [
  {
    id: "skill-html5",
    slug: "html5",
    name: "HTML 5",
    type: "Language",
    image: "/skills/html.png",
    sortOrder: 1,
  },
  {
    id: "skill-css3",
    slug: "css3",
    name: "CSS 3",
    type: "Language",
    image: "/skills/css.png",
    sortOrder: 2,
  },
  {
    id: "skill-sass",
    slug: "sass",
    name: "SASS",
    type: "Language",
    image: "/skills/sass.png",
    sortOrder: 3,
  },
  {
    id: "skill-javascript",
    slug: "javascript",
    name: "JavaScript",
    type: "Language",
    image: "/skills/javascript.png",
    sortOrder: 4,
  },
  {
    id: "skill-typescript",
    slug: "typescript",
    name: "TypeScript",
    type: "Language",
    image: "/skills/typescript.png",
    sortOrder: 5,
  },
  {
    id: "skill-react",
    slug: "react",
    name: "React JS",
    type: "Libraries",
    image: "/skills/react.png",
    sortOrder: 6,
  },
  {
    id: "skill-nextjs",
    slug: "nextjs",
    name: "Next.js",
    type: "Libraries",
    image: "/skills/nextjs.png",
    sortOrder: 7,
  },
  {
    id: "skill-tailwindcss",
    slug: "tailwindcss",
    name: "Tailwind CSS",
    type: "Libraries",
    image: "/skills/tailwindcss.png",
    sortOrder: 8,
  },
  {
    id: "skill-framer-motion",
    slug: "framer-motion",
    name: "Motion",
    type: "Libraries",
    image: "/skills/framer.png",
    sortOrder: 9,
  },
  {
    id: "skill-redux-toolkit",
    slug: "redux-toolkit",
    name: "Redux Toolkit",
    type: "Libraries",
    image: "/skills/redux.png",
    sortOrder: 10,
  },
  {
    id: "skill-tanstack-query",
    slug: "tanstack-query",
    name: "TanStack Query",
    type: "Libraries",
    image: "/tanstack.svg",
    sortOrder: 11,
  },
  {
    id: "skill-vscode",
    slug: "vscode",
    name: "VS Code",
    type: "Tools",
    image: "/skills/vscode.png",
    sortOrder: 12,
  },
  {
    id: "skill-figma",
    slug: "figma",
    name: "Figma",
    type: "Tools",
    image: "/skills/figma.png",
    sortOrder: 13,
  },
  {
    id: "skill-git",
    slug: "git",
    name: "Git",
    type: "Tools",
    image: "/skills/git.png",
    sortOrder: 14,
  },
  {
    id: "skill-github",
    slug: "github",
    name: "GitHub",
    type: "Tools",
    image: "/skills/github.png",
    sortOrder: 15,
  },
  {
    id: "skill-npm",
    slug: "npm",
    name: "NPM",
    type: "Tools",
    image: "/skills/npm.png",
    sortOrder: 16,
  },
  {
    id: "skill-turborepo",
    slug: "turborepo",
    name: "Turborepo",
    type: "Tools",
    image: "/turborepo.png",
    sortOrder: 17,
  },
  {
    id: "skill-postgresql",
    slug: "postgresql",
    name: "PostgreSQL",
    type: "Tools",
    image: "/postgreSQL.png",
    sortOrder: 18,
  },
];

const DEFAULT_PROJECTS = [
  {
    id: "proj-my-portfolio",
    slug: "my-portfolio",
    title: "My Portfolio",
    subtitle:
      "A developer portfolio built around an interactive CLI terminal, live activity data, and modular Next.js App Router architecture",
    description:
      "Personal developer portfolio featuring an interactive CLI terminal, live GitHub/LeetCode/WakaTime metrics, and an interactive location map.",
    thumbnail: "/projects/portfolio-hero.png",
    images: [
      "/projects/portfolio-hero.png",
      "/projects/portfolio-experience.png",
      "/projects/portfolio-stats.png",
    ],
    url: "https://asrul-portfolio.web.id",
    repoUrl: "https://github.com/Lviathannn/next-portfolio",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Motion", "GraphQL"],
    category: "Web App",
    year: "2026",
    role: "Frontend Engineer",
    readTime: "4 min read",
    sortOrder: 1,
    contentHtml: `
      <h2>Overview</h2>
      <p>This portfolio serves as a single technical entry point for recruiters, engineering teams, and collaborators to inspect my work, engineering habits, and frontend craft without sifting through scattered links.</p>
      <p>Rather than treating the site as a static resume, the homepage pairs an interactive command-line terminal with live developer telemetry pulled directly from GitHub, LeetCode, Hygraph, and WakaTime.</p>

      <h2>Architecture &amp; data layer</h2>
      <p>Built on <strong>Next.js 16 App Router</strong> and <strong>React 19</strong>, data-heavy sections run as React Server Components so API tokens stay on the server and pages ship minimal client JavaScript.</p>
      <p>A custom multi-endpoint Apollo Link routes GraphQL queries using an <code>@api</code> directive across Hygraph CMS, the GitHub GraphQL API, and LeetCode from a single server client with ISR revalidation.</p>
      <ul>
        <li>Next.js 16 App Router with Server Components and 60-second incremental revalidation</li>
        <li>Apollo Client v4 custom multi-endpoint routing link across three GraphQL schemas</li>
        <li>Graceful fallback handling for third-party REST endpoints so builds remain deterministic</li>
        <li>MapLibre GL interactive location card lazy-mounted via IntersectionObserver for mobile GPU efficiency</li>
      </ul>

      <h2>Interactive terminal &amp; motion</h2>
      <p>The hero includes a working CLI terminal supporting direct commands such as <code>about</code>, <code>experience</code>, <code>education</code>, <code>skills</code>, <code>projects</code>, <code>contact</code>, and <code>cv</code>, along with command history navigation and Tab autocomplete.</p>
      <p>Scroll choreography uses Motion with GPU-composited transforms only (<code>opacity</code>, <code>scale</code>, <code>translate</code>) and respects <code>prefers-reduced-motion</code> so transitions stay responsive on both desktop and mobile Safari.</p>

      <h2>Technical takeaways</h2>
      <p>Optimizing for mobile WebKit reinforced how expensive stacked backdrop filters and oversized blur textures become on 3x Retina displays. Replacing heavy blur passes with disciplined layer boundaries and capped WebGL pixel ratios eliminated scroll jank and Safari memory spikes.</p>
    `,
  },
  {
    id: "proj-sabreena-construction",
    slug: "sabreena-construction",
    title: "Sabreena Construction",
    subtitle:
      "A headless CMS-backed company profile and project showcase designed for clear service discovery",
    description:
      "Modern company profile and construction landing page powered by headless CMS with responsive layouts and smooth animations.",
    thumbnail: "/projects/sabreena-construction.png",
    images: ["/projects/sabreena-construction.png"],
    url: "https://sabreena-landingpages.vercel.app/",
    repoUrl: "https://github.com/Lviathannn/sabreena-landingpages",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Contentful",
      "Motion",
    ],
    category: "Landing Page",
    year: "2024",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 2,
    contentHtml: `
      <h2>Overview</h2>
      <p>Sabreena Construction needed a structured web presence to present construction services, completed builds, and direct inquiry channels clearly to prospective clients.</p>
      <p>The primary goal was to make company credentials and project photography easy to browse on mobile devices while enabling non-technical staff to publish updates without code deployments.</p>

      <h2>Content modeling &amp; stack</h2>
      <p>Contentful serves as the headless CMS for project portfolios, service descriptions, and company media. Next.js consumes the typed Contentful payload at build and revalidation time, keeping initial page loads fast and SEO-friendly.</p>
      <ul>
        <li>Typed Contentful models mapped directly to TypeScript interfaces</li>
        <li>Responsive section grid built with Tailwind CSS for mobile-first readability</li>
        <li>Image optimization pipeline via <code>next/image</code> to handle high-resolution architectural photography</li>
        <li>Structured section flow guiding visitors from services to portfolio proof and direct contact</li>
      </ul>

      <h2>Layout &amp; visual hierarchy</h2>
      <p>Service details and project galleries are arranged with clear visual separation so prospective clients can compare capabilities quickly without visual clutter.</p>
      <p>Subtle entrance motion reinforces section transitions while keeping text legible and interactions responsive across screen sizes.</p>

      <h2>Technical takeaways</h2>
      <p>Separating content authoring in Contentful from presentation in Next.js simplified client handoff and kept the frontend codebase modular, typed, and straightforward to extend.</p>
    `,
  },
  {
    id: "proj-my-quran",
    slug: "my-quran",
    title: "My Qur'an",
    subtitle:
      "A distraction-free digital Al-Qur'an reader with instant surah search and recitation audio playback",
    description:
      "Clean, accessible digital Al-Qur'an web application with surah search, audio playback, and distraction-free reading experience.",
    thumbnail: "/projects/my-quran.png",
    images: ["/projects/my-quran.png"],
    url: "https://my-alquran-id.vercel.app/",
    repoUrl: "https://github.com/Lviathannn/my-quran",
    techStack: ["React.js", "Tailwind CSS", "Flowbite", "Vite"],
    category: "Web App",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 3,
    contentHtml: `
      <h2>Overview</h2>
      <p>My Qur'an was built to offer a fast, focused reading interface for browsing all 114 surahs, reading Arabic script alongside Indonesian translation and transliteration, and listening to verse audio without intrusive ads or clutter.</p>

      <h2>Application structure</h2>
      <p>Scaffolded with React and Vite for rapid startup and small client bundles, the application fetches surah indexes and verse payloads from a public Qur'an REST API and renders them with client-side routing.</p>
      <ul>
        <li>Real-time client-side filtering across surah names and translations</li>
        <li>Dedicated audio playback controls integrated into the reading view</li>
        <li>Clear visual separation between right-to-left Arabic script, Latin transliteration, and Indonesian translation</li>
        <li>Lightweight Vite production bundle deployed as a static SPA on Vercel</li>
      </ul>

      <h2>Reading ergonomics</h2>
      <p>Typography and vertical spacing were tuned for long reading sessions on both mobile phones and desktop monitors. Each verse sits inside a clearly bounded row so readers can follow audio recitation without losing their place.</p>

      <h2>Technical takeaways</h2>
      <p>Working with mixed-direction (RTL Arabic and LTR Indonesian) text highlighted the importance of explicit line-height, comfortable padding, and clean state management for audio controls during navigation.</p>
    `,
  },
  {
    id: "proj-hash-table-implementation",
    slug: "hash-table-implementation",
    title: "Hash Table Implementation",
    subtitle:
      "An interactive data-structure visualizer demonstrating hashing, bucket indexing, and collision handling",
    description:
      "Interactive computer science visualizer demonstrating hash table insertion, collision handling, and bucket lookup in real time.",
    thumbnail: "/projects/hashtable.png",
    images: ["/projects/hashtable.png"],
    url: "https://hashtable-implementation.vercel.app/",
    repoUrl: "https://github.com/Lviathannn/hashtable-implementation",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Shadcn UI"],
    category: "Other",
    year: "2024",
    role: "Frontend Engineer",
    readTime: "3 min read",
    sortOrder: 4,
    contentHtml: `
      <h2>Overview</h2>
      <p>Hash tables are a foundational computer science structure, yet textbook diagrams rarely show how hash computation, bucket placement, and collisions unfold step by step.</p>
      <p>This project turns the algorithm into an interactive browser sandbox where users insert, search, and delete keys while watching the exact bucket state update immediately.</p>

      <h2>Data structure &amp; state model</h2>
      <p>The hash table logic is written in strict TypeScript as deterministic, immutable state transitions so React renders every insertion, collision chain, and lookup cleanly without hidden mutation bugs.</p>
      <ul>
        <li>Deterministic hash function mapping input keys directly to visible bucket indices</li>
        <li>Explicit collision handling visualization showing how multiple entries share a bucket</li>
        <li>Real-time key search and deletion with immediate UI feedback</li>
        <li>Accessible form controls and clear table states built with Shadcn UI and Tailwind CSS</li>
      </ul>

      <h2>Clarity in visualization</h2>
      <p>Instead of decorative animations, the interface prioritizes state visibility: index numbers, key-value pairs, and collision buckets stay aligned in a structured grid so learners can trace every operation directly.</p>

      <h2>Technical takeaways</h2>
      <p>Translating classic data structures into React components reinforced clean separation between pure TypeScript domain logic and presentation components.</p>
    `,
  },
  {
    id: "proj-old-portfolio",
    slug: "old-portfolio",
    title: "Old Portfolio",
    subtitle:
      "First-generation single-page developer portfolio built with React, Vite, Tailwind CSS, and Framer Motion",
    description:
      "First-generation personal portfolio built as a fast single-page application featuring dark/light theming and smooth scroll navigation.",
    thumbnail: "/projects/old-portfolio.png",
    images: ["/projects/old-portfolio.png"],
    url: "https://muhammadasrul-v1.vercel.app",
    repoUrl: "https://github.com/Lviathannn/my-portfolio",
    techStack: ["React.js", "Tailwind CSS", "Framer Motion", "Vite"],
    category: "Landing Page",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 5,
    contentHtml: `
      <h2>Overview</h2>
      <p>Before moving to Next.js App Router and server-rendered telemetry, this first-generation portfolio served as my primary home on the web. The goal was straightforward: ship a clean, fast single-page site introducing my profile, core frontend skills, early projects, and contact channels.</p>
      <p>Keeping the scope focused allowed me to iterate quickly on visual hierarchy, dark and light theme contrast, and responsive layouts from mobile up to desktop.</p>

      <h2>Structure &amp; frontend stack</h2>
      <p>Built with <strong>React</strong> and <strong>Vite</strong> for instant hot module replacement and a compact client bundle, the page organizes content into five anchored sections: <code>Home</code>, <code>About</code>, <code>Skill</code>, <code>Portfolio</code>, and <code>Contact</code>.</p>
      <ul>
        <li>Utility-first responsive layout styled with Tailwind CSS and custom dark mode tokens</li>
        <li>Theme toggle persisted cleanly between sessions without layout flash</li>
        <li>Organic blob-masked hero portrait paired with subtle ambient gradient lighting</li>
        <li>Framer Motion entrance and hover transitions tuned to stay smooth on mid-range devices</li>
      </ul>

      <h2>Lessons that shaped v2</h2>
      <p>Maintaining a purely client-side SPA made adding live developer stats, SEO metadata per project, and rich case studies harder over time. Those limits directly motivated the architectural leap to Next.js App Router, Server Components, and CMS-compatible project articles in the current portfolio.</p>

      <h2>Technical takeaways</h2>
      <p>Shipping a lean v1 early proved more valuable than waiting for a complex stack. It established a visual language—dark slate surfaces, soft ambient light, and focused typography—that still anchors my work today.</p>
    `,
  },
  {
    id: "proj-pmii-website",
    slug: "pmii-website",
    title: "PMII Website",
    subtitle:
      "Organization web portal for Media Pergerakan PMII Komisariat Darussalam Ciamis showcasing teams, galleries, and student publications",
    description:
      "Campus organization portal featuring leadership profiles, Kopri and Rayon directories, event galleries, and a publication blog.",
    thumbnail: "/projects/pmii.png",
    images: ["/projects/pmii.png"],
    url: "https://www.mediapergerakandarussalamciamis.or.id/",
    repoUrl: "https://github.com/Lviathannn/pmii-website",
    techStack: ["React.js", "Tailwind CSS", "Flowbite", "Vite"],
    category: "Landing Page",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 6,
    contentHtml: `
      <h2>Overview</h2>
      <p>Media Pergerakan PMII Komisariat Darussalam Ciamis needed a centralized digital hub to publish campus activities, introduce leadership committees, and document organizational archives for both current cadres and prospective members.</p>
      <p>Previously, announcements and event photos were scattered across social media feeds where older records quickly became difficult to find.</p>

      <h2>Information architecture</h2>
      <p>The navigation was structured directly around how the organization operates, splitting the portal into clear top-level sections: <code>Home</code>, <code>Team</code>, <code>Kopri</code>, <code>Rayon</code>, <code>Gallery</code>, and <code>Blog</code>.</p>
      <ul>
        <li>Built with React and Vite for fast client-side navigation between organizational pages</li>
        <li>Styled with Tailwind CSS and Flowbite components aligned to PMII's signature deep blue and yellow identity</li>
        <li>Dedicated documentation galleries and blog layouts designed for readability on mobile phones</li>
        <li>Modular card and grid components reusable across committee directories and activity archives</li>
      </ul>

      <h2>Visual identity &amp; accessibility</h2>
      <p>Because the organization's brand uses high-saturation royal blue and yellow, typography weights and surface contrast were balanced carefully so long-form articles and member directories remain comfortable to read without visual fatigue.</p>

      <h2>Technical takeaways</h2>
      <p>Building for a real student organization taught practical lessons in translating non-technical stakeholder requests into clean information architecture and maintainable UI components.</p>
    `,
  },
  {
    id: "proj-azizah-mukarromah",
    slug: "azizah-mukarromah-website",
    title: "Azizah Mukarromah Website",
    subtitle:
      "Mobile-first candidate profile and public program site built with Next.js, Next UI, and Framer Motion",
    description:
      "Public campaign and candidate profile website presenting biography, work programs, ballot details, and direct voter contact.",
    thumbnail: "/projects/web-caleg.png",
    images: ["/projects/web-caleg.png"],
    url: "https://www.azizahmukarromah.online/",
    repoUrl: "https://github.com/Lviathannn/web-caleg",
    techStack: ["Next.js", "Tailwind CSS", "Next UI", "Framer Motion"],
    category: "Landing Page",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 7,
    contentHtml: `
      <h2>Overview</h2>
      <p>This website was built for Azizah Mukarromah, S.H.I, a regional legislative candidate for DPRD Kabupaten Ciamis, to give voters a trustworthy, accessible reference for her background, work programs, and ballot information.</p>
      <p>Since most visitors arrived via WhatsApp and social media links on mobile networks, fast first paint and crystal-clear scannability were the top priorities.</p>

      <h2>Tech stack &amp; layout decisions</h2>
      <p>Built on <strong>Next.js</strong> with <strong>Tailwind CSS</strong>, <strong>Next UI</strong>, and <strong>Framer Motion</strong>, the site delivers server-rendered pages with strong social preview metadata and clean section flow across <code>Home</code>, <code>About</code>, <code>Program</code>, and <code>Contact</code>.</p>
      <ul>
        <li>Hero section pairing candidate portrait, tagline, ballot number, and party identity immediately above the fold</li>
        <li>Structured program cards breaking down key initiatives into short, plain-language points</li>
        <li>Responsive image optimization via <code>next/image</code> for reliable loading over cellular connections</li>
        <li>Restrained Framer Motion transitions that guide reading order without delaying interaction</li>
      </ul>

      <h2>Communicating clearly to general audiences</h2>
      <p>Unlike developer-focused sites, a public campaign site serves visitors of all ages and technical familiarity. Large, legible typography, unmistakable navigation labels, and high-contrast buttons ensured visitors could find candidate details and contact links within seconds.</p>

      <h2>Technical takeaways</h2>
      <p>Delivering a time-sensitive client project sharpened my workflow around rapid visual iteration, Open Graph sharing previews, and real-device mobile testing.</p>
    `,
  },
  {
    id: "proj-pokedex",
    slug: "pokedex",
    title: "Pokedex",
    subtitle:
      "Framework-free Pokédex web app powered by vanilla JavaScript, Tailwind CSS, and the public PokéAPI",
    description:
      "Interactive Pokémon encyclopedia featuring real-time name search, elemental type filtering, and dynamic PokéAPI data cards.",
    thumbnail: "/projects/pokedex.png",
    images: ["/projects/pokedex.png"],
    url: "https://lviathannn.github.io/pokedex/",
    repoUrl: "https://github.com/Lviathannn/pokedex",
    techStack: ["HTML", "Tailwind CSS", "JavaScript", "PokéAPI"],
    category: "Web App",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    sortOrder: 8,
    contentHtml: `
      <h2>Overview</h2>
      <p>Pokedex is an interactive Pokémon encyclopedia built entirely with vanilla HTML, Tailwind CSS, and JavaScript—without any frontend framework—to practice asynchronous API fetching, DOM state updates, and responsive card design from first principles.</p>
      <p>Users can browse Pokémon entries with official numbering, sprites, and color-coded elemental type badges, or narrow down the catalog instantly by name and type.</p>

      <h2>Data fetching &amp; filtering</h2>
      <p>The application queries the public <strong>PokéAPI</strong> over the browser Fetch API, resolves detail endpoints in parallel with <code>Promise.all</code> to preserve Pokédex ordering, and renders cards dynamically into a responsive grid.</p>
      <ul>
        <li>Real-time search input filtering the loaded Pokémon collection as the user types</li>
        <li>Elemental <code>Type</code> dropdown filter supporting single- and dual-type Pokémon badges</li>
        <li>Color-coded type pill system (Grass, Poison, Fire, Flying, Water, and more) for instant visual scanning</li>
        <li>Zero-framework static deployment hosted directly on GitHub Pages</li>
      </ul>

      <h2>Card layout &amp; visual craft</h2>
      <p>Each entry floats the Pokémon sprite slightly above the top edge of a soft white card over a light neutral canvas, giving the catalog depth and playfulness while keeping Pokédex numbers, names, and type pills consistently aligned across rows.</p>

      <h2>Technical takeaways</h2>
      <p>Building search, filtering, and async rendering in plain JavaScript strengthened my understanding of browser fundamentals—DOM reconciliation, batched async requests, and state synchronization—making every React and Next.js project since easier to reason about.</p>
    `,
  },
];

const DEFAULT_TERMINAL_COMMANDS = [
  {
    id: "cmd-whoami",
    command: "whoami",
    aliases: [],
    description: "Quick profile summary",
    enabled: true,
    outputType: "key-value",
    boundSource: "about",
    heading: "",
    subtitle: "",
    keyValueRows: [
      { key: "name", value: "Muhammad Asrul" },
      { key: "role", value: "Frontend Engineer @ PT. Bank Sinarmas, Tbk." },
      {
        key: "focus",
        value: "Next.js, TypeScript, Monorepo & Micro Frontend",
      },
      { key: "location", value: "Jakarta, Indonesia" },
      {
        key: "website",
        value: "asrul-portfolio.web.id",
        href: "https://asrul-portfolio.web.id",
      },
    ],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 1,
  },
  {
    id: "cmd-about",
    command: "about",
    aliases: [],
    description: "About me & languages",
    enabled: true,
    outputType: "bound",
    boundSource: "about",
    heading: "About Me",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 2,
  },
  {
    id: "cmd-experience",
    command: "experience",
    aliases: ["exp", "work"],
    description: "Work experience",
    enabled: true,
    outputType: "bound",
    boundSource: "experience",
    heading: "Work Experience",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 3,
  },
  {
    id: "cmd-education",
    command: "education",
    aliases: ["edu"],
    description: "Education & bootcamp",
    enabled: true,
    outputType: "bound",
    boundSource: "education",
    heading: "Education",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 4,
  },
  {
    id: "cmd-skills",
    command: "skills",
    aliases: ["skill"],
    description: "Tech stack & tools",
    enabled: true,
    outputType: "bound",
    boundSource: "skills",
    heading: "Skills",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 5,
  },
  {
    id: "cmd-projects",
    command: "projects",
    aliases: ["project"],
    description: "Selected projects",
    enabled: true,
    outputType: "bound",
    boundSource: "projects",
    heading: "Projects",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 6,
  },
  {
    id: "cmd-contact",
    command: "contact",
    aliases: [],
    description: "Email & social links",
    enabled: true,
    outputType: "bound",
    boundSource: "contact",
    heading: "Contact",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 7,
  },
  {
    id: "cmd-cv",
    command: "cv",
    aliases: ["resume"],
    description: "Download or preview CV",
    enabled: true,
    outputType: "bound",
    boundSource: "cv",
    heading: "Curriculum Vitae",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [],
    links: [],
    richTextHtml: "",
    sortOrder: 8,
  },
  {
    id: "cmd-uses",
    command: "uses",
    aliases: ["setup"],
    description: "Editor, terminal & daily dev tools",
    enabled: false,
    outputType: "grouped-list",
    boundSource: "about",
    heading: "Daily Setup",
    subtitle: "",
    keyValueRows: [],
    timelineItems: [],
    groups: [
      { label: "Editor", items: ["VS Code", "Cursor", "Fira Code"] },
      { label: "Terminal", items: ["Warp", "Zsh", "PNPM"] },
      { label: "Design", items: ["Figma", "Tailwind CSS", "Shadcn UI"] },
    ],
    links: [],
    richTextHtml: "",
    sortOrder: 9,
  },
];

async function seedContent() {
  const now = new Date();

  console.log("Ensuring RustFS/S3 bucket exists & uploading seed assets...");
  await ensureS3BucketExists({ publicRead: true });

  // Resolve landing page media (hero marquee logos, portrait & CV)
  const heroStackList = await Promise.all(
    DEFAULT_LANDING_PAGE.hero.stackList.map(async (item) => ({
      ...item,
      image: await resolveS3Asset(item.image, "marquee"),
    })),
  );
  const aboutImageUrl = await resolveS3Asset(
    DEFAULT_LANDING_PAGE.about.image,
    "about",
  );
  const aboutCvUrl = await resolveS3Asset(
    DEFAULT_LANDING_PAGE.about.cv,
    "documents",
  );

  const landingPageContent = {
    ...DEFAULT_LANDING_PAGE,
    hero: {
      ...DEFAULT_LANDING_PAGE.hero,
      stackList: heroStackList,
    },
    about: {
      ...DEFAULT_LANDING_PAGE.about,
      image: aboutImageUrl,
      cv: aboutCvUrl,
    },
  };

  // 1. Seed Landing Page
  if (FORCE) {
    await db
      .insert(schema.landingPage)
      .values({
        id: "default",
        content: landingPageContent,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: schema.landingPage.id,
        set: { content: landingPageContent, updatedAt: now },
      });
  } else {
    await db
      .insert(schema.landingPage)
      .values({
        id: "default",
        content: landingPageContent,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: schema.landingPage.id });
  }
  console.log("Seeded landing_page (default)");

  // 2. Seed Skills
  for (const skill of DEFAULT_SKILLS) {
    const cloudImage = await resolveS3Asset(skill.image, "skills");
    if (FORCE) {
      await db
        .insert(schema.skills)
        .values({ ...skill, image: cloudImage, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.skills.slug,
          set: {
            name: skill.name,
            type: skill.type,
            image: cloudImage,
            sortOrder: skill.sortOrder,
            updatedAt: now,
          },
        });
    } else {
      await db
        .insert(schema.skills)
        .values({ ...skill, image: cloudImage, createdAt: now, updatedAt: now })
        .onConflictDoNothing({ target: schema.skills.slug });
    }
  }
  console.log(`Seeded skills (${DEFAULT_SKILLS.length} defaults)`);

  // 3. Seed Projects
  for (const project of DEFAULT_PROJECTS) {
    const cloudImages = await Promise.all(
      project.images.map((img) => resolveS3Asset(img, "projects")),
    );
    const cloudThumbnail = cloudImages[0] ?? null;

    if (FORCE) {
      await db
        .insert(schema.projects)
        .values({
          ...project,
          thumbnail: cloudThumbnail,
          images: cloudImages,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: schema.projects.slug,
          set: {
            title: project.title,
            subtitle: project.subtitle,
            description: project.description,
            thumbnail: cloudThumbnail,
            images: cloudImages,
            url: project.url,
            repoUrl: project.repoUrl,
            techStack: project.techStack,
            category: project.category,
            year: project.year,
            role: project.role,
            readTime: project.readTime,
            contentHtml: project.contentHtml,
            sortOrder: project.sortOrder,
            updatedAt: now,
          },
        });
    } else {
      await db
        .insert(schema.projects)
        .values({
          ...project,
          thumbnail: cloudThumbnail,
          images: cloudImages,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing({ target: schema.projects.slug });
    }
  }
  console.log(`Seeded projects (${DEFAULT_PROJECTS.length} defaults)`);

  // 4. Seed Terminal Commands
  for (const cmd of DEFAULT_TERMINAL_COMMANDS) {
    if (FORCE) {
      await db
        .insert(schema.terminalCommands)
        .values({ ...cmd, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.terminalCommands.command,
          set: {
            aliases: cmd.aliases,
            description: cmd.description,
            enabled: cmd.enabled,
            outputType: cmd.outputType,
            boundSource: cmd.boundSource,
            heading: cmd.heading,
            subtitle: cmd.subtitle,
            keyValueRows: cmd.keyValueRows,
            timelineItems: cmd.timelineItems,
            groups: cmd.groups,
            links: cmd.links,
            richTextHtml: cmd.richTextHtml,
            sortOrder: cmd.sortOrder,
            updatedAt: now,
          },
        });
    } else {
      await db
        .insert(schema.terminalCommands)
        .values({ ...cmd, createdAt: now, updatedAt: now })
        .onConflictDoNothing({ target: schema.terminalCommands.command });
    }
  }
  console.log(
    `Seeded terminal_commands (${DEFAULT_TERMINAL_COMMANDS.length} defaults)`,
  );

  process.exit(0);
}

seedContent().catch((err) => {
  console.error("Failed to seed portfolio content:", err);
  process.exit(1);
});
