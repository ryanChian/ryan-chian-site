"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_TIME, TIME_STORAGE_KEY, parseTime, type TimeId } from "@/lib/time-of-day";

type TimeState = Readonly<{ time: TimeId; setTime: (time: TimeId) => void }>;

const TimeContext = createContext<TimeState | null>(null);

/* ---- the visitor's choice, kept in sessionStorage for this visit ---- */

const listeners = new Set<() => void>();
let stored: TimeId | null = null;

function readTime(): TimeId {
  if (stored !== null) return stored;
  try {
    stored = parseTime(window.sessionStorage.getItem(TIME_STORAGE_KEY));
  } catch {
    stored = DEFAULT_TIME;
  }
  return stored;
}

function writeTime(time: TimeId) {
  stored = time;
  try {
    if (time === DEFAULT_TIME) window.sessionStorage.removeItem(TIME_STORAGE_KEY);
    else window.sessionStorage.setItem(TIME_STORAGE_KEY, time);
  } catch {
    // storage blocked (private mode): the choice still applies for this page view
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const noopSubscribe = () => () => {};

/**
 * Which painting is showing: night unless the visitor picks sunrise or sunset. The inline boot script set
 * data-time on <html> before paint; after hydration this keeps it in sync. CSS does the crossfade.
 */
export function TimeProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const time = useSyncExternalStore(subscribe, readTime, () => DEFAULT_TIME);
  // false while hydrating, so the server's placeholder time is never written over the boot script's
  const isHydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    if (isHydrated) document.documentElement.dataset.time = time;
  }, [time, isHydrated]);

  const value = useMemo(() => ({ time, setTime: writeTime }), [time]);
  return <TimeContext.Provider value={value}>{children}</TimeContext.Provider>;
}

export function useTime(): TimeState {
  const ctx = useContext(TimeContext);
  if (!ctx) throw new Error("useTime must be used inside TimeProvider");
  return ctx;
}
