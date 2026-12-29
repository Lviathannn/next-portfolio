import { useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";
import { cmsNavItems } from "./nav-items";

type CmsSidebarProps = {
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <div className="flex h-full flex-col bg-[#090a0e]">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="focus-visible:ring-ring inline-flex items-center rounded-md px-1 py-1 focus-visible:ring-2 focus-visible:outline-none"
        >
          <BrandLogo name="Asrul CMS" />
        </Link>

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="text-muted-foreground hover:text-foreground flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 hover:bg-white/[0.06] lg:hidden"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Primary navigation */}
      <nav
        aria-label="CMS sections"
        className="flex-1 overflow-y-auto px-3 py-2"
      >
        <p className="text-muted-foreground/80 mb-2 px-2.5 text-xs font-medium">
          Workspace
        </p>

        <ul className="space-y-1">
          {cmsNavItems.map((item) => {
            const isActive =
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;

            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group focus-visible:ring-ring relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "text-foreground bg-white/[0.07] ring-1 ring-white/[0.08] ring-inset"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]",
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-primary absolute top-2 bottom-2 left-0 w-[2px] rounded-full"
                    />
                  )}
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    className={cn(
                      "shrink-0 transition-colors duration-150",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-slate-300",
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Single live-site link anchored quietly at the bottom */}
      <div className="shrink-0 p-3">
        <a
          href="https://www.asrul-portfolio.web.id"
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground hover:text-foreground flex h-9 items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 font-mono text-xs transition-[background-color,border-color,color] duration-150 hover:border-white/15 hover:bg-white/[0.05]"
        >
          <span className="truncate">asrul-portfolio.web.id</span>
          <ArrowUpRight size={14} strokeWidth={1.5} className="shrink-0" />
        </a>
      </div>
    </div>
  );
}

export function CmsSidebar({ mobileOpen, onCloseMobile }: CmsSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop persistent sidebar rail */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] border-r border-white/[0.08] shadow-2xl">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
