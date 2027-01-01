import { useState } from "react";
import { Check, Copy, ExternalLink, FileText, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBytes, type MediaItem } from "@/lib/media-api";

type GalleryDetailModalProps = {
  item: MediaItem | null;
  onClose: () => void;
  onRequestDelete: (item: MediaItem) => void;
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function GalleryDetailModal({
  item,
  onClose,
  onRequestDelete,
}: GalleryDetailModalProps) {
  const [cached, setCached] = useState<MediaItem | null>(item);
  const [copied, setCopied] = useState(false);

  if (item && item !== cached) {
    setCached(item);
  }

  const display = item ?? cached;

  const handleCopyUrl = async () => {
    if (!display) return;
    try {
      await navigator.clipboard.writeText(display.url);
      setCopied(true);
      toast.success("URL copied", { description: display.filename });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy URL");
    }
  };

  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        {display && (
          <>
            <DialogHeader>
              <div className="min-w-0 space-y-1">
                <DialogDescription className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                  <span>{display.folder}</span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase">
                    {display.format ||
                      (display.resourceType === "raw" ? "PDF" : "IMG")}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatBytes(display.bytes)}</span>
                  {display.width && display.height && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {display.width}×{display.height}
                      </span>
                    </>
                  )}
                </DialogDescription>
                <DialogTitle className="truncate font-mono text-base">
                  {display.filename}
                </DialogTitle>
              </div>

              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close preview"
                  className="size-8 shrink-0"
                >
                  <X size={16} strokeWidth={1.5} />
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Visual stage */}
              <div className="flex min-h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#080a0f] p-4">
                {display.resourceType === "image" ? (
                  <img
                    src={display.url}
                    alt={display.alt || display.filename}
                    className="max-h-[46vh] w-auto max-w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <div className="flex size-14 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
                      <FileText
                        size={26}
                        strokeWidth={1.5}
                        className="text-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-foreground font-mono text-sm">
                        {display.filename}
                      </p>
                      <p className="text-muted-foreground font-mono text-xs tabular-nums">
                        PDF Document · {formatBytes(display.bytes)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Technical metadata */}
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5 rounded-xl border border-white/[0.07] bg-white/[0.015] p-4 text-xs sm:grid-cols-3">
                <div className="space-y-1">
                  <dt className="text-muted-foreground">Folder</dt>
                  <dd className="text-foreground font-mono">
                    {display.folder}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-muted-foreground">File size</dt>
                  <dd className="text-foreground font-mono tabular-nums">
                    {formatBytes(display.bytes)}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-muted-foreground">Uploaded</dt>
                  <dd className="text-foreground font-mono tabular-nums">
                    {formatDate(display.createdAt)}
                  </dd>
                </div>

                <div className="col-span-2 space-y-1 sm:col-span-3">
                  <dt className="text-muted-foreground">Public ID</dt>
                  <dd className="truncate font-mono text-slate-300">
                    {display.publicId}
                  </dd>
                </div>

                <div className="col-span-2 space-y-1 sm:col-span-3">
                  <dt className="text-muted-foreground">Asset URL</dt>
                  <dd className="truncate font-mono text-slate-300">
                    {display.url}
                  </dd>
                </div>

                {display.inUse &&
                  display.usedBy &&
                  display.usedBy.length > 0 && (
                    <div className="col-span-2 space-y-1.5 border-t border-white/[0.06] pt-3 sm:col-span-3">
                      <dt className="text-muted-foreground flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="bg-primary size-1.5 rounded-full"
                        />
                        Used in ({display.usedBy.length})
                      </dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {display.usedBy.map((ref, idx) => (
                          <span
                            key={`${ref.area}-${ref.label}-${idx}`}
                            className="border-primary/25 bg-primary/8 text-foreground inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px]"
                          >
                            <span className="text-primary">{ref.area}</span>
                            <span aria-hidden="true" className="text-white/25">
                              ·
                            </span>
                            <span>{ref.label}</span>
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
              </dl>
            </div>

            <DialogFooter className="flex-wrap justify-between">
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="destructive"
                  size="default"
                  disabled={Boolean(display.inUse)}
                  title={
                    display.inUse
                      ? "Asset is currently in use and cannot be deleted"
                      : "Delete asset"
                  }
                  onClick={() => {
                    if (!display.inUse) onRequestDelete(display);
                  }}
                >
                  <Trash2 size={14} strokeWidth={1.75} />
                  <span>Delete</span>
                </Button>
                {display.inUse && (
                  <span className="text-muted-foreground font-mono text-[11px]">
                    In use · detach before deleting
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={() => void handleCopyUrl()}
                >
                  {copied ? (
                    <Check
                      size={14}
                      strokeWidth={1.75}
                      className="text-primary"
                    />
                  ) : (
                    <Copy size={14} strokeWidth={1.5} />
                  )}
                  <span>{copied ? "Copied" : "Copy URL"}</span>
                </Button>

                <Button asChild variant="outline" size="default">
                  <a href={display.url} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} strokeWidth={1.5} />
                    <span>Open</span>
                  </a>
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
