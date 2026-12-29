import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pencil, Terminal, X } from "lucide-react";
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
import {
  getBoundSourceLabel,
  getOutputTypeLabel,
  type TerminalCommandRecord,
} from "../types";
import { TerminalOutputPreview } from "./TerminalOutputPreview";

type TerminalDetailModalProps = {
  command: TerminalCommandRecord | null;
  onClose: () => void;
};

export function TerminalDetailModal({
  command,
  onClose,
}: TerminalDetailModalProps) {
  // Retain active item during Dialog exit transition so close animation stays smooth
  const [cached, setCached] = useState<TerminalCommandRecord | null>(command);
  if (command && command !== cached) {
    setCached(command);
  }

  const display = command ?? cached;

  return (
    <Dialog
      open={Boolean(command)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        {display && (
          <>
            <DialogHeader>
              <div className="min-w-0 space-y-1">
                <DialogDescription className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={
                        display.enabled
                          ? "bg-primary size-1.5 rounded-full"
                          : "size-1.5 rounded-full bg-slate-500"
                      }
                    />
                    {display.enabled ? "Active" : "Hidden"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {display.outputType === "bound"
                      ? `Bound · ${getBoundSourceLabel(display.boundSource)}`
                      : getOutputTypeLabel(display.outputType)}
                  </span>
                </DialogDescription>

                <DialogTitle className="flex items-center gap-2 font-mono">
                  <Terminal
                    size={16}
                    strokeWidth={1.5}
                    className="text-primary shrink-0"
                  />
                  <span className="truncate">$ {display.command}</span>
                </DialogTitle>
              </div>

              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close detail"
                  className="size-8 shrink-0"
                >
                  <X size={16} strokeWidth={1.5} />
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Metadata summary */}
              <dl className="grid grid-cols-1 gap-4 rounded-xl border border-white/[0.07] bg-white/[0.015] p-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-muted-foreground text-xs">Description</dt>
                  <dd className="text-foreground text-sm">
                    {display.description}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-muted-foreground text-xs">Aliases</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {display.aliases.length > 0 ? (
                      display.aliases.map((alias) => (
                        <span
                          key={alias}
                          className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {alias}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground font-mono text-xs">
                        None
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              {/* Live terminal output preview */}
              <div className="space-y-2">
                <p className="text-muted-foreground text-xs font-medium">
                  Rendered output preview
                </p>
                <TerminalOutputPreview value={display} showHelpPreview />
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" size="default">
                  Close
                </Button>
              </DialogClose>
              <Button asChild size="default">
                <Link to="/terminal/$id/edit" params={{ id: display.id }}>
                  <Pencil size={14} strokeWidth={1.75} />
                  <span>Edit Command</span>
                </Link>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
