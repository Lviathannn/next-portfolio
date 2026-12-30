"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/utils";

const Tabs = TabsPrimitive.Root;

const tabsListVariants = cva("inline-flex items-center", {
  variants: {
    variant: {
      segmented:
        "gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400",
      underline:
        "w-full gap-2 overflow-x-auto border-b border-slate-200/90 text-slate-600 dark:border-white/10 dark:text-slate-400",
    },
  },
  defaultVariants: {
    variant: "segmented",
  },
});

const tabsTriggerVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent_hover dark:focus-visible:ring-accent_primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        segmented:
          "h-9 rounded-lg px-4 text-slate-600 hover:text-slate-950 data-[state=active]:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 dark:data-[state=active]:text-white",
        underline:
          "rounded-t-lg px-3.5 pt-2 pb-3 text-slate-500 hover:text-slate-950 data-[state=active]:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 dark:data-[state=active]:text-white",
      },
    },
    defaultVariants: {
      variant: "segmented",
    },
  },
);

type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>;

function TabsList({ className, variant, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

type TabsTriggerProps = React.ComponentProps<typeof TabsPrimitive.Trigger> &
  VariantProps<typeof tabsTriggerVariants>;

function TabsTrigger({ className, variant, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("focus-visible:outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
