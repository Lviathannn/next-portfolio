import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Images,
  Loader2,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deleteMedia,
  formatBytes,
  listMedia,
  uploadMedia,
  type MediaItem,
} from "@/lib/media-api";
import { cn } from "@/lib/utils";

type MediaFilter = "all" | "image" | "raw";

const FILTER_TABS: { value: MediaFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "raw", label: "Documents" },
];

export function GalleryWorkspace() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [search, setSearch] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const mediaQuery = useQuery({
    queryKey: ["media", filter],
    queryFn: () => listMedia(filter === "all" ? undefined : filter),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadMedia({ file }),
    onMutate: (file) => {
      const toastId = toast.loading("Uploading media", {
        description: `Uploading ${file.name} to Cloudinary...`,
      });
      return { toastId };
    },
    onSuccess: async (item, _file, context) => {
      await queryClient.invalidateQueries({ queryKey: ["media"] });
      toast.success("Media uploaded", {
        id: context?.toastId,
        description: `${item.filename} is ready in your library.`,
      });
    },
    onError: (error, _file, context) => {
      toast.error("Upload failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Could not upload media",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (item: MediaItem) => deleteMedia(item.id),
    onMutate: (item) => {
      const toastId = toast.loading("Deleting media", {
        description: `Removing ${item.filename} from Cloudinary...`,
      });
      return { toastId };
    },
    onSuccess: async (_data, item, context) => {
      await queryClient.invalidateQueries({ queryKey: ["media"] });
      toast.success("Media deleted", {
        id: context?.toastId,
        description: `${item.filename} has been removed.`,
      });
    },
    onError: (error, _item, context) => {
      toast.error("Delete failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Could not delete media",
      });
    },
  });

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    uploadMutation.mutate(file);
  };

  const handleCopyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      toast.success("URL copied", {
        description: item.filename,
      });
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const items = mediaQuery.data?.data ?? [];
  const isConfigured = mediaQuery.data?.configured ?? true;

  const filteredItems = search.trim()
    ? items.filter(
        (item) =>
          item.filename.toLowerCase().includes(search.trim().toLowerCase()) ||
          item.alt?.toLowerCase().includes(search.trim().toLowerCase()) ||
          item.folder.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : items;

  return (
    <section className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <PageHeader
        icon={Images}
        title="Gallery"
        subtitle="Upload, inspect, and manage Cloudinary images and PDF documents across your portfolio."
        actions={
          <Button
            type="button"
            size="lg"
            disabled={uploadMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploadMutation.isPending ? (
              <Loader2 size={15} strokeWidth={1.75} className="animate-spin" />
            ) : (
              <Upload size={15} strokeWidth={1.75} />
            )}
            Upload media
          </Button>
        }
      />

      {!isConfigured && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
        >
          <AlertCircle
            size={15}
            strokeWidth={1.75}
            className="mt-0.5 shrink-0"
          />
          <span>
            Cloudinary credentials are not configured yet. Set{" "}
            <code className="font-mono text-amber-100">
              CLOUDINARY_CLOUD_NAME
            </code>
            ,{" "}
            <code className="font-mono text-amber-100">CLOUDINARY_API_KEY</code>
            , and{" "}
            <code className="font-mono text-amber-100">
              CLOUDINARY_API_SECRET
            </code>{" "}
            in <code className="font-mono text-amber-100">apps/api/.env</code>.
          </span>
        </div>
      )}

      {/* Drag & drop uploader */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center transition-[border-color,background-color] duration-150",
          isDragging
            ? "border-primary bg-primary/[0.06]"
            : "border-white/12 bg-white/[0.015] hover:border-white/20",
        )}
      >
        <Upload
          size={18}
          strokeWidth={1.5}
          className={isDragging ? "text-primary" : "text-muted-foreground"}
        />
        <p className="text-foreground text-sm font-medium">
          Drop an image or PDF here, or{" "}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-primary cursor-pointer underline-offset-4 hover:underline"
          >
            browse files
          </button>
        </p>
        <p className="text-muted-foreground font-mono text-xs">
          JPEG, PNG, WebP, GIF, SVG, AVIF, PDF · Max 10 MB
        </p>
      </div>

      {/* Filter & search bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0d12] p-1">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "text-foreground bg-white/[0.08]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={14}
            strokeWidth={1.5}
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename..."
            className="h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Media grid */}
      {mediaQuery.isPending ? (
        <div className="text-muted-foreground flex items-center justify-center gap-2 py-16 font-mono text-xs">
          <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
          Loading media library...
        </div>
      ) : mediaQuery.isError ? (
        <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-xl border px-4 py-6 text-center text-sm">
          {mediaQuery.error instanceof Error
            ? mediaQuery.error.message
            : "Failed to load media"}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No media files yet
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Upload your first image or PDF to store it in Cloudinary.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const isImage = item.resourceType === "image";
            const isDeleting =
              deleteMutation.isPending &&
              deleteMutation.variables?.id === item.id;

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02] transition-colors duration-150 hover:border-white/15"
              >
                <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden border-b border-white/[0.07] bg-[#0b0d12]">
                  {isImage ? (
                    <img
                      src={item.url}
                      alt={item.alt || item.filename}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center gap-2">
                      <FileText
                        size={28}
                        strokeWidth={1.5}
                        className="text-primary"
                      />
                      <span className="font-mono text-xs uppercase">
                        {item.format || "PDF"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-3.5">
                  <div className="min-w-0 space-y-1">
                    <p
                      title={item.filename}
                      className="text-foreground truncate text-sm font-medium"
                    >
                      {item.filename}
                    </p>
                    <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                      {formatBytes(item.bytes)}
                      {item.width && item.height
                        ? ` · ${item.width}×${item.height}`
                        : ""}
                      {item.format ? ` · ${item.format}` : ""}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(item)}
                      className="hover:text-primary inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors"
                    >
                      {copiedId === item.id ? (
                        <Check
                          size={13}
                          strokeWidth={1.75}
                          className="text-primary"
                        />
                      ) : (
                        <Copy size={13} strokeWidth={1.5} />
                      )}
                      <span>
                        {copiedId === item.id ? "Copied" : "Copy URL"}
                      </span>
                    </button>

                    <div className="flex items-center gap-1">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${item.filename}`}
                        className="text-muted-foreground hover:text-foreground flex size-7 items-center justify-center rounded-md transition-colors hover:bg-white/[0.06]"
                      >
                        <ExternalLink size={13} strokeWidth={1.5} />
                      </a>
                      <button
                        type="button"
                        disabled={isDeleting}
                        aria-label={`Delete ${item.filename}`}
                        onClick={() => deleteMutation.mutate(item)}
                        className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2
                            size={13}
                            strokeWidth={1.5}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={13} strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
