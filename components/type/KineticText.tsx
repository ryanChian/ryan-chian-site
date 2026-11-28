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
}>;

const ENTER = { type: "spring", stiffness: 170, damping: 22, mass: 0.9 } as const;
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
export function KineticText({ text, as = "p", className, id, delay = 0, stagger = 0.045, reach = 0.08 }: KineticTextProps) {
  const Tag = as;
  const ref = useProximityLift(reach);
  const words = text.split(" ");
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
                  initial={{ y: "0.55em", opacity: 0, filter: "blur(6px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  transition={{ ...ENTER, delay: delay + i * stagger, filter: { duration: 0.5, delay: delay + i * stagger } }}
                >
                  <span className="kinetic-wave anim" style={{ "--i": i } as React.CSSProperties}>
                    <motion.span className="kinetic-glyph" whileHover={{ y: "-0.16em", scale: 1.05 }} transition={HOVER_SPRING}>
                      {char}
                    </motion.span>
                  </span>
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
