import { FileText } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { formatBytes, type MediaItem } from "@/lib/media-api";

type DeleteMediaDialogProps = {
  item: MediaItem | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: (item: MediaItem) => void;
};

export function DeleteMediaDialog({
  item,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteMediaDialogProps) {
  return (
    <ConfirmDeleteDialog
      open={Boolean(item)}
      title="Delete media asset"
      description="This permanently removes the file from S3 object storage and cannot be undone."
      confirmLabel="Delete file"
      isPending={isDeleting}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      onConfirm={() => {
        if (item) onConfirm(item);
      }}
      preview={
        item && (
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0b0d12] p-3">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03]">
              {item.resourceType === "image" ? (
                <img
                  src={item.url}
                  alt={item.filename}
                  className={
                    item.folder === "skills"
                      ? "size-full object-contain p-1.5"
                      : "size-full object-cover object-top"
                  }
                />
              ) : (
                <FileText
                  size={20}
                  strokeWidth={1.5}
                  className="text-primary"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-foreground truncate font-mono text-xs font-medium">
                {item.filename}
              </p>
              <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                {item.folder} · {formatBytes(item.bytes)}
              </p>
            </div>
          </div>
        )
      }
    />
  );
}
