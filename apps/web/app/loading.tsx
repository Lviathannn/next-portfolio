"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const LOADER_TARGET = 94;
const LOADER_DURATION_SEC = 2.2;
const REDUCED_MOTION_PROGRESS = 64;

export default function Loading() {
  const prefersReducedMotion = useReducedMotion();
  const percentRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Modern browsers animate via CSS @property + counter() immediately on SSR frame 1
    // (works on hard refresh before React hydration as well as client navigations).
    const supportsCssProperty =
      typeof CSS !== "undefined" && "registerProperty" in CSS;

    if (supportsCssProperty) {
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    // Fallback for older browsers without CSS @property support: animate via Framer Motion.
    const pctEl = percentRef.current;
    const railEl = railRef.current;
    if (pctEl) pctEl.dataset.jsProgress = "true";
    if (railEl) railEl.dataset.jsProgress = "true";

    const setVisualProgress = (value: number) => {
      const clamped = Math.max(0, Math.min(100, value));
      if (railEl) {
        railEl.style.transform = `scaleX(${clamped / 100})`;
      }
      if (pctEl) {
        pctEl.textContent = String(Math.round(clamped)).padStart(2, "0");
      }
    };

    if (prefersReducedMotion) {
      setVisualProgress(REDUCED_MOTION_PROGRESS);
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    setVisualProgress(0);
    const controls = animate(0, LOADER_TARGET, {
      duration: LOADER_DURATION_SEC,
      ease: EASE_OUT,
      onUpdate: setVisualProgress,
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      controls.stop();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      data-page-loader=""
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="px-container dark:bg-primary fixed inset-0 z-50 flex flex-col justify-between bg-slate-100 py-8 sm:py-12"
    >
      {/* Top bar aligned to container edges */}
      <div className="flex items-center justify-between gap-4">
        <span className="relative inline-flex items-baseline">
          <span className="before:bg-accent_primary relative z-10 text-xl font-medium tracking-[-0.02em] text-slate-800 before:absolute before:top-0.5 before:-left-1 before:-z-10 before:h-3 before:w-3 before:rounded-full dark:text-white">
            Asrul
          </span>
          <span className="text-accent_hover dark:text-accent_primary text-lg font-medium">
            .()
          </span>
        </span>

        <span className="font-firacode inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span
            aria-hidden="true"
            className="bg-accent_hover dark:bg-accent_primary h-1.5 w-1.5 rounded-full"
          />
          Loading
        </span>
      </div>

      {/* Bottom architectural percentage & full-width progress rail */}
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Muhammad Asrul
            </p>
            <p className="font-firacode text-xs text-slate-500 dark:text-slate-400">
              Frontend Engineer
            </p>
          </div>

          <p className="font-firacode flex items-baseline gap-1 leading-none font-medium tracking-[-0.05em] text-slate-950 tabular-nums dark:text-white">
            <span
              ref={percentRef}
              className="page-load-counter text-6xl sm:text-8xl lg:text-[6.5rem]"
            />
            <span className="text-accent_hover dark:text-accent_primary text-2xl sm:text-4xl">
              %
            </span>
          </p>
        </div>

        {/* Full-width edge-to-edge hairline track */}
        <div className="h-[2px] w-full overflow-hidden bg-slate-200 dark:bg-white/10">
          <div
            ref={railRef}
            className="page-load-rail bg-accent_hover dark:bg-accent_primary h-full w-full origin-left will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
