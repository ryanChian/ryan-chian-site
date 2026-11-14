"use client";

import { type MotionValue, motion, useTransform } from "framer-motion";
import { useRef } from "react";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { useRepel } from "@/hooks/useRepel";
import { PuffyFilter } from "./PuffyFilter";

const ENTRANCE_DELAY_S = 0.55;
const STAGGER_S = 0.07;
const REPEL_RADIUS = 210;
const REPEL_PUSH = 46;

/** Per-letter scroll exit: how far it lifts (vh), how much it turns and spreads. Varied so letters scatter. */
const EXIT_PATTERN = [
  { lift: 70, turn: -18, spread: -6 },
  { lift: 92, turn: 12, spread: -3 },
  { lift: 64, turn: -8, spread: -1 },
  { lift: 84, turn: 16, spread: 2 },
  { lift: 96, turn: -14, spread: -2 },
  { lift: 72, turn: 10, spread: 1 },
  { lift: 88, turn: -12, spread: 3 },
  { lift: 66, turn: 18, spread: 5 },
  { lift: 80, turn: -10, spread: 7 },
] as const;

/** Resting tilt (deg) and lift (em) per letter. */
const REST_POSE = [
  { tilt: -7, lift: 0.02 },
  { tilt: 4, lift: -0.03 },
  { tilt: -3, lift: 0.01 },
  { tilt: 6, lift: -0.02 },
  { tilt: -5, lift: -0.02 },
  { tilt: 3, lift: 0.02 },
  { tilt: -4, lift: -0.03 },
  { tilt: 5, lift: 0.01 },
  { tilt: -6, lift: -0.01 },
] as const;

type LetterProps = Readonly<{ char: string; index: number; progress: MotionValue<number> }>;

function PuffyLetter({ char, index, progress }: LetterProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const { isMotionOn } = useMotionPrefs();
  const repel = useRepel(anchorRef, REPEL_RADIUS, REPEL_PUSH);
  const exit = EXIT_PATTERN[index % EXIT_PATTERN.length];
  const pose = REST_POSE[index % REST_POSE.length];
  const exitY = useTransform(progress, [0, 1], ["0vh", `${-exit.lift}vh`]);
  const exitX = useTransform(progress, [0, 1], ["0vw", `${exit.spread}vw`]);
  const exitRotate = useTransform(progress, [0, 1], [0, exit.turn]);
  const exitOpacity = useTransform(progress, [0.35, 0.85], [1, 0]);
  const repelRotate = useTransform(repel.x, [-REPEL_PUSH, REPEL_PUSH], [-9, 9]);

  return (
    <span ref={anchorRef} className="relative inline-block">
      <motion.span
        className="block"
        style={isMotionOn ? { y: exitY, x: exitX, rotate: exitRotate, opacity: exitOpacity } : undefined}
      >
        <motion.span className="block" style={{ x: repel.x, y: repel.y, rotate: repelRotate }}>
          <motion.span
            className="block origin-bottom"
            initial={isMotionOn ? { y: "-120vh", scaleY: 1.25, scaleX: 0.85 } : false}
            animate={{ y: ["-120vh", "0vh", "-6vh", "0vh"], scaleY: [1.25, 0.72, 1.08, 1], scaleX: [0.85, 1.22, 0.95, 1] }}
            transition={{ duration: 1.15, times: [0, 0.5, 0.75, 1], ease: [0.2, 0.9, 0.3, 1], delay: ENTRANCE_DELAY_S + index * STAGGER_S }}
          >
            <span className="block" style={{ rotate: `${pose.tilt}deg`, translate: `0 ${pose.lift}em` }}>
              <span className="puffy-glyph">{char}</span>
            </span>
          </motion.span>
        </motion.span>
      </motion.span>
    </span>
  );
}

function Word({ text, offset, progress }: Readonly<{ text: string; offset: number; progress: MotionValue<number> }>) {
  return (
    <span className="flex items-end">
      {[...text].map((char, i) => (
        <PuffyLetter key={`${char}-${offset + i}`} char={char} index={offset + i} progress={progress} />
      ))}
    </span>
  );
}

/** "ryan chian" as giant inflated letters with a gap in the middle where the mascot stands. */
export function PuffyName({ progress }: Readonly<{ progress: MotionValue<number> }>) {
  return (
    <div className="puffy-name" aria-hidden="true">
      <PuffyFilter />
      <div className="puffy-word puffy-word--first">
        <Word text="ryan" offset={0} progress={progress} />
      </div>
      <div className="puffy-word puffy-word--last">
        <Word text="chian" offset={4} progress={progress} />
      </div>
    </div>
  );
}
