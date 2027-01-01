import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link } from "@tanstack/react-router";
import { Eye, GripVertical, Lock, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectRecord } from "../types";

type ProjectCardContentProps = {
  project: ProjectRecord;
  orderIndex: number;
  selectedStacks: string[];
  canReorder: boolean;
  isOverlay?: boolean;
  dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  onToggleStack: (tech: string) => void;
  onRequestDelete: (project: ProjectRecord) => void;
};

export function ProjectCardContent({
  project,
  orderIndex,
  selectedStacks,
  canReorder,
  isOverlay = false,
  dragHandleProps,
  onToggleStack,
  onRequestDelete,
}: ProjectCardContentProps) {
  const visibleStack = project.techStack.slice(0, 3);
  const hiddenStackCount = project.techStack.length - visibleStack.length;

  return (
    <>
      {/* 16:10 visual thumbnail */}
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        aria-label={`Open details for ${project.title}`}
        className={cn(
          "focus-visible:ring-ring relative block aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07] bg-[#0b0d12] focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset",
          isOverlay && "pointer-events-none",
        )}
      >
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center">
            <Lock
              size={18}
              strokeWidth={1.5}
              className="text-muted-foreground"
            />
            <span className="text-muted-foreground font-mono text-[11px]">
              Private internal project
            </span>
          </div>
        )}
      </Link>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
              <span className="text-primary/80">
                #{String(orderIndex + 1).padStart(2, "0")}
              </span>{" "}
              · {project.category} · {project.year}
            </p>
            <h2 className="text-foreground truncate text-[15px] leading-snug font-medium">
              <Link
                to="/projects/$slug"
                params={{ slug: project.slug }}
                className={cn(
                  "hover:text-primary focus-visible:text-primary transition-colors duration-150 focus-visible:outline-none",
                  isOverlay && "pointer-events-none",
                )}
              >
                {project.title}
              </Link>
            </h2>
          </div>

          {canReorder && (
            <button
              type="button"
              aria-label={`Drag to reorder ${project.title}`}
              title="Drag to reorder"
              {...dragHandleProps}
              className={cn(
                "text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex size-7 shrink-0 touch-none items-center justify-center rounded-md border border-transparent transition-colors duration-150 hover:border-white/10 hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:outline-none",
                isOverlay
                  ? "text-primary border-primary/30 bg-primary/10 cursor-grabbing"
                  : "cursor-grab active:cursor-grabbing",
              )}
            >
              <GripVertical size={15} strokeWidth={1.6} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {visibleStack.map((tech) => {
            const active = selectedStacks.includes(tech);
            return (
              <button
                key={tech}
                type="button"
                onClick={() => onToggleStack(tech)}
                className={cn(
                  "cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors duration-150",
                  active
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white",
                )}
              >
                {tech}
              </button>
            );
          })}
          {hiddenStackCount > 0 && (
            <span className="text-muted-foreground px-1 font-mono text-[11px] tabular-nums">
              +{hiddenStackCount}
            </span>
          )}
        </div>
      </div>

      {/* Card footer actions */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-2.5">
        <Link
          to="/projects/$slug"
          params={{ slug: project.slug }}
          className={cn(
            "hover:text-primary inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors duration-150",
            isOverlay && "pointer-events-none",
          )}
        >
          <Eye size={13} strokeWidth={1.5} />
          <span>View details</span>
        </Link>

        <div className="flex items-center gap-0.5">
          <Button asChild variant="ghost" size="icon" className="size-7">
            <Link
              to="/projects/$slug/edit"
              params={{ slug: project.slug }}
              aria-label={`Edit ${project.title}`}
              title="Edit project"
              className={cn(isOverlay && "pointer-events-none")}
            >
              <Pencil size={14} strokeWidth={1.5} />
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onRequestDelete(project)}
            aria-label={`Delete ${project.title}`}
            title="Delete project"
            className="hover:bg-destructive/15 hover:text-destructive size-7"
          >
            <Trash2 size={14} strokeWidth={1.5} />
          </Button>
        </div>
      </div>
    </>
  );
}

type SortableProjectCardProps = {
  project: ProjectRecord;
  orderIndex: number;
  selectedStacks: string[];
  canReorder: boolean;
  onToggleStack: (tech: string) => void;
  onRequestDelete: (project: ProjectRecord) => void;
};

export function SortableProjectCard({
  project,
  orderIndex,
  selectedStacks,
  canReorder,
  onToggleStack,
  onRequestDelete,
}: SortableProjectCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: project.id,
    disabled: !canReorder,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border bg-white/[0.015] transition-colors duration-150",
        isDragging
          ? "border-primary/45 border-dashed opacity-35"
          : "border-white/[0.08] hover:border-white/16",
      )}
    >
      <ProjectCardContent
        project={project}
        orderIndex={orderIndex}
        selectedStacks={selectedStacks}
        canReorder={canReorder}
        dragHandleProps={{ ...attributes, ...listeners }}
        onToggleStack={onToggleStack}
        onRequestDelete={onRequestDelete}
      />
    </article>
  );
}
