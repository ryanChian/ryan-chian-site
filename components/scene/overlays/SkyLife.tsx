"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";
import { Cloud, type CloudShape } from "./Cloud";

type DriftCloud = Readonly<{ top: string; width: string; duration: number; delay: number; depth: number; shape: CloudShape; opacity: number }>;

/** Clouds in the open sky above the painting. Far clouds are smaller, slower, and move less with the pointer. */
const CLOUDS: readonly DriftCloud[] = [
  { top: "9%", width: "clamp(170px, 20vw, 330px)", duration: 150, delay: -40, depth: 10, shape: 0, opacity: 0.95 },
  { top: "44%", width: "clamp(150px, 17vw, 280px)", duration: 120, delay: -95, depth: 16, shape: 3, opacity: 1 },
  { top: "27%", width: "clamp(140px, 16vw, 260px)", duration: 230, delay: -150, depth: 4, shape: 2, opacity: 0.75 },
  { top: "18%", width: "clamp(90px, 10vw, 160px)", duration: 190, delay: -20, depth: 6, shape: 4, opacity: 0.85 },
  { top: "52%", width: "clamp(120px, 14vw, 220px)", duration: 260, delay: -60, depth: 3, shape: 2, opacity: 0.6 },
];

type BirdFlight = Readonly<{ top: string; duration: number; delay: number; scale: number }>;

/** Flights stay below the title band so birds never thread through the letters. */
const FLIGHTS: readonly BirdFlight[] = [
  { top: "48%", duration: 26, delay: -6, scale: 1 },
  { top: "55%", duration: 34, delay: -21, scale: 0.8 },
];

function Bird() {
  return (
    <svg className="bird" viewBox="0 0 24 12" aria-hidden="true">
      <path className="bird-wings" d="M1 3 Q6 1 12 8 Q18 1 23 3" fill="none" stroke="var(--line)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function CloudLayer({ cloud, scrollY }: Readonly<{ cloud: DriftCloud; scrollY: MotionValue<number> }>) {
  const { x, y } = usePointerParallax(cloud.depth);
  // Clouds slide up a little slower than the page scrolls, so they read as far away.
  const scrollShift = useTransform(scrollY, (v) => v * -0.04 * cloud.depth);
  const combinedY = useTransform([y, scrollShift] as const, ([a, b]: number[]) => a + b);
  return (
    <motion.div className="sky-cloud" style={{ top: cloud.top, x, y: combinedY }}>
      <div className="sky-cloud-drift anim" style={{ animationDuration: `${cloud.duration}s`, animationDelay: `${cloud.delay}s` }}>
        <Cloud shape={cloud.shape} style={{ width: cloud.width, opacity: cloud.opacity }} />
      </div>
    </motion.div>
  );
}

/** One shared sky for every backdrop, so a crossfade never shows two sets of clouds. Colors follow the current backdrop. */
export function SkyLife({ scrollY, isLight }: Readonly<{ scrollY: MotionValue<number>; isLight: boolean }>) {
  const clouds = isLight ? CLOUDS.slice(0, 3) : CLOUDS;
  const flights = isLight ? FLIGHTS.slice(0, 1) : FLIGHTS;
  return (
    <div className="sky-life" aria-hidden="true">
      {clouds.map((c) => (
        <CloudLayer key={`${c.top}-${c.shape}`} cloud={c} scrollY={scrollY} />
      ))}
      {flights.map((f) => (
        <div key={f.top} className="flock anim" style={{ top: f.top, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s`, scale: f.scale }}>
          <Bird />
          <Bird />
          <Bird />
        </div>
      ))}
    </div>
  );
}
