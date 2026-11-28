"use client";

import { MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type MotionPrefs = Readonly<{
  /** True when animation should run: no system reduce setting and not paused by the visitor. */
  isMotionOn: boolean;
  isSystemReduced: boolean;
  isPaused: boolean;
  togglePaused: () => void;
}>;

const MotionPrefsContext = createContext<MotionPrefs | null>(null);
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/** Live system setting. Starts false on server and client so hydration matches, then syncs. */
function useSystemReducedMotion(): boolean {
  const [isReduced, setIsReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(REDUCE_QUERY);
    const sync = () => setIsReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return isReduced;
}

export function MotionPrefsProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const isSystemReduced = useSystemReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const togglePaused = useCallback(() => setIsPaused((p) => !p), []);
  const isMotionOn = !isSystemReduced && !isPaused;

  useEffect(() => {
    document.documentElement.dataset.motion = isMotionOn ? "on" : "off";
  }, [isMotionOn]);

  useEffect(() => {
    document.documentElement.dataset.paused = String(isPaused);
  }, [isPaused]);

  const value = useMemo(
    () => ({ isMotionOn, isSystemReduced, isPaused, togglePaused }),
    [isMotionOn, isSystemReduced, isPaused, togglePaused],
  );

  return (
    <MotionPrefsContext.Provider value={value}>
      {/* "user" lets framer read the system setting itself on first paint, before our effect syncs. */}
      <MotionConfig reducedMotion={isPaused ? "always" : "user"}>{children}</MotionConfig>
    </MotionPrefsContext.Provider>
  );
}

export function useMotionPrefs(): MotionPrefs {
  const ctx = useContext(MotionPrefsContext);
  if (!ctx) throw new Error("useMotionPrefs must be used inside MotionPrefsProvider");
  return ctx;
}
