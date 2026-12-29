import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "text-foreground placeholder:text-muted-foreground/65 focus-visible:border-primary focus-visible:ring-ring/25 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30 flex h-10 w-full rounded-lg border border-white/14 bg-[#0b0d12] px-3.5 py-2 text-sm transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/[0.06] disabled:bg-white/[0.025] disabled:text-slate-300/80 disabled:select-none disabled:hover:border-white/[0.06]",
        type === "file" &&
          "text-muted-foreground file:text-foreground cursor-pointer px-2 py-1.5 text-xs file:mr-3 file:inline-flex file:h-full file:cursor-pointer file:items-center file:rounded-md file:border-0 file:bg-white/[0.08] file:px-3 file:text-xs file:font-medium file:transition-colors hover:file:bg-white/[0.13] disabled:file:cursor-not-allowed disabled:file:bg-white/[0.04] disabled:file:text-slate-400",
        className,
      )}
      {...props}
    />
  );
}
