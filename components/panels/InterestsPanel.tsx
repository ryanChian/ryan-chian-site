"use client";

import { useEffect } from "react";
import { INTERESTS } from "@/lib/content";
import { usePanel } from "./PanelContext";

/** Wait for the panel to finish rising in before scrolling to the entry the object asked for. */
const SCROLL_DELAY_MS = 650;

export function InterestsPanel() {
  const { item } = usePanel();

  useEffect(() => {
    if (!item) return;
    const timer = window.setTimeout(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(`interest-${item}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }, SCROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [item]);

  return (
    <ul className="interests">
      {INTERESTS.map((i) => (
        <li key={i.id} id={`interest-${i.id}`} className="interest" data-current={item === i.id}>
          <h3 className="interest-title">{i.title}</h3>
          {i.summary && <p className="interest-summary">{i.summary}</p>}
        </li>
      ))}
    </ul>
  );
}
