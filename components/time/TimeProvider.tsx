"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_TIME_MODE, TIME_STORAGE_KEY, parseTimeMode, resolveTime, timeForHour, type TimeId, type TimeMode } from "@/lib/time-of-day";

type TimeState = Readonly<{ time: TimeId; mode: TimeMode; setMode: (mode: TimeMode) => void }>;

const TimeContext = createContext<TimeState | null>(null);
/** How often auto mode re-reads the clock. */
const CLOCK_CHECK_MS = 60_000;

/* ---- the visitor's choice, kept in sessionStorage for this visit ---- */

const modeListeners = new Set<() => void>();
let storedMode: TimeMode | null = null;

function readMode(): TimeMode {
  if (storedMode !== null) return storedMode;
  try {
    storedMode = parseTimeMode(window.sessionStorage.getItem(TIME_STORAGE_KEY));
  } catch {
    storedMode = DEFAULT_TIME_MODE;
  }
  return storedMode;
}

function writeMode(mode: TimeMode) {
  storedMode = mode;
  try {
    if (mode === DEFAULT_TIME_MODE) window.sessionStorage.removeItem(TIME_STORAGE_KEY);
    else window.sessionStorage.setItem(TIME_STORAGE_KEY, mode);
  } catch {
    // storage blocked (private mode): the choice still applies for this page view
  }
  modeListeners.forEach((l) => l());
}

function subscribeMode(listener: () => void) {
  modeListeners.add(listener);
  return () => modeListeners.delete(listener);
}

/* ---- the clock ---- */

function subscribeClock(listener: () => void) {
  const timer = window.setInterval(listener, CLOCK_CHECK_MS);
  return () => window.clearInterval(timer);
}
const clockTime = (): TimeId => timeForHour(new Date().getHours());

const noopSubscribe = () => () => {};

/**
 * Which painting is showing: night unless the visitor picks another, or Auto to follow their clock. The
 * inline boot script set data-time on <html> before paint; after hydration this keeps it in sync. CSS
 * does the crossfade.
 */
export function TimeProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const mode = useSyncExternalStore(subscribeMode, readMode, () => DEFAULT_TIME_MODE);
  const clock = useSyncExternalStore(subscribeClock, clockTime, () => "sunset" as const);
  // false while hydrating, so the server's placeholder time is never written over the boot script's
  const isHydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const time = mode === "auto" ? clock : resolveTime(mode, new Date());

  useEffect(() => {
    if (isHydrated) document.documentElement.dataset.time = time;
  }, [time, isHydrated]);

  const value = useMemo(() => ({ time, mode, setMode: writeMode }), [time, mode]);
  return <TimeContext.Provider value={value}>{children}</TimeContext.Provider>;
}

export function useTime(): TimeState {
  const ctx = useContext(TimeContext);
  if (!ctx) throw new Error("useTime must be used inside TimeProvider");
  return ctx;
}
