import type { ProjectRecord } from "./types";

export const MOCK_PROJECTS: ProjectRecord[] = [
  {
    id: "proj-01",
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
    updatedAt: "2026-12-28",
    contentHtml: `
      <h2>Overview</h2>
      <p>This portfolio serves as a single technical entry point for recruiters, engineering teams, and collaborators to inspect my work, engineering habits, and frontend craft without sifting through scattered links.</p>
      <p>Rather than treating the site as a static resume, the homepage pairs an interactive command-line terminal with live developer telemetry pulled directly from GitHub, LeetCode, Hygraph, and WakaTime.</p>

      <h2>Architecture &amp; data layer</h2>
      <p>Built on <strong>Next.js 16 App Router</strong> and <strong>React 19</strong>, data-heavy sections run as React Server Components so API tokens stay on the server and pages ship minimal client JavaScript.</p>
      <ul>
        <li>Next.js 16 App Router with Server Components and 60-second incremental revalidation</li>
        <li>Apollo Client v4 custom multi-endpoint routing link across three GraphQL schemas</li>
        <li>MapLibre GL interactive location card lazy-mounted via IntersectionObserver for mobile GPU efficiency</li>
      </ul>

      <h2>Technical takeaways</h2>
      <p>Optimizing for mobile WebKit reinforced how expensive stacked backdrop filters and oversized blur textures become on 3x Retina displays. Replacing heavy blur passes with disciplined layer boundaries eliminated scroll jank and Safari memory spikes.</p>
    `,
  },
  {
    id: "proj-02",
    slug: "sinarmas-internal-portal",
    title: "Banking Operations Web Portal",
    subtitle:
      "Internal micro-frontend operations dashboard for multi-step approvals and audit tracking across distributed banking squads",
    description:
      "Private internal banking operations portal with micro-frontend module boundaries, strict API typing, and role-based route guards.",
    thumbnail: null,
    images: [],
    url: null,
    repoUrl: null,
    techStack: ["Next.js", "TypeScript", "Micro Frontend", "TanStack Query"],
    category: "Web App",
    year: "2026",
    role: "Frontend Engineer",
    readTime: "5 min read",
    updatedAt: "2026-12-20",
    contentHtml: `
      <h2>Overview</h2>
      <p>Internal web application built for banking operations teams to monitor workflows, manage multi-step approvals, and inspect audit records across distributed modules.</p>
      <p>Because the system operates behind corporate VPN and private Git repositories, both live deployment and source code remain private.</p>

      <h2>Frontend architecture</h2>
      <ul>
        <li>Micro-frontend module boundaries allowing independent feature deployments per squad</li>
        <li>Strict TypeScript contracts synchronized with backend OpenAPI schemas</li>
        <li>Role-based route guards and deterministic query caching via TanStack Query</li>
      </ul>
    `,
  },
  {
    id: "proj-03",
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
    updatedAt: "2024-11-12",
    contentHtml: `
      <h2>Overview</h2>
      <p>Sabreena Construction needed a structured web presence to present construction services, completed builds, and direct inquiry channels clearly to prospective clients.</p>

      <h2>Content modeling &amp; stack</h2>
      <p>Contentful serves as the headless CMS for project portfolios, service descriptions, and company media. Next.js consumes the typed Contentful payload at build and revalidation time, keeping initial page loads fast and SEO-friendly.</p>
      <ul>
        <li>Typed Contentful models mapped directly to TypeScript interfaces</li>
        <li>Responsive section grid built with Tailwind CSS for mobile-first readability</li>
        <li>Image optimization pipeline via <code>next/image</code> for high-resolution architectural photography</li>
      </ul>
    `,
  },
  {
    id: "proj-04",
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
    updatedAt: "2024-09-04",
    contentHtml: `
      <h2>Overview</h2>
      <p>Interactive computer science sandbox where users insert, search, and delete keys while watching hash computation, bucket placement, and collision chains update in real time.</p>

      <h2>Data structure &amp; state model</h2>
      <ul>
        <li>Deterministic hash function mapping input keys directly to visible bucket indices</li>
        <li>Explicit collision handling visualization showing shared bucket chains</li>
        <li>Accessible form controls and clear table states built with Shadcn UI</li>
      </ul>
    `,
  },
  {
    id: "proj-05",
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
    updatedAt: "2023-10-18",
    contentHtml: `
      <h2>Overview</h2>
      <p>My Qur'an offers a fast, distraction-free reading interface for browsing all 114 surahs, reading Arabic script alongside Indonesian translation and transliteration, and listening to verse recitation audio.</p>

      <h2>Application structure</h2>
      <ul>
        <li>Real-time client-side filtering across surah names and translations</li>
        <li>Dedicated audio playback controls integrated into the reading view</li>
        <li>Balanced RTL Arabic and LTR Indonesian typography for long reading sessions</li>
      </ul>
    `,
  },
  {
    id: "proj-06",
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
    updatedAt: "2023-08-22",
    contentHtml: `
      <h2>Overview</h2>
      <p>First-generation single-page developer portfolio built with React, Vite, Tailwind CSS, and Framer Motion featuring persistent dark and light theming across five anchored sections.</p>

      <h2>Lessons that shaped v2</h2>
      <p>Maintaining a purely client-side SPA made SEO metadata per project and rich case studies harder over time, motivating the migration to Next.js App Router and CMS-managed articles.</p>
    `,
  },
  {
    id: "proj-07",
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
    updatedAt: "2023-07-10",
    contentHtml: `
      <h2>Overview</h2>
      <p>Centralized digital hub for Media Pergerakan PMII Komisariat Darussalam Ciamis showcasing leadership directories, Kopri and Rayon units, event galleries, and student publications.</p>

      <h2>Information architecture</h2>
      <ul>
        <li>Six top-level sections: Home, Team, Kopri, Rayon, Gallery, and Blog</li>
        <li>Mobile-first documentation galleries and publication layouts</li>
        <li>Reusable card and directory components styled with Tailwind CSS</li>
      </ul>
    `,
  },
  {
    id: "proj-08",
    slug: "azizah-mukarromah-website",
    title: "Azizah Mukarromah Website",
    subtitle:
      "Mobile-first candidate profile and public program site built with Next.js, Next UI, and Framer Motion",
    description:
      "Public campaign and candidate profile website presenting biography, work programs, ballot details, and direct voter contact.",
    thumbnail: "/projects/web-caleg.png",
    images: ["/projects/web-caleg.png"],
    url: "https://www.azizahmukarromah.online/",
    repoUrl: null,
    techStack: ["Next.js", "Tailwind CSS", "Next UI", "Framer Motion"],
    category: "Landing Page",
    year: "2023",
    role: "Frontend Developer",
    readTime: "3 min read",
    updatedAt: "2023-06-15",
    contentHtml: `
      <h2>Overview</h2>
      <p>Mobile-first candidate profile and public program site built for voters arriving via WhatsApp and social media links, emphasizing fast first paint and scannable program points.</p>

      <h2>Tech stack &amp; layout decisions</h2>
      <ul>
        <li>Server-rendered Next.js pages with Open Graph sharing metadata</li>
        <li>Structured program cards breaking down initiatives into plain-language points</li>
        <li>Optimized imagery via <code>next/image</code> for cellular connections</li>
      </ul>
    `,
  },
  {
    id: "proj-09",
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
    updatedAt: "2023-04-02",
    contentHtml: `
      <h2>Overview</h2>
      <p>Framework-free Pokémon encyclopedia built with vanilla HTML, Tailwind CSS, and JavaScript, featuring real-time name search, elemental type filtering, and dynamic PokéAPI cards.</p>

      <h2>Data fetching &amp; filtering</h2>
      <ul>
        <li>Parallel PokéAPI detail resolution with <code>Promise.all</code> preserving Pokédex ordering</li>
        <li>Real-time client search and dual-type elemental filter controls</li>
        <li>Static zero-framework deployment hosted on GitHub Pages</li>
      </ul>
    `,
  },
];
