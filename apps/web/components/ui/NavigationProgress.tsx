"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function isModifiedEvent(event: MouseEvent): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function getInternalNavigationTarget(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute("href");
  if (!href) return null;

  if (
    anchor.hasAttribute("download") ||
    (anchor.target && anchor.target !== "_self") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("javascript:") ||
    href.startsWith("#")
  ) {
    return null;
  }

  try {
    const targetUrl = new URL(anchor.href, window.location.href);
    const currentUrl = new URL(window.location.href);

    if (targetUrl.origin !== currentUrl.origin) return null;

    const targetPath = `${targetUrl.pathname}${targetUrl.search}`;
    const currentPath = `${currentUrl.pathname}${currentUrl.search}`;
    if (targetPath === currentPath) return null;

    return targetPath;
  } catch {
    return null;
  }
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const scaleX = useMotionValue(0);
  const opacity = useMotionValue(0);

  const percentRef = useRef<HTMLSpanElement>(null);
  const currentValueRef = useRef(0);
  const isRunningRef = useRef(false);
  const progressAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const opacityAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const setVisualProgress = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(100, value));
      currentValueRef.current = clamped;
      scaleX.set(clamped / 100);
      if (percentRef.current) {
        percentRef.current.textContent = `${String(Math.round(clamped)).padStart(2, "0")}%`;
      }
    },
    [scaleX],
  );

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const stopAnimations = useCallback(() => {
    progressAnimRef.current?.stop();
    opacityAnimRef.current?.stop();
  }, []);

  const finishProgress = useCallback(() => {
    clearSafetyTimer();
    if (!isRunningRef.current) return;
    isRunningRef.current = false;

    stopAnimations();

    const finishDuration = prefersReducedMotion ? 0.01 : 0.22;
    const fadeDuration = prefersReducedMotion ? 0.01 : 0.22;

    progressAnimRef.current = animate(currentValueRef.current, 100, {
      duration: finishDuration,
      ease: EASE_OUT,
      onUpdate: setVisualProgress,
      onComplete: () => {
        opacityAnimRef.current = animate(opacity, 0, {
          duration: fadeDuration,
          ease: EASE_OUT,
          onComplete: () => {
            if (!isRunningRef.current) {
              setVisualProgress(0);
            }
          },
        });
      },
    });
  }, [
    clearSafetyTimer,
    opacity,
    prefersReducedMotion,
    setVisualProgress,
    stopAnimations,
  ]);

  const startProgress = useCallback(() => {
    clearSafetyTimer();
    stopAnimations();

    isRunningRef.current = true;
    setVisualProgress(8);
    opacity.set(1);

    if (prefersReducedMotion) {
      setVisualProgress(76);
    } else {
      progressAnimRef.current = animate(8, 88, {
        duration: 2.2,
        ease: EASE_OUT,
        onUpdate: setVisualProgress,
      });
    }

    safetyTimerRef.current = window.setTimeout(() => {
      finishProgress();
    }, 8000);
  }, [
    clearSafetyTimer,
    finishProgress,
    opacity,
    prefersReducedMotion,
    setVisualProgress,
    stopAnimations,
  ]);

  const routeKey = `${pathname}?${searchParams.toString()}`;
  const previousRouteKeyRef = useRef(routeKey);

  useEffect(() => {
    if (previousRouteKeyRef.current !== routeKey) {
      previousRouteKeyRef.current = routeKey;
      finishProgress();
    }
  }, [routeKey, finishProgress]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedEvent(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      if (getInternalNavigationTarget(anchor)) {
        startProgress();
      }
    };

    const handlePopState = () => {
      startProgress();
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearSafetyTimer();
      stopAnimations();
    };
  }, [clearSafetyTimer, startProgress, stopAnimations]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
    >
      {/* Top 2px precision rail */}
      <div className="h-[2px] w-full bg-slate-200/40 dark:bg-white/[0.06]">
        <motion.div
          style={{ scaleX }}
          className="bg-accent_hover dark:bg-accent_primary h-full w-full origin-left will-change-transform"
        />
      </div>

      {/* Quiet percentage readout anchored top-right */}
      <div className="px-container mt-3 flex justify-end">
        <div className="font-firacode dark:bg-primary/90 inline-flex items-center gap-2 rounded-md border border-slate-200/90 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-900 tabular-nums backdrop-blur-sm dark:border-white/10 dark:text-slate-100">
          <span className="bg-accent_hover dark:bg-accent_primary h-1.5 w-1.5 rounded-full" />
          <span ref={percentRef}>00%</span>
        </div>
      </div>
    </motion.div>
  );
}
