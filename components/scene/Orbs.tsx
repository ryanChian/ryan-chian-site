"use client";

import { type MotionValue, motion, useTransform } from "framer-motion";
import { useRef } from "react";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { useRepel } from "@/hooks/useRepel";

type OrbSpec = Readonly<{
  id: string;
  kind: "pearl" | "capsule" | "glass";
  left: string;
  top: string;
  size: string;
  /** Capsule width multiplier. */
  stretch?: number;
  rotate?: number;
  depth: number;
  blur?: number;
  float: number;
  isDesktopOnly?: boolean;
}>;

const ORBS: readonly OrbSpec[] = [
  { id: "pearl-foreground", kind: "pearl", left: "-10%", top: "76%", size: "clamp(150px, 34vmin, 380px)", depth: 1.8, blur: 7, float: 9 },
  { id: "glass-lens", kind: "glass", left: "13%", top: "14%", size: "clamp(70px, 16vmin, 170px)", depth: 0.9, float: 10 },
  { id: "pearl-mid", kind: "pearl", left: "73%", top: "11%", size: "clamp(40px, 8.5vmin, 100px)", depth: 0.8, float: 8 },
  { id: "capsule", kind: "capsule", left: "83%", top: "71%", size: "clamp(34px, 5.4vmin, 64px)", stretch: 2.3, rotate: -28, depth: 1.2, float: 6 },
  { id: "glass-small", kind: "glass", left: "91%", top: "21%", size: "clamp(30px, 6vmin, 70px)", depth: 0.6, float: 7, isDesktopOnly: true },
  { id: "pearl-far", kind: "pearl", left: "42%", top: "7%", size: "clamp(12px, 2.4vmin, 28px)", depth: 0.4, blur: 2.5, float: 11 },
];

const REPEL_RADIUS = 240;
const REPEL_PUSH = 70;
const SCROLL_TRAVEL_VH = 60;

function Orb({ spec, progress }: Readonly<{ spec: OrbSpec; progress: MotionValue<number> }>) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const { isMotionOn } = useMotionPrefs();
  const repel = useRepel(anchorRef, REPEL_RADIUS, REPEL_PUSH * spec.depth);
  const scrollY = useTransform(progress, [0, 1], ["0vh", `${-SCROLL_TRAVEL_VH * spec.depth}vh`]);
  const width = spec.stretch ? `calc(${spec.size} * ${spec.stretch})` : spec.size;

  return (
    <div
      ref={anchorRef}
      className={`absolute${spec.isDesktopOnly ? " hidden md:block" : ""}`}
      style={{ left: spec.left, top: spec.top, width, height: spec.size }}
    >
      <motion.div className="h-full w-full" style={{ y: scrollY }}>
        <motion.div className="h-full w-full" style={{ x: repel.x, y: repel.y }}>
          <motion.div
            className={`h-full w-full ${spec.kind}`}
            style={{ rotate: spec.rotate ?? 0, filter: spec.blur ? `blur(${spec.blur}px)` : undefined, fontSize: spec.size }}
            animate={isMotionOn ? { y: [0, -18, 0], rotate: [(spec.rotate ?? 0) - 4, (spec.rotate ?? 0) + 4, (spec.rotate ?? 0) - 4] } : { y: 0, rotate: spec.rotate ?? 0 }}
            transition={{ duration: spec.float, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Orbs({ progress }: Readonly<{ progress: MotionValue<number> }>) {
  return (
    <div className="layer" aria-hidden="true">
      {ORBS.map((spec) => (
        <Orb key={spec.id} spec={spec} progress={progress} />
      ))}
    </div>
  );
}
