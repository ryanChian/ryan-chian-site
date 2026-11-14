"use client";

import { motion } from "framer-motion";

const RAYS = 7;
const DISTANCE = 120;

/** One burst of little four-point stars flying outward. Parent removes it after it finishes. */
export function SparkleBurst() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[38%]" aria-hidden="true">
      {Array.from({ length: RAYS }, (_, i) => {
        const angle = (i / RAYS) * Math.PI * 2 - Math.PI / 2;
        const size = 14 + (i % 3) * 6;
        return (
          <motion.svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 20 20"
            className="absolute -translate-x-1/2 -translate-y-1/2"
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(angle) * DISTANCE, y: Math.sin(angle) * DISTANCE, scale: 1, opacity: 0, rotate: 90 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill={i % 2 ? "#FFD2A1" : "#FFF6EE"} />
          </motion.svg>
        );
      })}
    </div>
  );
}
