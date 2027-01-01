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
  const { data: commands = [], isPending } = useTerminalCommandsQuery();
  const toggleMutation = useToggleTerminalCommandMutation();
  const deleteMutation = useDeleteTerminalCommandMutation();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [detailCommand, setDetailCommand] =
    useState<TerminalCommandRecord | null>(null);
  const [pendingDeleteCommand, setPendingDeleteCommand] =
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

  const handleConfirmDelete = () => {
    if (!pendingDeleteCommand) return;
    const target = pendingDeleteCommand;
    deleteMutation.mutate(target.id, {
      onSuccess: () => {
        if (detailCommand?.id === target.id) {
          setDetailCommand(null);
        }
        setPendingDeleteCommand(null);
        toast.success("Command deleted", {
          description: `$ ${target.command} removed from terminal registry`,
        });
      },
    });
  };

  if (isPending) {
    return <PageLoadingSkeleton />;
  }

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
          </div>
        </div>

        {/* Quiet status count + reset */}
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            Showing {filteredCommands.length} of {commands.length} commands ·{" "}
            {activeCount} active
          </p>

          <div className="flex items-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-muted-foreground hover:text-foreground inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md px-2 font-mono text-[11px] transition-colors hover:bg-white/[0.05]"
              >
                <RotateCcw size={12} strokeWidth={1.5} />
                <span>Reset filters</span>
              </button>
            ) : (
              <p className="text-muted-foreground/80 hidden font-mono text-[11px] sm:block">
                Built-in: <span className="text-slate-300">help</span>,{" "}
                <span className="text-slate-300">clear</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Command cards grid */}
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCommands.map((item) => {
            const templateLabel =
              item.outputType === "bound"
                ? `Bound · ${getBoundSourceLabel(item.boundSource)}`
                : getOutputTypeLabel(item.outputType);

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015] transition-colors duration-150 hover:border-white/16"
              >
                {/* Terminal prompt card header */}
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0b0d12] px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setDetailCommand(item)}
                    className="focus-visible:ring-ring group/cmd inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded font-mono text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span className="text-primary shrink-0">$</span>
                    <span
                      className={cn(
                        "truncate transition-colors duration-150",
                        item.enabled
                          ? "text-foreground group-hover/cmd:text-primary"
                          : "text-muted-foreground line-through",
                      )}
                    >
                      {item.command}
                    </span>
                  </button>

                  <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px]">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        item.enabled ? "bg-primary" : "bg-slate-600",
                      )}
                    />
                    {item.enabled ? "Active" : "Hidden"}
                  </span>
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-muted-foreground rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px]">
                      {templateLabel}
                    </span>

                    {item.aliases.map((alias) => (
                      <span
                        key={alias}
                        className="text-muted-foreground/80 rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 font-mono text-[11px]"
                      >
                        {alias}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card footer actions */}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setDetailCommand(item)}
                    className="hover:text-primary inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors duration-150"
                  >
                    <Eye size={13} strokeWidth={1.5} />
                    <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-0.5">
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
                        "size-7",
                        item.enabled
                          ? "text-primary hover:text-primary"
                          : "text-muted-foreground",
                      )}
                    >
                      <Power size={14} strokeWidth={1.5} />
                    </Button>

                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className="size-7"
                    >
                      <Link
                        to="/terminal/$id/edit"
                        params={{ id: item.id }}
                        aria-label={`Edit ${item.command}`}
                        title="Edit command"
                      >
                        <Pencil size={14} strokeWidth={1.5} />
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setPendingDeleteCommand(item)}
                      aria-label={`Delete ${item.command}`}
                      title="Delete command"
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

      {/* Delete confirmation modal */}
      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteCommand)}
        title="Delete terminal command"
        description="This removes the command and its aliases from the portfolio terminal and help list."
        confirmLabel="Delete command"
        isPending={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteCommand(null);
        }}
        onConfirm={handleConfirmDelete}
        preview={
          pendingDeleteCommand && (
            <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-[#0b0d12] p-3.5">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="text-foreground font-medium">
                  <span className="text-primary mr-1.5">$</span>
                  {pendingDeleteCommand.command}
                </span>
                <span className="text-muted-foreground text-[11px]">
                  {pendingDeleteCommand.outputType === "bound"
                    ? `Bound · ${getBoundSourceLabel(pendingDeleteCommand.boundSource)}`
                    : getOutputTypeLabel(pendingDeleteCommand.outputType)}
                </span>
              </div>
              <p className="text-muted-foreground truncate text-xs">
                {pendingDeleteCommand.description}
              </p>
            </div>
          )
        }
      />
    </section>
  );
}
