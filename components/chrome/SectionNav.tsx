"use client";

import { NAV_ORDER, hotspotForSection } from "@/lib/hotspots";
import { usePanel } from "@/components/panels/PanelContext";

/** The desk and shelf sections, for people who would rather not explore. Interests lives on the wall only. */
export function SectionNav() {
  const { open, openSection } = usePanel();
  return (
    <ul className="section-nav">
      {NAV_ORDER.map(hotspotForSection).map((h) => (
        <li key={h.section}>
          <button type="button" className="nav-btn" data-cursor="link" aria-current={open === h.section ? "page" : undefined} onClick={(e) => openSection(h.section, e.currentTarget)}>
            {h.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
