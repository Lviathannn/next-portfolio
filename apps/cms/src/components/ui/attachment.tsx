import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export type AttachmentState =
  "idle" | "pending" | "uploading" | "done" | "error";

const attachmentVariants = cva(
  "group/attachment relative flex items-center gap-3 rounded-xl border bg-white/[0.02] p-2.5 transition-colors duration-150",
  {
    variants: {
      state: {
        idle: "border-white/[0.08] hover:border-white/15",
        pending: "border-primary/35 bg-primary/[0.04]",
        uploading: "border-primary/40 bg-primary/[0.05]",
        done: "border-white/[0.08] hover:border-white/15",
        error: "border-destructive/40 bg-destructive/[0.06]",
      },
    },
    defaultVariants: {
      state: "idle",
    },
  },
);

export type AttachmentProps = React.ComponentProps<"div"> &
  VariantProps<typeof attachmentVariants> & {
    state?: AttachmentState;
  };

export function Attachment({
  className,
  state = "idle",
  ...props
}: AttachmentProps) {
  return (
    <div
      data-slot="attachment"
      data-state={state}
      className={cn(attachmentVariants({ state }), className)}
      {...props}
    />
  );
}

export function AttachmentGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-group"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

const attachmentMediaVariants = cva(
  "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#0b0d12] text-muted-foreground",
  {
    variants: {
      variant: {
        default: "size-11",
        image: "size-11 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type AttachmentMediaProps = React.ComponentProps<"div"> &
  VariantProps<typeof attachmentMediaVariants>;

export function AttachmentMedia({
  className,
  variant,
  ...props
}: AttachmentMediaProps) {
  return (
    <div
      data-slot="attachment-media"
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn("min-w-0 flex-1 space-y-0.5", className)}
      {...props}
    />
  );
}

export function AttachmentTitle({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="attachment-title"
      className={cn(
        "text-foreground truncate text-xs leading-tight font-medium",
        className,
      )}
      {...props}
    />
  );
}

export function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="attachment-description"
      className={cn(
        "text-muted-foreground truncate font-mono text-[11px] leading-tight",
        className,
      )}
      {...props}
    />
  );
}

export function AttachmentActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-actions"
      className={cn("flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  );
}

export type AttachmentActionProps = React.ComponentProps<"button"> & {
  asChild?: boolean;
};

export function AttachmentAction({
  className,
  asChild = false,
  type = "button",
  ...props
}: AttachmentActionProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="attachment-action"
      type={asChild ? undefined : type}
      className={cn(
        "text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors duration-150 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
      {...props}
    />
  );
}
