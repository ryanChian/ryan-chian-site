"use client";

import { motion } from "framer-motion";
import { Fragment } from "react";
import { splitGraphemes } from "@/lib/kinetic";

type KineticTextProps = Readonly<{
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
  id?: string;
  /** Seconds before the first letter starts. */
  delay?: number;
  /** Seconds between letters. */
  stagger?: number;
}>;

const ENTER_SPRING = { type: "spring", stiffness: 340, damping: 17, mass: 0.8 } as const;
const HOVER_SPRING = { type: "spring", stiffness: 520, damping: 12 } as const;

/**
 * Text that drops in letter by letter, then keeps floating in a slow wave.
 * Each letter hops when hovered. Screen readers read the plain text from a visually hidden copy.
 */
export function KineticText({ text, as = "p", className, id, delay = 0, stagger = 0.045 }: KineticTextProps) {
  const Tag = as;
  const words = text.split(" ");
  let index = 0;
  return (
    <Tag className={`kinetic ${className ?? ""}`} id={id}>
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
                initial={{ y: "0.8em", opacity: 0, rotate: i % 2 ? 14 : -14, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
                transition={{ ...ENTER_SPRING, delay: delay + i * stagger }}
              >
                <span className="kinetic-wave anim" style={{ "--i": i } as React.CSSProperties}>
                  <motion.span className="kinetic-glyph" whileHover={{ y: "-0.2em", rotate: i % 2 ? 9 : -9, scale: 1.14 }} transition={HOVER_SPRING}>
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
