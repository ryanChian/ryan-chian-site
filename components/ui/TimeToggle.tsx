"use client";

import { SCENES } from "@/lib/scenes";
import type { TimeId } from "@/lib/time-of-day";
import { useTime } from "@/components/time/TimeProvider";

const ICONS: Readonly<Record<TimeId, React.ReactNode>> = {
  sunrise: (
    <>
      <path d="M3 12.5h12" />
      <path d="M5.5 12.5a3.5 3.5 0 0 1 7 0" />
      <path d="M9 3.5v2.2M4.2 6.8l1.4 1.2M13.8 6.8l-1.4 1.2" />
    </>
  ),
  sunset: (
    <>
      <path d="M3 12.5h12" />
      <path d="M5.5 12.5a3.5 3.5 0 0 1 7 0" />
      <path d="M3.5 15.2h11" opacity="0.55" />
    </>
  ),
  night: <path d="M12.8 11.6A5 5 0 0 1 7 4.2a5 5 0 1 0 5.8 7.4Z" />,
};

/** Sunrise, sunset or night for this visit. Night is selected to start. */
export function TimeToggle() {
  const { time, setTime } = useTime();
  return (
    <div className="time-toggle" role="group" aria-label="Time of day">
      {SCENES.map((s) => (
        <button
          key={s.id}
          type="button"
          className="time-btn"
          data-cursor="link"
          aria-pressed={time === s.id}
          aria-label={s.label}
          title={s.label}
          onClick={() => setTime(s.id)}
        >
          <svg width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[s.id]}
          </svg>
        </button>
      ))}
    </div>
  );
}
