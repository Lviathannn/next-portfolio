import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  Eye,
  Filter,
  FolderKanban,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useDeleteProjectMutation, useProjectsQuery } from "../projects-store";
import { PROJECT_CATEGORIES, type ProjectRecord } from "../types";

type FilterSelectProps = {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
};

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  options,
  className,
}: FilterSelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="text-foreground focus-visible:border-primary focus-visible:ring-ring/25 h-9 w-full cursor-pointer appearance-none rounded-lg border border-white/12 bg-[#0b0d12] pr-8 pl-3 text-xs transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[#11131a] text-slate-100"
          >
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2"
      />
    </div>
  );
}

type TechStackMultiFilterProps = {
  options: string[];
  selected: string[];
  onToggle: (tech: string) => void;
  onClear: () => void;
  className?: string;
};

function TechStackMultiFilter({
  options,
  selected,
  onToggle,
  onClear,
  className,
}: TechStackMultiFilterProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filteredOptions = query.trim()
    ? options.filter((tech) =>
        tech.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : options;

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Filter by tech stack"
          className={cn(
            "focus-visible:border-primary focus-visible:ring-ring/25 flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-[#0b0d12] px-3 text-xs transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none",
            selected.length > 0
              ? "border-primary/40 text-foreground"
              : "text-foreground border-white/12",
            className,
          )}
        >
          <span className="truncate">
            {selected.length === 0
              ? "Tech stack"
              : selected.length === 1
                ? selected[0]
                : `Tech stack (${selected.length})`}
          </span>
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-muted-foreground shrink-0"
          />
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-60 p-1.5">
        <div className="bg-background/70 mb-1.5 flex items-center gap-2 rounded-lg border border-white/10 px-2.5 py-1.5">
          <Search
            size={13}
            strokeWidth={1.5}
            className="text-muted-foreground shrink-0"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter stack"
            className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <ul className="max-h-56 space-y-0.5 overflow-y-auto">
          {filteredOptions.length === 0 ? (
            <li className="text-muted-foreground px-2.5 py-2 text-xs">
              No matching stack
            </li>
          ) : (
            filteredOptions.map((tech) => {
              const isSelected = selected.includes(tech);
              return (
                <li key={tech}>
                  <button
                    type="button"
                    onClick={() => onToggle(tech)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors duration-100",
                      isSelected
                        ? "text-foreground bg-white/[0.08]"
                        : "hover:text-foreground text-slate-300 hover:bg-white/[0.05]",
                    )}
                  >
                    <span className="truncate font-mono">{tech}</span>
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded border",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-white/20 bg-transparent",
                      )}
                    >
                      {isSelected && <Check size={11} strokeWidth={2.5} />}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        {selected.length > 0 && (
          <div className="mt-1.5 border-t border-white/[0.07] pt-1.5">
            <button
              type="button"
              onClick={onClear}
              className="text-muted-foreground hover:text-foreground w-full cursor-pointer rounded-md px-2 py-1 text-center text-xs transition-colors hover:bg-white/[0.05]"
            >
              Clear selection ({selected.length})
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function filterProjectList(
  projects: ProjectRecord[],
  filters: {
    search: string;
    category: string;
    year: string;
    stacks: string[];
  },
): ProjectRecord[] {
  const query = filters.search.trim().toLowerCase();

  return projects.filter((project) => {
    if (filters.category !== "all" && project.category !== filters.category) {
      return false;
    }

    if (filters.year !== "all" && project.year !== filters.year) {
      return false;
    }

    if (
      filters.stacks.length > 0 &&
      !filters.stacks.every((tech) => project.techStack.includes(tech))
    ) {
      return false;
    }

    if (!query) return true;

    return (
      project.title.toLowerCase().includes(query) ||
      project.category.toLowerCase().includes(query) ||
      project.year.includes(query) ||
      project.techStack.some((tech) => tech.toLowerCase().includes(query))
    );
  });
}

export function ProjectsWorkspace() {
  const { data: projects = [], isPending } = useProjectsQuery();
  const deleteProjectMutation = useDeleteProjectMutation();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [selectedStacks, setSelectedStacks] = useState<string[]>([]);
  const [pendingDeleteProject, setPendingDeleteProject] =
    useState<ProjectRecord | null>(null);

  // Mobile filter drawer state (uses draft state applied on "Apply")
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState("all");
  const [draftYear, setDraftYear] = useState("all");
  const [draftStacks, setDraftStacks] = useState<string[]>([]);
  const [drawerStackQuery, setDrawerStackQuery] = useState("");

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "All categories" },
      ...PROJECT_CATEGORIES.map((category) => ({
        value: category,
        label: category,
      })),
    ],
    [],
  );

  const years = useMemo(
    () =>
      Array.from(new Set(projects.map((p) => p.year))).sort(
        (a, b) => Number(b) - Number(a),
      ),
    [projects],
  );

  const yearOptions = useMemo(
    () => [
      { value: "all", label: "All years" },
      ...years.map((year) => ({ value: year, label: year })),
    ],
    [years],
  );

  const stackOptions = useMemo(
    () =>
      Array.from(new Set(projects.flatMap((p) => p.techStack))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [projects],
  );

  const toggleStack = (tech: string) => {
    setSelectedStacks((prev) =>
      prev.includes(tech)
        ? prev.filter((item) => item !== tech)
        : [...prev, tech],
    );
  };

  const toggleDraftStack = (tech: string) => {
    setDraftStacks((prev) =>
      prev.includes(tech)
        ? prev.filter((item) => item !== tech)
        : [...prev, tech],
    );
  };

  const activeFilterCount =
    (categoryFilter !== "all" ? 1 : 0) +
    (yearFilter !== "all" ? 1 : 0) +
    selectedStacks.length;

  const hasActiveFilters = search.trim().length > 0 || activeFilterCount > 0;

  const filteredProjects = useMemo(
    () =>
      filterProjectList(projects, {
        search,
        category: categoryFilter,
        year: yearFilter,
        stacks: selectedStacks,
      }),
    [projects, search, categoryFilter, yearFilter, selectedStacks],
  );

  const draftMatchCount = useMemo(
    () =>
      filterProjectList(projects, {
        search,
        category: draftCategory,
        year: draftYear,
        stacks: draftStacks,
      }).length,
    [projects, search, draftCategory, draftYear, draftStacks],
  );

  const filteredDrawerStacks = useMemo(() => {
    const q = drawerStackQuery.trim().toLowerCase();
    if (!q) return stackOptions;
    return stackOptions.filter((tech) => tech.toLowerCase().includes(q));
  }, [stackOptions, drawerStackQuery]);

  const handleOpenMobileDrawer = () => {
    setDraftCategory(categoryFilter);
    setDraftYear(yearFilter);
    setDraftStacks(selectedStacks);
    setDrawerStackQuery("");
    setDrawerOpen(true);
  };

  const handleApplyDrawer = () => {
    setCategoryFilter(draftCategory);
    setYearFilter(draftYear);
    setSelectedStacks(draftStacks);
    setDrawerOpen(false);
  };

  const handleResetDrawer = () => {
    setDraftCategory("all");
    setDraftYear("all");
    setDraftStacks([]);
    setDrawerStackQuery("");
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setYearFilter("all");
    setSelectedStacks([]);
  };

  const handleConfirmDeleteProject = () => {
    if (!pendingDeleteProject) return;
    const target = pendingDeleteProject;
    deleteProjectMutation.mutate(target.id, {
      onSuccess: () => {
        setPendingDeleteProject(null);
        toast.success("Project deleted", {
          description: `${target.title} removed from projects catalog`,
        });
      },
    });
  };

  if (isPending) {
    return <PageLoadingSkeleton />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        icon={FolderKanban}
        title="Projects"
        subtitle="Manage portfolio case studies, tech stack tags, and WYSIWYG articles"
        actions={
          <Button asChild size="lg" className="hidden lg:inline-flex">
            <Link to="/projects/new">
              <Plus size={16} strokeWidth={1.75} />
              <span>Add Project</span>
            </Link>
          </Button>
        }
      />

      {/* Filter toolbar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2.5">
          <div className="relative flex-1 lg:w-lg lg:flex-none">
            <Search
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            />
            <Input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects"
              className="h-9 pr-8 pl-9 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded transition-colors"
              >
                <X size={13} strokeWidth={1.75} />
              </button>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenMobileDrawer}
            aria-label="Filter projects"
            className={cn(
              "h-9 shrink-0 px-3 text-xs lg:hidden",
              activeFilterCount > 0 &&
                "border-primary/40 bg-primary/6 text-foreground",
            )}
          >
            <Filter size={14} strokeWidth={1.5} />
            {activeFilterCount > 0 && (
              <span className="bg-primary text-primary-foreground inline-flex size-4 items-center justify-center rounded-full font-mono text-[10px] font-medium tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Button asChild size="icon" className="size-9 shrink-0 lg:hidden">
            <Link
              to="/projects/new"
              aria-label="Add Project"
              title="Add Project"
            >
              <Plus size={16} strokeWidth={1.75} />
            </Link>
          </Button>

          {/* Desktop: inline filters */}
          <div className="hidden lg:flex lg:items-center lg:gap-2">
            <FilterSelect
              ariaLabel="Filter by category"
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={categoryOptions}
              className="w-36"
            />

            <FilterSelect
              ariaLabel="Filter by year"
              value={yearFilter}
              onChange={setYearFilter}
              options={yearOptions}
              className="w-28"
            />

            <TechStackMultiFilter
              options={stackOptions}
              selected={selectedStacks}
              onToggle={toggleStack}
              onClear={() => setSelectedStacks([])}
              className="w-40"
            />
          </div>
        </div>

        {/* Quiet count + active filter pills + reset */}
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            Showing {filteredProjects.length} of {projects.length}{" "}
            {projects.length === 1 ? "project" : "projects"}
          </p>

          {(activeFilterCount > 0 || hasActiveFilters) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {categoryFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className="border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors lg:hidden"
                >
                  <span>{categoryFilter}</span>
                  <X size={11} strokeWidth={1.75} />
                </button>
              )}

              {yearFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setYearFilter("all")}
                  className="border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors lg:hidden"
                >
                  <span>{yearFilter}</span>
                  <X size={11} strokeWidth={1.75} />
                </button>
              )}

              {selectedStacks.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => toggleStack(tech)}
                  className="border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors"
                >
                  <span>{tech}</span>
                  <X size={11} strokeWidth={1.75} />
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-muted-foreground hover:text-foreground inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md px-2 font-mono text-[11px] transition-colors hover:bg-white/[0.05]"
                >
                  <RotateCcw size={12} strokeWidth={1.5} />
                  <span>Reset filters</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Project cards grid */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No matching projects
          </p>
          <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
            Adjust your search query or filter selections to view more entries.
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="mt-1"
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const visibleStack = project.techStack.slice(0, 3);
            const hiddenStackCount =
              project.techStack.length - visibleStack.length;

            return (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015] transition-colors duration-150 hover:border-white/16"
              >
                {/* 16:10 visual thumbnail */}
                <Link
                  to="/projects/$slug"
                  params={{ slug: project.slug }}
                  aria-label={`Open details for ${project.title}`}
                  className="focus-visible:ring-ring relative block aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07] bg-[#0b0d12] focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                >
                  {project.thumbnail ? (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      loading="lazy"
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
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                      {project.category} · {project.year}
                    </p>
                    <h2 className="text-foreground truncate text-[15px] leading-snug font-medium">
                      <Link
                        to="/projects/$slug"
                        params={{ slug: project.slug }}
                        className="hover:text-primary focus-visible:text-primary transition-colors duration-150 focus-visible:outline-none"
                      >
                        {project.title}
                      </Link>
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {visibleStack.map((tech) => {
                      const active = selectedStacks.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleStack(tech)}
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
                    className="hover:text-primary inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors duration-150"
                  >
                    <Eye size={13} strokeWidth={1.5} />
                    <span>View details</span>
                  </Link>

                  <div className="flex items-center gap-0.5">
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className="size-7"
                    >
                      <Link
                        to="/projects/$slug/edit"
                        params={{ slug: project.slug }}
                        aria-label={`Edit ${project.title}`}
                        title="Edit project"
                      >
                        <Pencil size={14} strokeWidth={1.5} />
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setPendingDeleteProject(project)}
                      aria-label={`Delete ${project.title}`}
                      title="Delete project"
                      className="hover:bg-destructive/15 hover:text-destructive size-7"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mobile filter drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                size={16}
                strokeWidth={1.5}
                className="text-primary"
              />
              <DrawerTitle>Filter projects</DrawerTitle>
              <DrawerDescription className="sr-only">
                Filter projects by category, year, and tech stack
              </DrawerDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close filters"
              className="size-8"
            >
              <X size={16} strokeWidth={1.5} />
            </Button>
          </DrawerHeader>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Category */}
            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                Category
              </p>
              <div className="flex flex-wrap gap-2">
                {categoryOptions.map((option) => {
                  const active = draftCategory === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraftCategory(option.value)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-1.5 text-xs transition-colors duration-150",
                        active
                          ? "border-primary/50 bg-primary/12 text-primary font-medium"
                          : "border-white/10 bg-[#0b0d12] text-slate-300 hover:border-white/20 hover:text-white",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Year */}
            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">Year</p>
              <div className="flex flex-wrap gap-2">
                {yearOptions.map((option) => {
                  const active = draftYear === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraftYear(option.value)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs tabular-nums transition-colors duration-150",
                        active
                          ? "border-primary/50 bg-primary/12 text-primary font-medium"
                          : "border-white/10 bg-[#0b0d12] text-slate-300 hover:border-white/20 hover:text-white",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tech stack (multiple) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground text-xs font-medium">
                  Tech stack
                </p>
                {draftStacks.length > 0 && (
                  <span className="text-primary font-mono text-[11px] tabular-nums">
                    {draftStacks.length} selected
                  </span>
                )}
              </div>

              <div className="relative">
                <Search
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
                />
                <Input
                  type="text"
                  value={drawerStackQuery}
                  onChange={(event) => setDrawerStackQuery(event.target.value)}
                  placeholder="Search tech stack"
                  className="h-9 pl-9 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {filteredDrawerStacks.length === 0 ? (
                  <p className="text-muted-foreground py-2 text-xs">
                    No matching stack
                  </p>
                ) : (
                  filteredDrawerStacks.map((tech) => {
                    const active = draftStacks.includes(tech);
                    return (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => toggleDraftStack(tech)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors duration-150",
                          active
                            ? "border-primary/50 bg-primary/12 text-primary font-medium"
                            : "border-white/10 bg-[#0b0d12] text-slate-300 hover:border-white/20 hover:text-white",
                        )}
                      >
                        {active && <Check size={12} strokeWidth={2.25} />}
                        <span>{tech}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <DrawerFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={
                draftCategory === "all" &&
                draftYear === "all" &&
                draftStacks.length === 0
              }
              onClick={handleResetDrawer}
              className="h-9 px-3.5"
            >
              <RotateCcw size={13} strokeWidth={1.5} />
              <span>Reset</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleApplyDrawer}
              className="h-9 flex-1 sm:flex-none sm:px-5"
            >
              Show {draftMatchCount}{" "}
              {draftMatchCount === 1 ? "project" : "projects"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteProject)}
        title="Delete project"
        description="This removes the project entry and its WYSIWYG case study from your catalog."
        confirmLabel="Delete project"
        isPending={deleteProjectMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteProject(null);
        }}
        onConfirm={handleConfirmDeleteProject}
        preview={
          pendingDeleteProject && (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0b0d12] p-3">
              <div className="flex aspect-[16/10] w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03]">
                {pendingDeleteProject.thumbnail ? (
                  <img
                    src={pendingDeleteProject.thumbnail}
                    alt={pendingDeleteProject.title}
                    className="size-full object-cover object-top"
                  />
                ) : (
                  <Lock
                    size={15}
                    strokeWidth={1.5}
                    className="text-muted-foreground"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-foreground truncate text-sm font-medium">
                  {pendingDeleteProject.title}
                </p>
                <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                  {pendingDeleteProject.category} · {pendingDeleteProject.year}
                </p>
              </div>
            </div>
          )
        }
      />
    </section>
  );
}
