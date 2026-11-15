"use client";

import { type MotionValue, useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect } from "react";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";

const SPRING = { stiffness: 60, damping: 18, mass: 0.8 } as const;

/** Offset in px that follows the pointer across the screen. depth is the max shift at the screen edge. */
export function usePointerParallax(depth: number): Readonly<{ x: MotionValue<number>; y: MotionValue<number> }> {
  const { x: px, y: py, tick, isFinePointer } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);
  const isActive = isFinePointer && isMotionOn;

  useMotionValueEvent(tick, "change", () => {
    if (!isActive) return;
    x.set((px.get() / window.innerWidth - 0.5) * 2 * depth);
    y.set((py.get() / window.innerHeight - 0.5) * 2 * depth * 0.6);
  });

  useEffect(() => {
    if (isActive) return;
    x.set(0);
    y.set(0);
  }, [isActive, x, y]);

  return { x, y };
}
