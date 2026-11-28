"use client";

import { seeded } from "@/lib/water";

type BirdFlight = Readonly<{ top: string; duration: number; delay: number; scale: number }>;

const FLIGHTS: readonly BirdFlight[] = [
  { top: "36%", duration: 30, delay: -8, scale: 0.9 },
  { top: "42%", duration: 41, delay: -27, scale: 0.7 },
];

type Star = Readonly<{ x: number; y: number; size: number; delay: number; duration: number }>;

const STARS: readonly Star[] = (() => {
  const rand = seeded(11);
  return Array.from({ length: 46 }, () => ({
    x: rand() * 100,
    y: rand() * 42,
    size: 1 + rand() * 2.2,
    delay: -rand() * 6,
    duration: 2.5 + rand() * 4,
  }));
})();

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
      <div className="stars">
        {STARS.map((s) => (
          <span
            key={`${s.x.toFixed(3)}-${s.y.toFixed(3)}`}
            className="star anim"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
          />
        ))}
      </div>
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
