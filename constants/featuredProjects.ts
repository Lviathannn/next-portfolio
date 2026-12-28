export type ProjectArticle = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string[];
  gitHub: string;
  demo: string;
  domain: string;
  year: string;
  role: string;
  category: string;
  readTime: string;
  featured?: boolean;
  /**
   * Standard WYSIWYG HTML string compatible with CMS rich-text fields
   * (e.g. Hygraph `content.html`, Contentful, Strapi, TipTap, CKEditor).
   */
  contentHtml: string;
};

export type FeaturedProject = ProjectArticle;

export const projectArticles: ProjectArticle[] = [
  {
    slug: "my-portfolio",
    title: "My Portfolio",
    subtitle:
      "A developer portfolio built around an interactive CLI terminal, live activity data, and modular Next.js App Router architecture",
    description:
      "Personal developer portfolio featuring an interactive CLI terminal, live GitHub/LeetCode/WakaTime metrics, and an interactive location map.",
    image: "/projects/portfolio.png",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Motion", "GraphQL"],
    gitHub: "https://github.com/Lviathannn/next-portfolio",
    demo: "https://asrul-portfolio.web.id",
    domain: "asrul-portfolio.web.id",
    year: "2026",
    role: "Frontend Engineer",
    category: "Web application",
    readTime: "4 min read",
    featured: true,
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
    slug: "sabreena-construction",
    title: "Sabreena Construction",
    subtitle:
      "A headless CMS-backed company profile and project showcase designed for clear service discovery",
    description:
      "Modern company profile and construction landing page powered by headless CMS with responsive layouts and smooth animations.",
    image: "/projects/sabreena-construction.png",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Contentful", "Motion"],
    gitHub: "https://github.com/Lviathannn/sabreena-landingpages",
    demo: "https://sabreena-landingpages.vercel.app/",
    domain: "sabreena-landingpages.vercel.app",
    year: "2024",
    role: "Frontend Developer",
    category: "Company website",
    readTime: "3 min read",
    featured: true,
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
    slug: "my-quran",
    title: "My Qur'an",
    subtitle:
      "A distraction-free digital Al-Qur'an reader with instant surah search and recitation audio playback",
    description:
      "Clean, accessible digital Al-Qur'an web application with surah search, audio playback, and distraction-free reading experience.",
    image: "/projects/my-quran.png",
    tags: ["React.js", "Tailwind CSS", "Flowbite", "Vite"],
    gitHub: "https://github.com/Lviathannn/my-quran",
    demo: "https://my-alquran-id.vercel.app/",
    domain: "my-alquran-id.vercel.app",
    year: "2023",
    role: "Frontend Developer",
    category: "Reading web app",
    readTime: "3 min read",
    featured: true,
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
    slug: "hash-table-implementation",
    title: "Hash Table Implementation",
    subtitle:
      "An interactive data-structure visualizer demonstrating hashing, bucket indexing, and collision handling",
    description:
      "Interactive computer science visualizer demonstrating hash table insertion, collision handling, and bucket lookup in real time.",
    image: "/projects/hashtable.png",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Shadcn UI"],
    gitHub: "https://github.com/Lviathannn/hashtable-implementation",
    demo: "https://hashtable-implementation.vercel.app/",
    domain: "hashtable-implementation.vercel.app",
    year: "2024",
    role: "Frontend Engineer",
    category: "Educational tool",
    readTime: "3 min read",
    featured: true,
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
    slug: "old-portfolio",
    title: "Old Portfolio",
    subtitle:
      "First-generation single-page developer portfolio built with React, Vite, Tailwind CSS, and Framer Motion",
    description:
      "First-generation personal portfolio built as a fast single-page application featuring dark/light theming and smooth scroll navigation.",
    image: "/projects/old-portfolio.png",
    tags: ["React.js", "Tailwind CSS", "Framer Motion", "Vite"],
    gitHub: "https://github.com/Lviathannn/my-portfolio",
    demo: "https://muhammadasrul-v1.vercel.app",
    domain: "muhammadasrul-v1.vercel.app",
    year: "2023",
    role: "Frontend Developer",
    category: "Personal website",
    readTime: "3 min read",
    featured: false,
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
    slug: "pmii-website",
    title: "PMII Website",
    subtitle:
      "Organization web portal for Media Pergerakan PMII Komisariat Darussalam Ciamis showcasing teams, galleries, and student publications",
    description:
      "Campus organization portal featuring leadership profiles, Kopri and Rayon directories, event galleries, and a publication blog.",
    image: "/projects/pmii.png",
    tags: ["React.js", "Tailwind CSS", "Flowbite", "Vite"],
    gitHub: "https://github.com/Lviathannn/pmii-website",
    demo: "https://www.mediapergerakandarussalamciamis.or.id/",
    domain: "mediapergerakandarussalamciamis.or.id",
    year: "2023",
    role: "Frontend Developer",
    category: "Organization portal",
    readTime: "3 min read",
    featured: false,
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
    slug: "azizah-mukarromah-website",
    title: "Azizah Mukarromah Website",
    subtitle:
      "Mobile-first candidate profile and public program site built with Next.js, Next UI, and Framer Motion",
    description:
      "Public campaign and candidate profile website presenting biography, work programs, ballot details, and direct voter contact.",
    image: "/projects/web-caleg.png",
    tags: ["Next.js", "Tailwind CSS", "Next UI", "Framer Motion"],
    gitHub: "https://github.com/Lviathannn/web-caleg",
    demo: "https://www.azizahmukarromah.online/",
    domain: "azizahmukarromah.online",
    year: "2023",
    role: "Frontend Developer",
    category: "Campaign website",
    readTime: "3 min read",
    featured: false,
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
    slug: "pokedex",
    title: "Pokedex",
    subtitle:
      "Framework-free Pokédex web app powered by vanilla JavaScript, Tailwind CSS, and the public PokéAPI",
    description:
      "Interactive Pokémon encyclopedia featuring real-time name search, elemental type filtering, and dynamic PokéAPI data cards.",
    image: "/projects/pokedex.png",
    tags: ["HTML", "Tailwind CSS", "JavaScript", "PokéAPI"],
    gitHub: "https://github.com/Lviathannn/pokedex",
    demo: "https://lviathannn.github.io/pokedex/",
    domain: "lviathannn.github.io/pokedex",
    year: "2023",
    role: "Frontend Developer",
    category: "Web application",
    readTime: "3 min read",
    featured: false,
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

export const featuredProjects: FeaturedProject[] = projectArticles.filter(
  (project) => project.featured,
);

export function getProjectArticleBySlug(
  slug: string,
): ProjectArticle | undefined {
  return projectArticles.find((project) => project.slug === slug);
}

export const getFeaturedProjectBySlug = getProjectArticleBySlug;
