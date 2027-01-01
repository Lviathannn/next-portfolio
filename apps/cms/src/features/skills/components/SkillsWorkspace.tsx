import { useMemo, useState } from "react";
import {
  Code2,
  Filter,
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
import { cn } from "@/lib/utils";
import { useDeleteSkillMutation, useSkillsQuery } from "../skills-store";
import { SKILL_TYPES, type SkillRecord, type SkillType } from "../types";
import { SkillFormDialog } from "./SkillFormDialog";

type TypeFilter = "all" | SkillType;

const FILTER_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...SKILL_TYPES.map((type) => ({ value: type, label: type })),
];

function filterSkills(
  skills: SkillRecord[],
  filters: { search: string; type: TypeFilter },
): SkillRecord[] {
  const query = filters.search.trim().toLowerCase();

  return skills.filter((skill) => {
    if (filters.type !== "all" && skill.type !== filters.type) {
      return false;
    }

    if (!query) return true;

    return (
      skill.name.toLowerCase().includes(query) ||
      skill.type.toLowerCase().includes(query)
    );
  });
}

export function SkillsWorkspace() {
  const { data: skills = [], isPending } = useSkillsQuery();
  const deleteMutation = useDeleteSkillMutation();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  // Create / Edit & Delete modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null>(null);
  const [pendingDeleteSkill, setPendingDeleteSkill] =
    useState<SkillRecord | null>(null);

  // Mobile filter drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftType, setDraftType] = useState<TypeFilter>("all");

  const countsByType = useMemo(() => {
    const counts: Record<TypeFilter, number> = {
      all: skills.length,
      Language: 0,
      Libraries: 0,
      Tools: 0,
    };
    for (const skill of skills) {
      counts[skill.type] += 1;
    }
    return counts;
  }, [skills]);

  const filteredSkills = useMemo(
    () => filterSkills(skills, { search, type: typeFilter }),
    [skills, search, typeFilter],
  );

  const draftMatchCount = useMemo(
    () => filterSkills(skills, { search, type: draftType }).length,
    [skills, search, draftType],
  );

  const activeFilterCount = typeFilter !== "all" ? 1 : 0;
  const hasActiveFilters = search.trim().length > 0 || activeFilterCount > 0;

  const handleOpenCreate = () => {
    setEditingSkill(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (skill: SkillRecord) => {
    setEditingSkill(skill);
    setFormOpen(true);
  };

  const handleOpenDrawer = () => {
    setDraftType(typeFilter);
    setDrawerOpen(true);
  };

  const handleApplyDrawer = () => {
    setTypeFilter(draftType);
    setDrawerOpen(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("all");
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteSkill) return;
    const target = pendingDeleteSkill;
    deleteMutation.mutate(target.id, {
      onSuccess: () => {
        setPendingDeleteSkill(null);
        toast.success("Skill deleted", {
          description: `${target.name} removed from skills catalog`,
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
        icon={Code2}
        title="Skills"
        subtitle="Manage languages, libraries, and tools displayed on /skills and the homepage stats grid"
        actions={
          <Button
            type="button"
            size="lg"
            onClick={handleOpenCreate}
            className="hidden lg:inline-flex"
          >
            <Plus size={16} strokeWidth={1.75} />
            <span>Add Skill</span>
          </Button>
        }
      />

      {/* Search + Category filter toolbar */}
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
              placeholder="Search skills"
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

          {/* Mobile: Filter + Add icon buttons */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenDrawer}
            aria-label="Filter skills"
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

          <Button
            type="button"
            size="icon"
            onClick={handleOpenCreate}
            aria-label="Add Skill"
            title="Add Skill"
            className="size-9 shrink-0 lg:hidden"
          >
            <Plus size={16} strokeWidth={1.75} />
          </Button>

          {/* Desktop: segmented category tabs */}
          <div className="hidden items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0d12] p-1 lg:inline-flex">
            {FILTER_OPTIONS.map((option) => {
              const active = typeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTypeFilter(option.value)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150",
                    active
                      ? "text-foreground bg-white/[0.08]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{option.label}</span>
                  <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
                    {countsByType[option.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiet results count + active filter pill + reset */}
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            Showing {filteredSkills.length} of {skills.length}{" "}
            {skills.length === 1 ? "skill" : "skills"}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {typeFilter !== "all" && (
              <button
                type="button"
                onClick={() => setTypeFilter("all")}
                className="border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors lg:hidden"
              >
                <span>{typeFilter}</span>
                <X size={11} strokeWidth={1.75} />
              </button>
            )}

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
        </div>
      </div>

      {/* Skills grid */}
      {filteredSkills.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No matching skills
          </p>
          <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
            Adjust your search or category filter, or add a new skill entry.
          </p>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="mt-1"
            >
              Clear filters
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleOpenCreate}
              className="mt-1"
            >
              <Plus size={14} strokeWidth={1.75} />
              <span>Add Skill</span>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSkills.map((skill) => (
            <article
              key={skill.id}
              className="group flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-white/[0.015] p-3.5 transition-colors duration-150 hover:border-white/15 hover:bg-white/[0.025]"
            >
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#0b0d12] p-2.5">
                <img
                  src={skill.image}
                  alt={skill.name}
                  loading="lazy"
                  className="size-full object-contain transition-transform duration-150 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <h2 className="text-foreground truncate text-sm font-medium">
                  {skill.name}
                </h2>
                <p className="text-muted-foreground font-mono text-xs">
                  {skill.type}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleOpenEdit(skill)}
                  aria-label={`Edit ${skill.name}`}
                  title="Edit skill"
                  className="size-8"
                >
                  <Pencil size={14} strokeWidth={1.5} />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setPendingDeleteSkill(skill)}
                  aria-label={`Delete ${skill.name}`}
                  title="Delete skill"
                  className="hover:bg-destructive/15 hover:text-destructive size-8"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </Button>
              </div>
            </article>
          ))}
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
              <DrawerTitle>Filter skills</DrawerTitle>
              <DrawerDescription className="sr-only">
                Filter skills by category type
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

          <div className="space-y-3 px-5 py-4">
            <p className="text-muted-foreground text-xs font-medium">Type</p>
            <div className="flex flex-wrap gap-2">
              {FILTER_OPTIONS.map((option) => {
                const active = draftType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraftType(option.value)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors duration-150",
                      active
                        ? "border-primary/50 bg-primary/12 text-primary font-medium"
                        : "border-white/10 bg-[#0b0d12] text-slate-300 hover:border-white/20 hover:text-white",
                    )}
                  >
                    <span>{option.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-75">
                      {countsByType[option.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <DrawerFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={draftType === "all"}
              onClick={() => setDraftType("all")}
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
              {draftMatchCount === 1 ? "skill" : "skills"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Create / Edit Skill modal */}
      <SkillFormDialog
        open={formOpen}
        skill={editingSkill}
        onOpenChange={setFormOpen}
      />

      {/* Delete confirmation modal */}
      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteSkill)}
        title="Delete skill"
        description="This removes the skill from /skills and the homepage tech stack card."
        confirmLabel="Delete skill"
        isPending={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteSkill(null);
        }}
        onConfirm={handleConfirmDelete}
        preview={
          pendingDeleteSkill && (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0b0d12] p-3">
              <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03] p-2">
                <img
                  src={pendingDeleteSkill.image}
                  alt={pendingDeleteSkill.name}
                  className="size-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-foreground truncate text-sm font-medium">
                  {pendingDeleteSkill.name}
                </p>
                <p className="text-muted-foreground font-mono text-xs">
                  {pendingDeleteSkill.type}
                </p>
              </div>
            </div>
          )
        }
      />
    </section>
  );
}
