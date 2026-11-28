"use client";

import { motion } from "framer-motion";
import { seeded } from "@/lib/water";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";
import { Cloud, type CloudShape } from "./overlays/Cloud";

/** top is the lane on wide screens, phoneTop on portrait phones. */
type DriftCloud = Readonly<{ top: string; phoneTop: string; width: string; duration: number; delay: number; depth: number; shape: CloudShape; opacity: number }>;

/**
 * Clouds in the open sky above the painting. Far ones are smaller, slower and move less with the pointer.
 * Their lanes keep clear of the hero text: above it on wide screens, between it and the city on phones,
 * so cream letters never sit on a pale cloud.
 */
const CLOUDS: readonly DriftCloud[] = [
  { top: "2.5%", phoneTop: "36%", width: "clamp(160px, 16vw, 260px)", duration: 150, delay: -40, depth: 10, shape: 0, opacity: 0.92 },
  { top: "5%", phoneTop: "42%", width: "clamp(130px, 13vw, 220px)", duration: 105, delay: -70, depth: 14, shape: 3, opacity: 0.95 },
  { top: "7.5%", phoneTop: "33%", width: "clamp(80px, 7.5vw, 120px)", duration: 230, delay: -20, depth: 6, shape: 4, opacity: 0.8 },
  { top: "1%", phoneTop: "46%", width: "clamp(110px, 10vw, 170px)", duration: 300, delay: -180, depth: 3, shape: 2, opacity: 0.6 },
];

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

function CloudLayer({ cloud }: Readonly<{ cloud: DriftCloud }>) {
  const { x, y } = usePointerParallax(cloud.depth);
  return (
    <motion.div className="sky-cloud" style={{ "--lane": cloud.top, "--lane-phone": cloud.phoneTop, x, y } as React.ComponentProps<typeof motion.div>["style"]}>
      <div className="sky-cloud-drift ambient" style={{ animationDuration: `${cloud.duration}s`, animationDelay: `${cloud.delay}s` }}>
        <Cloud shape={cloud.shape} style={{ width: cloud.width, opacity: cloud.opacity }} />
      </div>
    </motion.div>
  );
}

/** Full-screen sky above the painting: gradient, stars at night, drifting clouds, birds by day. */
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
      {CLOUDS.map((c) => (
        <CloudLayer key={`${c.top}-${c.shape}`} cloud={c} />
      ))}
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
