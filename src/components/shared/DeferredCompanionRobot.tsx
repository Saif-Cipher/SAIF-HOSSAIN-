"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const LazyCompanionRobot = dynamic(
  () => import("./CompanionRobot").then((m) => m.CompanionRobot),
  { ssr: false }
);

/**
 * Code-splits CompanionRobot off the critical initial bundle and mounts it once
 * the browser hits idle after initial hydration so Hero LCP/TBT remain unblocked.
 */
export function DeferredCompanionRobot() {
  const [mountRobot, setMountRobot] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(() => setMountRobot(true), { timeout: 1200 });
      return () => win.cancelIdleCallback?.(id);
    }

    const t = window.setTimeout(() => setMountRobot(true), 450);
    return () => window.clearTimeout(t);
  }, []);

  if (!mountRobot) return null;
  return <LazyCompanionRobot />;
}
