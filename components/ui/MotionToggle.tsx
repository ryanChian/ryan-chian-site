"use client";

import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { Magnetic } from "./Magnetic";

/** Lets visitors stop the constant motion (WCAG 2.2.2). Hidden when the system already reduces motion. */
export function MotionToggle() {
  const { isPaused, isSystemReduced, togglePaused } = useMotionPrefs();
  if (isSystemReduced) return null;
  return (
    <Magnetic>
      <button type="button" className="chip chip--icon" data-cursor="link" aria-label="Pause motion" title={isPaused ? "Play motion" : "Pause motion"} aria-pressed={isPaused} onClick={togglePaused}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          {isPaused ? <path d="M3 1.5 L10.5 6 L3 10.5Z" fill="currentColor" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />}
        </svg>
      </button>
    </Magnetic>
  );
}
