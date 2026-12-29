import { useState, type ReactNode } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type ConfirmDeleteDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isPending?: boolean;
  preview?: ReactNode;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

type CachedContent = {
  title: string;
  description: string;
  confirmLabel: string;
  preview: ReactNode;
};

export function ConfirmDeleteDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  isPending = false,
  preview,
  onOpenChange,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  // Retain content during Dialog exit transition so close animation stays smooth
  const [cached, setCached] = useState<CachedContent>({
    title,
    description,
    confirmLabel,
    preview,
  });

  if (
    open &&
    (cached.title !== title ||
      cached.description !== description ||
      cached.confirmLabel !== confirmLabel ||
      cached.preview !== preview)
  ) {
    setCached({ title, description, confirmLabel, preview });
  }

  const display = open ? { title, description, confirmLabel, preview } : cached;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onOpenChange(false);
        }
      }}
    >
      <DialogContent className="max-w-[420px] p-6">
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400"
          >
            <Trash2 size={18} strokeWidth={1.5} />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
            <DialogTitle className="text-[15px] leading-snug font-medium tracking-[-0.015em]">
              {display.title}
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed">
              {display.description}
            </DialogDescription>
          </div>
        </div>

        {display.preview && <div className="mt-5">{display.preview}</div>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              className="h-9 w-full px-4 text-xs sm:w-auto"
            >
              Cancel
            </Button>
          </DialogClose>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={onConfirm}
            className="h-9 w-full px-4 text-xs sm:w-auto"
          >
            {isPending && (
              <Loader2 size={14} strokeWidth={1.75} className="animate-spin" />
            )}
            <span>{isPending ? "Deleting..." : display.confirmLabel}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
