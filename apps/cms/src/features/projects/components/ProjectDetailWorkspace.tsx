import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Lock,
  Pencil,
} from "lucide-react";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProjectsQuery } from "../projects-store";

type ProjectDetailWorkspaceProps = {
  slug: string;
};

function formatDisplayHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

export function ProjectDetailWorkspace({ slug }: ProjectDetailWorkspaceProps) {
  const { data: projects = [], isPending } = useProjectsQuery();
  const project = projects.find((item) => item.slug === slug);
  const [activeSlide, setActiveSlide] = useState(0);

  if (isPending) {
    return <PageLoadingSkeleton />;
  }

  if (!project) {
    return (
      <section className="space-y-6">
        <PageHeader
          icon={FolderKanban}
          title="Project not found"
          subtitle="The requested project does not exist in your catalog"
          actions={
            <Button asChild variant="outline" size="lg">
              <Link to="/projects">
                <ArrowLeft size={16} strokeWidth={1.75} />
                <span>Back to Projects</span>
              </Link>
            </Button>
          }
        />

        <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No project matched "{slug}"
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Return to the projects catalog to pick an existing entry.
          </p>
        </div>
      </section>
    );
  }

  const gallery =
    project.images.length > 0
      ? project.images
      : project.thumbnail
        ? [project.thumbnail]
        : [];
  const safeIndex =
    gallery.length > 0 ? Math.min(activeSlide, gallery.length - 1) : 0;
  const currentImage = gallery[safeIndex] ?? null;

  return (
    <section className="space-y-6">
      <PageHeader
        icon={FolderKanban}
        title={project.title}
        subtitle={`${project.category} · ${project.year} · ${project.role} · ${project.readTime}`}
        actions={
          <div className="flex items-center gap-2.5">
            <Button asChild variant="outline" size="lg">
              <Link to="/projects">
                <ArrowLeft size={16} strokeWidth={1.75} />
                <span>Back</span>
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link to="/projects/$slug/edit" params={{ slug: project.slug }}>
                <Pencil size={15} strokeWidth={1.75} />
                <span>Edit Project</span>
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main column: Gallery Carousel + Summary Copy + WYSIWYG Content */}
        <div className="space-y-6 lg:col-span-8">
          {/* Gallery preview */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0d12]">
              {currentImage ? (
                <>
                  <img
                    src={currentImage}
                    alt={`${project.title} — slide ${safeIndex + 1}`}
                    className="h-full w-full object-cover object-top"
                  />

                  {gallery.length > 1 && (
                    <>
                      <span className="bg-background/80 text-foreground absolute top-3 right-3 rounded-md border border-white/10 px-2 py-0.5 font-mono text-[11px] tabular-nums backdrop-blur-sm">
                        {String(safeIndex + 1).padStart(2, "0")} /{" "}
                        {String(gallery.length).padStart(2, "0")}
                      </span>

                      <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Previous image"
                          onClick={() =>
                            setActiveSlide((prev) =>
                              prev <= 0 ? gallery.length - 1 : prev - 1,
                            )
                          }
                          className="bg-background/80 hover:bg-background text-foreground flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 backdrop-blur-sm transition-colors"
                        >
                          <ChevronLeft size={15} strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          onClick={() =>
                            setActiveSlide((prev) =>
                              prev >= gallery.length - 1 ? 0 : prev + 1,
                            )
                          }
                          className="bg-background/80 hover:bg-background text-foreground flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 backdrop-blur-sm transition-colors"
                        >
                          <ChevronRight size={15} strokeWidth={1.75} />
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
                  <Lock
                    size={22}
                    strokeWidth={1.5}
                    className="text-muted-foreground"
                  />
                  <span className="text-muted-foreground font-mono text-xs">
                    Private internal project
                  </span>
                </div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={cn(
                      "relative aspect-[16/10] w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-opacity",
                      idx === safeIndex
                        ? "border-primary opacity-100"
                        : "border-white/10 opacity-55 hover:opacity-85",
                    )}
                  >
                    <img
                      src={imgUrl}
                      alt={`${project.title} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Subtitle & Short description */}
          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 sm:p-6">
            <div>
              <p className="text-muted-foreground font-mono text-[11px]">
                Subtitle
              </p>
              <p className="text-foreground mt-1 text-sm leading-relaxed font-medium">
                {project.subtitle}
              </p>
            </div>
            <div className="border-t border-white/[0.07] pt-3">
              <p className="text-muted-foreground font-mono text-[11px]">
                Card &amp; SEO description
              </p>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {project.description}
              </p>
            </div>
          </div>

          {/* WYSIWYG Content */}
          <div className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
              <h2 className="text-foreground text-sm font-medium">
                Content (WYSIWYG)
              </h2>
              <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
                <Clock size={13} strokeWidth={1.5} />
                {project.readTime}
              </span>
            </div>

            <div
              className="text-sm leading-relaxed text-slate-300 [&_code]:rounded [&_code]:border [&_code]:border-white/[0.08] [&_code]:bg-white/[0.04] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-slate-200 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-medium [&_h2]:tracking-[-0.01em] [&_h2]:text-slate-100 [&_h2:first-child]:mt-0 [&_li]:pl-1 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_strong]:font-medium [&_strong]:text-slate-100 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: project.contentHtml }}
            />
          </div>
        </div>

        {/* Metadata sidebar */}
        <aside className="rounded-xl border border-white/[0.08] bg-white/[0.015] lg:sticky lg:top-20 lg:col-span-4">
          <div className="border-b border-white/[0.07] px-5 py-3.5">
            <h2 className="text-foreground text-sm font-medium">
              Project details
            </h2>
          </div>

          <dl className="divide-y divide-white/[0.07] px-5">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground text-xs">Category</dt>
              <dd className="text-foreground text-xs font-medium">
                {project.category}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground text-xs">Year</dt>
              <dd className="text-foreground font-mono text-xs tabular-nums">
                {project.year}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground text-xs">Role</dt>
              <dd className="text-foreground text-right text-xs font-medium">
                {project.role}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground text-xs">Read time</dt>
              <dd className="text-foreground font-mono text-xs tabular-nums">
                {project.readTime}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground text-xs">Gallery slides</dt>
              <dd className="text-foreground font-mono text-xs tabular-nums">
                {String(gallery.length).padStart(2, "0")}
              </dd>
            </div>

            <div className="space-y-1.5 py-3.5">
              <dt className="text-muted-foreground text-xs">Live URL</dt>
              <dd>
                {project.url ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary inline-flex max-w-full items-center gap-1.5 font-mono text-xs underline-offset-4 hover:underline"
                  >
                    <ExternalLink
                      size={13}
                      strokeWidth={1.5}
                      className="shrink-0"
                    />
                    <span className="truncate">
                      {formatDisplayHost(project.url)}
                    </span>
                  </a>
                ) : (
                  <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                    <Lock size={12} strokeWidth={1.5} />
                    Private
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-1.5 py-3.5">
              <dt className="text-muted-foreground text-xs">Repository URL</dt>
              <dd>
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-foreground hover:text-primary inline-flex max-w-full items-center gap-1.5 font-mono text-xs transition-colors"
                  >
                    <GitBranch
                      size={13}
                      strokeWidth={1.5}
                      className="shrink-0"
                    />
                    <span className="truncate">
                      {project.repoUrl.replace(/^https?:\/\/(www\.)?/, "")}
                    </span>
                  </a>
                ) : (
                  <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                    <Lock size={12} strokeWidth={1.5} />
                    Private
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-2.5 py-4">
              <dt className="text-muted-foreground text-xs">Tech stack</dt>
              <dd className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
