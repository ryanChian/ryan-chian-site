"use client";

import { motion, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import { magnetPull } from "@/lib/pointer";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";

const SPRING = { stiffness: 260, damping: 18, mass: 0.5 } as const;

/** Pulls its child toward the pointer while hovered, then springs back. */
export function Magnetic({ children, strength = 0.3 }: Readonly<{ children: React.ReactNode; strength?: number }>) {
  const ref = useRef<HTMLDivElement>(null);
  const { isFinePointer } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);
  const isActive = isFinePointer && isMotionOn;

  useEffect(() => {
    if (isActive) return;
    x.jump(0);
    y.jump(0);
  }, [isActive, x, y]);

  const onMove = (e: React.PointerEvent) => {
    if (!isActive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const pull = magnetPull({ x: e.clientX, y: e.clientY }, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, strength);
    x.set(pull.x);
    y.set(pull.y);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} className="inline-flex" style={{ x, y }} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </motion.div>
  );
}
