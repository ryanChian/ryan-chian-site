"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import type { Point } from "@/lib/pointer";

/**
 * Returns a getter for an element's on-screen center, measured lazily and cached
 * until the page scrolls or resizes. Avoids a layout read on every pointer move.
 */
export function useAnchorCenter(ref: RefObject<HTMLElement | null>, yRatio = 0.5): () => Point | null {
  const cache = useRef<Point | null>(null);

  useEffect(() => {
    const invalidate = () => {
      cache.current = null;
    };
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    };
  }, []);

  return useCallback(() => {
    if (cache.current) return cache.current;
    const el = ref.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    cache.current = { x: r.left + r.width / 2, y: r.top + r.height * yRatio };
    return cache.current;
  }, [ref, yRatio]);
}
