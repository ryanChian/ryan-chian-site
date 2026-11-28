"use client";

import { buildStars } from "@/lib/stars";
import { Stars } from "./Stars";

type BirdFlight = Readonly<{ top: string; duration: number; delay: number; scale: number }>;

const FLIGHTS: readonly BirdFlight[] = [
  { top: "36%", duration: 30, delay: -8, scale: 0.9 },
  { top: "42%", duration: 41, delay: -27, scale: 0.7 },
];

/** Stars in the open sky above the painting, seen on screens taller than the room. */
const SKY_STARS = buildStars(11, 46, { x: [0, 100], y: [0, 42] });

function Bird() {
  return (
    <svg className="bird" viewBox="0 0 24 12" aria-hidden="true">
      <path className="bird-wings anim" d="M1 3 Q6 1 12 8 Q18 1 23 3" fill="none" stroke="var(--line)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Full-screen sky above the painting: gradient, stars at night, birds by day. */
export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <Stars stars={SKY_STARS} />
      <div className="flocks">
        {FLIGHTS.map((f) => (
          <div key={f.top} className="flock anim" style={{ top: f.top, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s`, scale: f.scale }}>
            <Bird />
            <Bird />
            <Bird />
          </div>
        ))}
      </div>
    </div>
  );
}
