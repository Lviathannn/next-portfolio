import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import ArticleContent from "@/components/ui/ArticleContent";
import Blob from "@/components/ui/Blob";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ui/ScrollReveal";
import {
  getProjectArticleBySlug,
  projectArticles,
} from "@/constants/featuredProjects";
import { prepareArticleHtml } from "@/utils/articleHtml";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projectArticles.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectArticleBySlug(slug);

  if (!project) {
    return {
      title: "Project not found",
    };
  }

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: `${project.title} / Asrul`,
      description: project.description,
      images: [project.image],
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectArticleBySlug(slug);

  if (!project) {
    notFound();
  }

  const { html: articleHtml, headings } = prepareArticleHtml(
    project.contentHtml,
  );

  return (
    <main className="px-container relative min-h-screen overflow-x-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
      <article className="relative z-10 mx-auto w-full">
        <ScrollReveal direction="up">
          <div className="mb-10 flex items-center justify-between gap-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
              Back to projects
            </Link>
            <span className="font-firacode text-[13px] text-slate-500 dark:text-slate-400">
              {project.readTime}
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.05}>
          <header className="max-w-3xl">
            <p className="font-firacode text-accent_hover dark:text-accent_primary text-[13px] font-medium">
              {project.category} · {project.year}
            </p>

            <h1 className="mt-4 text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-slate-900 sm:text-5xl dark:text-white">
              {project.title}
            </h1>

            <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {project.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                className="bg-accent_primary! hover:bg-accent_secondary! text-primary! h-11 rounded-lg px-6 text-[15px] font-medium transition-colors duration-150 active:scale-[0.98]"
              >
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  Visit live site
                  <ArrowUpRight size={16} strokeWidth={1.75} />
                </a>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-11 rounded-lg border-slate-300 bg-transparent! px-6 text-[15px] font-medium text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-200/50! active:scale-[0.98] dark:border-white/15 dark:text-slate-200 dark:hover:border-white/30 dark:hover:bg-white/5! dark:hover:text-white"
              >
                <a
                  href={project.gitHub}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  <GithubIcon size={16} strokeWidth={1.5} />
                  View source code
                </a>
              </Button>
            </div>
          </header>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.12}>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-slate-200 py-6 sm:grid-cols-4 dark:border-white/10">
            <div className="space-y-1">
              <dt className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                Role
              </dt>
              <dd className="text-sm font-medium text-slate-900 dark:text-white">
                {project.role}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                Year
              </dt>
              <dd className="font-firacode text-sm font-medium text-slate-900 tabular-nums dark:text-white">
                {project.year}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                Category
              </dt>
              <dd className="text-sm font-medium text-slate-900 dark:text-white">
                {project.category}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                Live URL
              </dt>
              <dd className="truncate text-sm font-medium">
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent_hover dark:text-accent_primary underline-offset-4 hover:underline"
                >
                  {project.domain}
                </a>
              </dd>
            </div>
          </dl>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.1} className="mt-12">
          <div className="bg-primary/85 overflow-hidden rounded-2xl border border-slate-200 shadow-xl dark:border-white/10">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#12141b] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500" />
                <span className="h-3 w-3 rounded-full bg-yellow-500" />
                <span className="h-3 w-3 rounded-full bg-green-500" />
              </div>
              <span className="hidden w-12 sm:block" aria-hidden="true" />
            </div>

            <div className="bg-dark relative aspect-video w-full overflow-hidden">
              <Image
                src={project.image}
                alt={project.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 85vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal
            direction="up"
            delay={0.05}
            className="order-2 lg:order-1 lg:col-span-8"
          >
            <ArticleContent html={articleHtml} />
          </ScrollReveal>

          <aside className="order-1 border-b border-slate-200 pb-8 lg:order-2 lg:col-span-4 lg:border-b-0 lg:pb-0 dark:border-white/10">
            <div className="space-y-6 lg:sticky lg:top-28 lg:space-y-8">
              {headings.length > 0 && (
                <div className="space-y-3">
                  <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                    On this page
                  </p>
                  <nav aria-label="Article sections">
                    <ul className="space-y-2">
                      {headings.map((heading, idx) => (
                        <li key={heading.id}>
                          <a
                            href={`#${heading.id}`}
                            className="inline-flex items-baseline gap-2.5 text-sm text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                          >
                            <span className="font-firacode text-xs text-slate-400 tabular-nums dark:text-slate-500">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{heading.text}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              <div className="space-y-3 border-t border-slate-200 pt-6 dark:border-white/10">
                <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                  Technologies used
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-firacode rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-[13px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </article>

      <Blob className="-left-20 top-12 h-60 w-60 bg-accent_primary/35 blur-2xl md:h-72 md:w-72 md:bg-accent_primary/40 md:blur-[95px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
      <Blob className="-right-20 top-[28rem] h-60 w-60 bg-blue-500/30 blur-2xl md:h-72 md:w-72 md:bg-accent_secondary/35 md:blur-[95px] lg:-right-44 lg:h-96 lg:w-96 lg:blur-[115px]" />
    </main>
  );
}
