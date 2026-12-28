import { BrandLogo } from "@/components/BrandLogo";

export function AuthPreviewPanel() {
  return (
    <aside
      aria-label="CMS workspace preview"
      className="cms-grid-surface border-border relative hidden flex-col justify-between overflow-hidden border-r bg-[#0c0d11] p-12 lg:col-span-7 lg:flex xl:p-16"
    >
      <div
        aria-hidden="true"
        className="bg-primary/14 pointer-events-none absolute -top-28 -right-24 h-105 w-105 rounded-full blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-90 w-90 rounded-full bg-sky-500/10 blur-[110px]"
      />

      <BrandLogo />

      <div className="relative z-10 my-10 space-y-8">
        <div className="max-w-lg space-y-3">
          <h2 className="text-foreground text-5xl leading-[1.15] font-bold tracking-tight">
            <span className="text-primary">Asrul</span> Content Management
            Systems
          </h2>

          <p className="text-muted-foreground text-xl leading-relaxed">
            Structured content backed by PostgreSQL and Drizzle, rendered
            directly into your Next.js portfolio.
          </p>
        </div>
      </div>

      <div className="text-muted-foreground relative pt-6 font-mono text-xs">
        <span className="tabular-nums">v0.1.0</span>
      </div>
    </aside>
  );
}
