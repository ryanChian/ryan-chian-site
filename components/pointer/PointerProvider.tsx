"use client";

import { type MotionValue, useMotionValue } from "framer-motion";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type PointerState = Readonly<{
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Increments once per pointer event, after x and y are both updated. Subscribe to this. */
  tick: MotionValue<number>;
  /** Mouse or trackpad (hover-capable, precise). False on touch screens. */
  isFinePointer: boolean;
}>;

const PointerContext = createContext<PointerState | null>(null);

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function PointerProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tick = useMotionValue(0);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    x.set(window.innerWidth / 2);
    y.set(window.innerHeight * 0.4);
    const query = window.matchMedia(FINE_POINTER_QUERY);
    const syncQuery = () => setIsFinePointer(query.matches);
    syncQuery();
    query.addEventListener("change", syncQuery);
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      tick.set(tick.get() + 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      query.removeEventListener("change", syncQuery);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, [x, y, tick]);

  const value = useMemo(() => ({ x, y, tick, isFinePointer }), [x, y, tick, isFinePointer]);
  return <PointerContext.Provider value={value}>{children}</PointerContext.Provider>;
}

export function usePointer(): PointerState {
  const ctx = useContext(PointerContext);
  if (!ctx) throw new Error("usePointer must be used inside PointerProvider");
  return ctx;
}
