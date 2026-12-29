import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Eye,
  Filter,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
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
import {
  useDeleteTerminalCommandMutation,
  useTerminalCommandsQuery,
  useToggleTerminalCommandMutation,
} from "../terminal-store";
import {
  getBoundSourceLabel,
  getOutputTypeLabel,
  TERMINAL_OUTPUT_TYPE_OPTIONS,
  type TerminalCommandRecord,
} from "../types";
import { TerminalDetailModal } from "./TerminalDetailModal";

type StatusFilter = "all" | "active" | "hidden";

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

function filterCommands(
  commands: TerminalCommandRecord[],
  filters: {
    search: string;
    outputType: string;
    status: StatusFilter;
  },
): TerminalCommandRecord[] {
  const query = filters.search.trim().toLowerCase();

  return commands.filter((item) => {
    if (
      filters.outputType !== "all" &&
      item.outputType !== filters.outputType
    ) {
      return false;
    }

    if (filters.status === "active" && !item.enabled) return false;
    if (filters.status === "hidden" && item.enabled) return false;

    if (!query) return true;

    return (
      item.command.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.aliases.some((alias) => alias.toLowerCase().includes(query))
    );
  });
}

export function TerminalWorkspace() {
  const { data: commands = [] } = useTerminalCommandsQuery();
  const toggleMutation = useToggleTerminalCommandMutation();
  const deleteMutation = useDeleteTerminalCommandMutation();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [detailCommand, setDetailCommand] =
    useState<TerminalCommandRecord | null>(null);

  // Mobile filter drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftType, setDraftType] = useState("all");
  const [draftStatus, setDraftStatus] = useState<StatusFilter>("all");

  const typeOptions = useMemo(
    () => [
      { value: "all", label: "All templates" },
      ...TERMINAL_OUTPUT_TYPE_OPTIONS.map((opt) => ({
        value: opt.value,
        label: opt.label,
      })),
    ],
    [],
  );

  const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All status" },
    { value: "active", label: "Active" },
    { value: "hidden", label: "Hidden" },
  ];

  const activeFilterCount =
    (typeFilter !== "all" ? 1 : 0) + (statusFilter !== "all" ? 1 : 0);

  const hasActiveFilters = search.trim().length > 0 || activeFilterCount > 0;

  const filteredCommands = useMemo(
    () =>
      filterCommands(commands, {
        search,
        outputType: typeFilter,
        status: statusFilter,
      }),
    [commands, search, typeFilter, statusFilter],
  );

  const draftMatchCount = useMemo(
    () =>
      filterCommands(commands, {
        search,
        outputType: draftType,
        status: draftStatus,
      }).length,
    [commands, search, draftType, draftStatus],
  );

  const handleOpenDrawer = () => {
    setDraftType(typeFilter);
    setDraftStatus(statusFilter);
    setDrawerOpen(true);
  };

  const handleApplyDrawer = () => {
    setTypeFilter(draftType);
    setStatusFilter(draftStatus);
    setDrawerOpen(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("all");
  };

  const handleToggleEnabled = (item: TerminalCommandRecord) => {
    toggleMutation.mutate(item.id, {
      onSuccess: (updated) => {
        toast.success(updated.enabled ? "Command enabled" : "Command hidden", {
          description: `$ ${updated.command} is now ${updated.enabled ? "available in terminal" : "hidden from terminal"}`,
        });
      },
    });
  };

  const handleDelete = (item: TerminalCommandRecord) => {
    deleteMutation.mutate(item.id, {
      onSuccess: () => {
        if (detailCommand?.id === item.id) {
          setDetailCommand(null);
        }
        toast.success("Command removed", {
          description: `$ ${item.command} removed from terminal registry`,
        });
      },
    });
  };

  const activeCount = commands.filter((c) => c.enabled).length;

  return (
    <section className="space-y-6">
      <PageHeader
        icon={Terminal}
        title="Terminal"
        subtitle="Manage interactive CLI commands, aliases, and output templates for the portfolio terminal"
        actions={
          <Button asChild size="lg" className="hidden lg:inline-flex">
            <Link to="/terminal/new">
              <Plus size={16} strokeWidth={1.75} />
              <span>Add Command</span>
            </Link>
          </Button>
        }
      />

      {/* Filter toolbar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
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
              placeholder="Search commands or aliases"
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
            aria-label="Filter commands"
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
              to="/terminal/new"
              aria-label="Add Command"
              title="Add Command"
            >
              <Plus size={16} strokeWidth={1.75} />
            </Link>
          </Button>

          {/* Desktop: inline filters */}
          <div className="hidden lg:flex lg:items-center lg:gap-2">
            <FilterSelect
              ariaLabel="Filter by template"
              value={typeFilter}
              onChange={setTypeFilter}
              options={typeOptions}
              className="w-40"
            />

            <FilterSelect
              ariaLabel="Filter by status"
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as StatusFilter)}
              options={statusOptions}
              className="w-32"
            />

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-9 px-2.5 text-xs"
              >
                <RotateCcw size={13} strokeWidth={1.5} />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>

        {/* Quiet status count */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            Showing {filteredCommands.length} of {commands.length} commands ·{" "}
            {activeCount} active
          </p>

          <p className="text-muted-foreground/80 hidden font-mono text-[11px] sm:block">
            Built-in: <span className="text-slate-300">help</span>,{" "}
            <span className="text-slate-300">clear</span>
          </p>
        </div>
      </div>

      {/* Command list */}
      {filteredCommands.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No matching commands
          </p>
          <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
            Adjust your search query or filter selections to view more commands.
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
        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015]">
          {filteredCommands.map((item) => {
            const templateLabel =
              item.outputType === "bound"
                ? `Bound · ${getBoundSourceLabel(item.boundSource)}`
                : getOutputTypeLabel(item.outputType);

            return (
              <article
                key={item.id}
                className="group flex items-center gap-4 px-4 py-3.5 transition-colors duration-150 hover:bg-white/[0.02] sm:px-5"
              >
                {/* Command + description + aliases */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <button
                      type="button"
                      onClick={() => setDetailCommand(item)}
                      className="focus-visible:ring-ring group/cmd inline-flex cursor-pointer items-center gap-1.5 rounded font-mono text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <span className="text-primary">$</span>
                      <span
                        className={cn(
                          "transition-colors duration-150",
                          item.enabled
                            ? "text-foreground group-hover/cmd:text-primary"
                            : "text-muted-foreground line-through",
                        )}
                      >
                        {item.command}
                      </span>
                    </button>

                    <span className="text-muted-foreground rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px]">
                      {templateLabel}
                    </span>

                    {item.aliases.length > 0 && (
                      <span className="text-muted-foreground hidden font-mono text-[11px] sm:inline">
                        alias: {item.aliases.join(", ")}
                      </span>
                    )}
                  </div>

                  <p className="text-muted-foreground truncate text-xs sm:text-sm">
                    {item.description}
                  </p>
                </div>

                {/* Status dot + minimal actions */}
                <div className="flex shrink-0 items-center gap-1">
                  <span
                    className="text-muted-foreground mr-2 hidden items-center gap-1.5 font-mono text-[11px] md:inline-flex"
                    title={item.enabled ? "Active in terminal" : "Hidden"}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        item.enabled ? "bg-primary" : "bg-slate-600",
                      )}
                    />
                    {item.enabled ? "Active" : "Hidden"}
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggleEnabled(item)}
                    aria-label={
                      item.enabled
                        ? `Hide ${item.command}`
                        : `Enable ${item.command}`
                    }
                    title={item.enabled ? "Hide command" : "Enable command"}
                    className={cn(
                      "size-8",
                      item.enabled
                        ? "text-primary hover:text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    <Power size={15} strokeWidth={1.5} />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setDetailCommand(item)}
                    aria-label={`Preview ${item.command}`}
                    title="Preview output"
                    className="size-8"
                  >
                    <Eye size={15} strokeWidth={1.5} />
                  </Button>

                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    className="size-8"
                  >
                    <Link
                      to="/terminal/$id/edit"
                      params={{ id: item.id }}
                      aria-label={`Edit ${item.command}`}
                      title="Edit command"
                    >
                      <Pencil size={15} strokeWidth={1.5} />
                    </Link>
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.command}`}
                    title="Delete command"
                    className="hover:bg-destructive/15 hover:text-destructive size-8"
                  >
                    <Trash2 size={15} strokeWidth={1.5} />
                  </Button>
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
              <DrawerTitle>Filter commands</DrawerTitle>
              <DrawerDescription className="sr-only">
                Filter terminal commands by output template and status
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
            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                Output template
              </p>
              <div className="flex flex-wrap gap-2">
                {typeOptions.map((option) => {
                  const active = draftType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraftType(option.value)}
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

            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                Status
              </p>
              <div className="flex flex-wrap gap-2">
                {statusOptions.map((option) => {
                  const active = draftStatus === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraftStatus(option.value)}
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
          </div>

          <DrawerFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={draftType === "all" && draftStatus === "all"}
              onClick={() => {
                setDraftType("all");
                setDraftStatus("all");
              }}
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
              {draftMatchCount === 1 ? "command" : "commands"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Detail modal */}
      <TerminalDetailModal
        command={detailCommand}
        onClose={() => setDetailCommand(null)}
      />
    </section>
  );
}
