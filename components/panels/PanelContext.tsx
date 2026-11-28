"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { hotspotForSection, type InterestId, type SectionId } from "@/lib/hotspots";

type Origin = Readonly<{ x: number; y: number }>;

type PanelState = Readonly<{
  open: SectionId | null;
  /** Viewport point the scene zooms toward: the object that opened the panel. */
  origin: Origin | null;
  /** Entry to scroll to inside the panel (the jersey opens Interests at basketball). */
  item: InterestId | null;
  /** opener is the button that was used, so focus can go back to it (Safari doesn't focus clicked buttons). */
  openSection: (section: SectionId, opener?: HTMLElement | null, item?: InterestId) => void;
  close: () => void;
  /** Called once the dialog has really closed and the room is interactive again. */
  restoreFocus: () => void;
}>;

const PanelContext = createContext<PanelState | null>(null);

/** Centre of the object that was used, or the section's first object when opened from the nav. */
function originFor(section: SectionId, opener?: HTMLElement | null): Origin | null {
  const el = opener?.dataset.hotspot ? opener : document.querySelector<HTMLElement>(`[data-hotspot="${hotspotForSection(section).id}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const inView = r.right > 0 && r.left < window.innerWidth;
  return inView ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}

/** Which panel is open, and where the scene zooms from. Focus goes back to whatever opened the panel. */
export function PanelProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [open, setOpen] = useState<SectionId | null>(null);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [item, setItem] = useState<InterestId | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const openSection = useCallback((section: SectionId, from?: HTMLElement | null, entry?: InterestId) => {
    if (from) opener.current = from;
    else if (!opener.current && document.activeElement instanceof HTMLElement) opener.current = document.activeElement;
    setOrigin(originFor(section, from));
    setItem(entry ?? null);
    setOpen(section);
  }, []);

  const close = useCallback(() => setOpen(null), []);

  const restoreFocus = useCallback(() => {
    const target = opener.current;
    opener.current = null;
    target?.focus({ preventScroll: true });
  }, []);

  const value = useMemo(() => ({ open, origin, item, openSection, close, restoreFocus }), [open, origin, item, openSection, close, restoreFocus]);
  return <PanelContext.Provider value={value}>{children}</PanelContext.Provider>;
}

export function usePanel(): PanelState {
  const ctx = useContext(PanelContext);
  if (!ctx) throw new Error("usePanel must be used inside PanelProvider");
  return ctx;
}
