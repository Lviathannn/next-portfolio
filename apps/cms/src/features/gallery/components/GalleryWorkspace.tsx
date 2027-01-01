import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Eye,
  FileText,
  Filter,
  Images,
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
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { formatBytes, type MediaItem } from "@/lib/media-api";
import { cn } from "@/lib/utils";
import {
  useDeleteGalleryMediaMutation,
  useGalleryMediaQuery,
} from "../gallery-store";
import { DeleteMediaDialog } from "./DeleteMediaDialog";
import { GalleryDetailModal } from "./GalleryDetailModal";

type MediaTypeFilter = "all" | "image" | "raw";

const TYPE_OPTIONS: { value: MediaTypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "raw", label: "Documents" },
];

function filterMediaList(
  items: MediaItem[],
  filters: {
    search: string;
    type: MediaTypeFilter;
    folder: string;
  },
): MediaItem[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.type !== "all" && item.resourceType !== filters.type) {
      return false;
    }

    if (filters.folder !== "all" && item.folder !== filters.folder) {
      return false;
    }

    if (!query) return true;

    return (
      item.filename.toLowerCase().includes(query) ||
      item.folder.toLowerCase().includes(query) ||
      (item.alt?.toLowerCase().includes(query) ?? false)
    );
  });
}

export function GalleryWorkspace() {
  const { data: items = [], isPending } = useGalleryMediaQuery();
  const deleteMutation = useDeleteGalleryMediaMutation();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<MediaTypeFilter>("all");
  const [folderFilter, setFolderFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // View lightbox & delete confirmation modal state
  const [detailItem, setDetailItem] = useState<MediaItem | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<MediaItem | null>(
    null,
  );

  // Mobile filter drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftType, setDraftType] = useState<MediaTypeFilter>("all");
  const [draftFolder, setDraftFolder] = useState("all");

  const folderOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.folder))).sort();
    return [
      { value: "all", label: "All folders" },
      ...unique.map((folder) => ({ value: folder, label: folder })),
    ];
  }, [items]);

  const countsByType = useMemo(() => {
    const counts: Record<MediaTypeFilter, number> = {
      all: items.length,
      image: 0,
      raw: 0,
    };
    for (const item of items) {
      if (item.resourceType === "image") counts.image += 1;
      else if (item.resourceType === "raw") counts.raw += 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(
    () =>
      filterMediaList(items, {
        search,
        type: typeFilter,
        folder: folderFilter,
      }),
    [items, search, typeFilter, folderFilter],
  );

  const draftMatchCount = useMemo(
    () =>
      filterMediaList(items, {
        search,
        type: draftType,
        folder: draftFolder,
      }).length,
    [items, search, draftType, draftFolder],
  );

  const totalBytes = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.bytes, 0),
    [filteredItems],
  );

  const activeFilterCount =
    (typeFilter !== "all" ? 1 : 0) + (folderFilter !== "all" ? 1 : 0);
  const hasActiveFilters = search.trim().length > 0 || activeFilterCount > 0;

  const handleOpenDrawer = () => {
    setDraftType(typeFilter);
    setDraftFolder(folderFilter);
    setDrawerOpen(true);
  };

  const handleApplyDrawer = () => {
    setTypeFilter(draftType);
    setFolderFilter(draftFolder);
    setDrawerOpen(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setFolderFilter("all");
  };

  const handleCopyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      toast.success("URL copied", { description: item.filename });
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const handleConfirmDelete = (item: MediaItem) => {
    const toastId = toast.loading("Deleting asset", {
      description: `Removing ${item.filename}...`,
    });

    deleteMutation.mutate(item.id, {
      onSuccess: () => {
        if (detailItem?.id === item.id) {
          setDetailItem(null);
        }
        setPendingDeleteItem(null);
        toast.success("Asset deleted", {
          id: toastId,
          description: `${item.filename} removed from gallery`,
        });
      },
      onError: (error) => {
        toast.error("Delete failed", {
          id: toastId,
          description:
            error instanceof Error ? error.message : "Could not delete asset",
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
        icon={Images}
        title="Gallery"
        subtitle="Inspect and clean up S3 images and PDF documents uploaded through CMS forms"
      />

      {/* Search + Filters (View & Delete only — no upload controls) */}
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
              placeholder="Search filename or folder"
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

          {/* Mobile: Filter button opening Drawer */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenDrawer}
            aria-label="Filter media"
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

          {/* Desktop: segmented Type tabs + Folder select */}
          <div className="hidden lg:flex lg:items-center lg:gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0d12] p-1">
              {TYPE_OPTIONS.map((option) => {
                const active = typeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTypeFilter(option.value)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150",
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

            <div className="relative w-36">
              <select
                aria-label="Filter by folder"
                value={folderFilter}
                onChange={(event) => setFolderFilter(event.target.value)}
                className="text-foreground focus-visible:border-primary focus-visible:ring-ring/25 h-9 w-full cursor-pointer appearance-none rounded-lg border border-white/12 bg-[#0b0d12] pr-8 pl-3 text-xs transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none"
              >
                {folderOptions.map((option) => (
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
          </div>
        </div>

        {/* Quiet inventory summary + active filter pills + reset */}
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <p className="text-muted-foreground font-mono text-xs tabular-nums">
            Showing {filteredItems.length} of {items.length}{" "}
            {items.length === 1 ? "file" : "files"} · {formatBytes(totalBytes)}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
                {typeFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setTypeFilter("all")}
                    className="border-primary/35 bg-primary/10 text-primary inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px]"
                  >
                    <span>
                      {typeFilter === "image" ? "Images" : "Documents"}
                    </span>
                    <X size={11} strokeWidth={1.75} />
                  </button>
                )}

                {folderFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setFolderFilter("all")}
                    className="border-primary/35 bg-primary/10 text-primary inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px]"
                  >
                    <span>{folderFilter}</span>
                    <X size={11} strokeWidth={1.75} />
                  </button>
                )}
              </div>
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

      {/* Media inventory grid */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            {items.length === 0
              ? "No media assets stored"
              : "No matching files"}
          </p>
          <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
            {items.length === 0
              ? "Assets uploaded via Landing Page, Projects, or Skills forms will appear here."
              : "Adjust your search query or filter selections to view more files."}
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const isImage = item.resourceType === "image";
            const isIconAsset =
              item.folder === "skills" || item.folder === "marquee";
            const isInUse = Boolean(item.inUse);
            const usageSummary =
              item.usedBy && item.usedBy.length > 0
                ? item.usedBy
                    .map((ref) => `${ref.area}: ${ref.label}`)
                    .join(", ")
                : "";

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.015] transition-colors duration-150 hover:border-white/15"
              >
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  aria-label={`Inspect ${item.filename}`}
                  className="focus-visible:ring-ring relative flex aspect-[16/10] w-full cursor-pointer items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[#0b0d12] focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                >
                  {isInUse && (
                    <span
                      title={`Used in ${usageSummary}`}
                      className="text-primary absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0b0d12]/90 px-2 py-0.5 font-mono text-[10px] font-medium backdrop-blur-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-primary size-1.5 rounded-full"
                      />
                      In use
                    </span>
                  )}
                  {isImage ? (
                    <img
                      src={item.url}
                      alt={item.alt || item.filename}
                      loading="lazy"
                      className={cn(
                        "transition-transform duration-200 group-hover:scale-[1.03]",
                        isIconAsset
                          ? "max-h-16 max-w-[72%] object-contain"
                          : "h-full w-full object-cover object-top",
                      )}
                    />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center gap-2">
                      <FileText
                        size={26}
                        strokeWidth={1.5}
                        className="text-primary"
                      />
                      <span className="font-mono text-[11px] uppercase">
                        {item.format || "PDF"}
                      </span>
                    </div>
                  )}
                </button>

                <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p
                      title={item.filename}
                      className="text-foreground truncate font-mono text-xs font-medium"
                    >
                      {item.filename}
                    </p>
                    <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                      {formatBytes(item.bytes)} · {item.folder}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setDetailItem(item)}
                      aria-label={`View ${item.filename}`}
                      title="Inspect asset"
                      className="size-8"
                    >
                      <Eye size={14} strokeWidth={1.5} />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleCopyUrl(item)}
                      aria-label={`Copy URL for ${item.filename}`}
                      title="Copy URL"
                      className="size-8"
                    >
                      {copiedId === item.id ? (
                        <Check
                          size={14}
                          strokeWidth={1.75}
                          className="text-primary"
                        />
                      ) : (
                        <Copy size={14} strokeWidth={1.5} />
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isInUse}
                      onClick={() => {
                        if (!isInUse) setPendingDeleteItem(item);
                      }}
                      aria-label={
                        isInUse
                          ? `${item.filename} is currently in use and cannot be deleted`
                          : `Delete ${item.filename}`
                      }
                      title={
                        isInUse
                          ? `In use (${usageSummary}) — remove from content first to delete`
                          : "Delete file"
                      }
                      className={cn(
                        "size-8",
                        !isInUse &&
                          "hover:bg-destructive/15 hover:text-destructive",
                      )}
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
              <DrawerTitle>Filter gallery</DrawerTitle>
              <DrawerDescription className="sr-only">
                Filter media assets by file type and storage folder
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
              <p className="text-muted-foreground text-xs font-medium">Type</p>
              <div className="flex flex-wrap gap-2">
                {TYPE_OPTIONS.map((option) => {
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

            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                Folder
              </p>
              <div className="flex flex-wrap gap-2">
                {folderOptions.map((option) => {
                  const active = draftFolder === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraftFolder(option.value)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors duration-150",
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
              disabled={draftType === "all" && draftFolder === "all"}
              onClick={() => {
                setDraftType("all");
                setDraftFolder("all");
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
              Show {draftMatchCount} {draftMatchCount === 1 ? "file" : "files"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Lightbox view modal */}
      <GalleryDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onRequestDelete={(item) => setPendingDeleteItem(item)}
      />

      {/* Delete confirmation modal */}
      <DeleteMediaDialog
        item={pendingDeleteItem}
        isDeleting={deleteMutation.isPending}
        onClose={() => setPendingDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
