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
      className={cn(
        "border-input bg-background/80 text-foreground placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30 flex h-10 w-full rounded-lg border px-3.5 py-2 text-sm transition-[border-color,background-color] duration-150 hover:border-white/20 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
