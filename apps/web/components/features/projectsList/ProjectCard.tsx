import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { projectCardProps } from "@/@types/type";
import { GithubIcon } from "@/components/ui/BrandIcons";
import ServeImage from "../../ui/ServeImage";

export default function ProjectCard({
  title,
  image,
  github,
  visit,
  slug,
  domain,
  children,
}: projectCardProps) {
  const thumbnail = (
    <div className="dark:bg-primary relative aspect-video w-full overflow-hidden border-b border-slate-200/80 bg-slate-100 dark:border-white/10">
      <ServeImage src={image} alt={title} />
    </div>
  );

  return (
    <article className="group dark:bg-primary/70 flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 backdrop-blur-sm transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25">
      {slug ? (
        <Link
          href={`/projects/${slug}`}
          aria-label={`Read article for ${title}`}
        >
          {thumbnail}
        </Link>
      ) : (
        <a
          href={visit}
          target="_blank"
          rel="noreferrer"
          aria-label={`Visit ${title}`}
        >
          {thumbnail}
        </a>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="space-y-1">
          {slug ? (
            <Link
              href={`/projects/${slug}`}
              className="hover:text-accent_hover dark:hover:text-accent_primary inline-block text-lg font-medium tracking-[-0.015em] text-slate-900 transition-colors dark:text-white"
            >
              {title}
            </Link>
          ) : (
            <h2 className="text-lg font-medium tracking-[-0.015em] text-slate-900 dark:text-white">
              {title}
            </h2>
          )}
          {domain && (
            <p className="font-firacode truncate text-[13px] text-slate-500 dark:text-slate-400">
              {domain}
            </p>
          )}
        </div>

        <div className="mt-4 mb-6 flex flex-wrap gap-2">{children}</div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-4 text-sm font-medium dark:border-white/10">
          {slug ? (
            <Link
              href={`/projects/${slug}`}
              className="text-accent_hover dark:text-accent_primary inline-flex items-center gap-1.5 transition-colors hover:opacity-80"
            >
              <FileText size={15} strokeWidth={1.5} />
              Read article
            </Link>
          ) : (
            <a
              href={visit}
              target="_blank"
              rel="noreferrer"
              className="hover:text-accent_hover dark:hover:text-accent_primary inline-flex items-center gap-1.5 text-slate-800 transition-colors dark:text-slate-200"
            >
              Visit site
              <ArrowUpRight size={15} strokeWidth={1.5} />
            </a>
          )}

          <div className="flex items-center gap-4">
            {slug && visit && (
              <a
                href={visit}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                Live
                <ArrowUpRight size={14} strokeWidth={1.5} />
              </a>
            )}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <GithubIcon size={15} strokeWidth={1.5} />
                Code
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
