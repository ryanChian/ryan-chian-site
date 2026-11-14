"use client";

import { createContext, useCallback, useContext, useMemo, useRef } from "react";

type HopBus = Readonly<{ hop: () => void; subscribe: (fn: () => void) => () => void }>;

const HopContext = createContext<HopBus | null>(null);

/** Lets the HTML overlay button make the 3D character hop. */
export function HopProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const listeners = useRef(new Set<() => void>());
  const hop = useCallback(() => listeners.current.forEach((fn) => fn()), []);
  const subscribe = useCallback((fn: () => void) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);
  const value = useMemo(() => ({ hop, subscribe }), [hop, subscribe]);
  return <HopContext.Provider value={value}>{children}</HopContext.Provider>;
}

export function useHopBus(): HopBus | null {
  return useContext(HopContext);
}
