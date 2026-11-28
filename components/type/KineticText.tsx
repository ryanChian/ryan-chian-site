"use client";

import { motion } from "framer-motion";
import { Fragment, useEffect, useRef } from "react";
import { splitGraphemes } from "@/lib/kinetic";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";

type KineticTextProps = Readonly<{
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
  id?: string;
  /** Seconds before the first letter starts. */
  delay?: number;
  /** Seconds between letters. */
  stagger?: number;
  /** How far, in em, letters near the pointer rise toward it. 0 turns it off. */
  reach?: number;
  /** How far, in em, the letter under the pointer lifts. */
  hoverLift?: number;
  /**
   * rise: letters float up and sharpen. flip: each letter flips in on the X axis from a blur.
   * type: letters appear one at a time behind a blinking caret.
   */
  entrance?: Entrance;
}>;

export type Entrance = "rise" | "flip" | "type";

type Motion = Readonly<{ initial: Record<string, string | number>; animate: Record<string, string | number> }>;

const ENTRANCES: Readonly<Record<Entrance, Motion>> = {
  rise: { initial: { y: "0.55em", opacity: 0, filter: "blur(6px)" }, animate: { y: 0, opacity: 1, filter: "blur(0px)" } },
  flip: {
    initial: { rotateX: -92, y: "0.18em", opacity: 0, filter: "blur(10px)", transformPerspective: 700 },
    animate: { rotateX: 0, y: 0, opacity: 1, filter: "blur(0px)", transformPerspective: 700 },
  },
  type: { initial: { opacity: 0 }, animate: { opacity: 1 } },
};

const ENTER = { type: "spring", stiffness: 170, damping: 22, mass: 0.9 } as const;
const FLIP = { type: "spring", stiffness: 120, damping: 16, mass: 0.9 } as const;
/** How long the caret keeps blinking after the last letter, before it fades. */
const CARET_LINGER_S = 1.4;

/**
 * The typing caret rides just after the letter being typed: each letter has one, shown only for its own
 * moment; the last one stays and blinks for a beat, then fades. Pure CSS, so it costs nothing per frame.
 */
function TypeCaret({ start, step, isLast }: Readonly<{ start: number; step: number; isLast: boolean }>) {
  const style = { "--caret-start": `${start}s`, "--caret-step": `${step}s`, "--caret-linger": `${CARET_LINGER_S}s` } as React.CSSProperties;
  return <span className={`type-caret anim${isLast ? " type-caret--last" : ""}`} style={style} aria-hidden="true" />;
}

function transitionFor(entrance: Entrance, start: number) {
  if (entrance === "type") return { duration: 0.01, delay: start };
  const spring = entrance === "flip" ? FLIP : ENTER;
  return { ...spring, delay: start, filter: { duration: entrance === "flip" ? 0.7 : 0.5, delay: start } };
}
const HOVER_SPRING = { type: "spring", stiffness: 420, damping: 16 } as const;
/** Pointer distance (px) within which letters respond. */
const REACH_RADIUS = 140;

/** Letters near the pointer lift a little, falling off with distance. Writes a CSS variable, no re-renders. */
function useProximityLift(reach: number) {
  const ref = useRef<HTMLElement>(null);
  const { tick, x, y, isFinePointer } = usePointer();
  const { isMotionOn } = useMotionPrefs();

  useEffect(() => {
    const root = ref.current;
    if (!root || !isFinePointer || !isMotionOn || reach === 0) return;
    const glyphs = Array.from(root.querySelectorAll<HTMLElement>(".kinetic-glyph"));
    const update = () => {
      const px = x.get();
      const py = y.get();
      for (const g of glyphs) {
        const r = g.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / REACH_RADIUS);
        g.style.setProperty("--near", (k * k).toFixed(3));
      }
    };
    // at most one measurement per frame, however many pointer events arrive
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    const unsubscribe = tick.on("change", schedule);
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      glyphs.forEach((g) => g.style.removeProperty("--near"));
    };
  }, [tick, x, y, isFinePointer, isMotionOn, reach]);

  return ref;
}

/**
 * Text that rises in letter by letter, then keeps a slow wave running through it. Letters near the pointer
 * lift toward it, and a hovered letter lifts further. Screen readers get the plain text from a hidden copy.
 */
export function KineticText({ text, as = "p", className, id, delay = 0, stagger = 0.045, reach = 0.08, hoverLift = 0.16, entrance = "rise" }: KineticTextProps) {
  const Tag = as;
  const ref = useProximityLift(reach);
  const words = text.split(" ");
  const pose = ENTRANCES[entrance];
  const letterCount = words.reduce((n, w) => n + splitGraphemes(w).length, 0);
  let index = 0;
  return (
    <Tag ref={ref as React.Ref<never>} className={`kinetic ${className ?? ""}`} id={id} style={{ "--reach": `${reach}em` } as React.CSSProperties}>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <Fragment key={`${word}-${w}`}>
          <span className="kinetic-word" aria-hidden="true">
            {splitGraphemes(word).map((char) => {
              const i = index++;
              return (
                <motion.span
                  key={i}
                  className="kinetic-enter"
                  initial={pose.initial}
                  animate={pose.animate}
                  transition={transitionFor(entrance, delay + i * stagger)}
                >
                  <span className="kinetic-wave anim" style={{ "--i": i } as React.CSSProperties}>
                    <motion.span className="kinetic-glyph" whileHover={{ y: `-${hoverLift}em`, scale: 1.08 }} transition={HOVER_SPRING}>
                      {char}
                    </motion.span>
                  </span>
                  {entrance === "type" && <TypeCaret start={delay + i * stagger} step={stagger} isLast={i === letterCount - 1} />}
                </motion.span>
              );
            })}
          </span>
          {w < words.length - 1 && " "}
        </Fragment>
      ))}
    </Tag>
  );
}
