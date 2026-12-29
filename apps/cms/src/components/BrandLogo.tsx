import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  name?: string;
  label?: string;
};

export function BrandLogo({
  className,
  name = "Asrul CMS",
  label,
}: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <span className="relative inline-flex items-baseline">
        <span className="before:bg-primary text-foreground relative z-10 text-xl font-semibold tracking-[-0.02em] before:absolute before:top-0.5 before:-left-1 before:-z-10 before:h-3 before:w-3 before:rounded-full">
          {name}
        </span>
        <span className="text-primary text-base font-bold">.()</span>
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
