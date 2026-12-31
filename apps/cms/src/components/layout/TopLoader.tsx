import { useEffect, useRef } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import NProgress from "nprogress";

NProgress.configure({
  showSpinner: false,
  minimum: 0.16,
  easing: "ease",
  speed: 320,
  trickleSpeed: 180,
});

/**
 * Global NProgress top loader integrated with TanStack Router navigations
 * and active TanStack Query requests.
 */
export function TopLoader() {
  const router = useRouter();
  const activeQueryCount = useIsFetching();

  const routeActiveRef = useRef(false);
  const queryActiveRef = useRef(false);
  const finishFrameRef = useRef<number | null>(null);

  // Sync with TanStack Router navigation lifecycle
  useEffect(() => {
    const cancelFinishFrame = () => {
      if (finishFrameRef.current !== null) {
        window.cancelAnimationFrame(finishFrameRef.current);
        finishFrameRef.current = null;
      }
    };

    const completeIfIdle = () => {
      if (routeActiveRef.current || queryActiveRef.current) return;
      cancelFinishFrame();
      // Wait one animation frame so fast local navigations still paint a clean sweep
      finishFrameRef.current = window.requestAnimationFrame(() => {
        finishFrameRef.current = null;
        if (!routeActiveRef.current && !queryActiveRef.current) {
          NProgress.done();
        }
      });
    };

    const unsubBeforeLoad = router.subscribe("onBeforeLoad", (event) => {
      if (!event.pathChanged && !event.hrefChanged) return;
      cancelFinishFrame();
      routeActiveRef.current = true;
      NProgress.start();
    });

    const unsubResolved = router.subscribe("onResolved", () => {
      routeActiveRef.current = false;
      completeIfIdle();
    });

    return () => {
      cancelFinishFrame();
      unsubBeforeLoad();
      unsubResolved();
      routeActiveRef.current = false;
      NProgress.done();
    };
  }, [router]);

  // Sync with active TanStack Query background/initial fetches
  useEffect(() => {
    if (activeQueryCount > 0) {
      queryActiveRef.current = true;
      if (!NProgress.isStarted()) {
        NProgress.start();
      }
      return;
    }

    queryActiveRef.current = false;
    if (!routeActiveRef.current && NProgress.isStarted()) {
      NProgress.done();
    }
  }, [activeQueryCount]);

  return null;
}
