import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  name?: string;
  label?: string;
  size?: "default" | "lg";
};

export function BrandLogo({
  className,
  name = "Asrul CMS",
  label,
  size = "default",
}: BrandLogoProps) {
  const isLarge = size === "lg";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <span className="relative inline-flex items-baseline">
        <span
          className={cn(
            "before:bg-primary text-foreground relative z-10 font-semibold tracking-[-0.02em] before:absolute before:-z-10 before:rounded-full",
            isLarge
              ? "text-3xl before:top-1 before:-left-1.5 before:h-4 before:w-4 sm:text-4xl sm:before:h-4.5 sm:before:w-4.5"
              : "text-xl before:top-0.5 before:-left-1 before:h-3 before:w-3",
          )}
        >
          {name}
        </span>
        <span
          className={cn(
            "text-primary font-bold",
            isLarge ? "text-2xl sm:text-3xl" : "text-base",
          )}
        >
          .()
        </span>
      </span>

      {label && (
        <>
          <span className="bg-border h-4 w-px" aria-hidden="true" />
          <span className="text-muted-foreground font-mono text-xs">
            {label}
          </span>
        </>
      )}
    </div>
  );
}
