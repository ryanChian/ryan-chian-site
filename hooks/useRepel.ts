"use client";

import { type MotionValue, useSpring } from "framer-motion";
import { type RefObject, useEffect } from "react";
import { repelOffset } from "@/lib/pointer";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";
import { useAnchorCenter } from "./useAnchorCenter";

const SPRING = { stiffness: 140, damping: 14, mass: 0.8 } as const;

/**
 * Springs an element away from the pointer when it comes within `radius`.
 * Measures `anchorRef`, which should be an element that is not itself transformed by the result.
 */
export function useRepel(
  anchorRef: RefObject<HTMLElement | null>,
  radius: number,
  maxPush: number,
): Readonly<{ x: MotionValue<number>; y: MotionValue<number> }> {
  const { x: px, y: py, tick, isFinePointer } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const getCenter = useAnchorCenter(anchorRef);
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  useEffect(() => {
    if (!isFinePointer || !isMotionOn) {
      x.set(0);
      y.set(0);
      return;
    }
    return tick.on("change", () => {
      const center = getCenter();
      if (!center) return;
      const push = repelOffset({ x: px.get(), y: py.get() }, center, radius, maxPush);
      if (push.x === x.get() && push.y === y.get()) return;
      x.set(push.x);
      y.set(push.y);
    });
  }, [getCenter, isFinePointer, isMotionOn, maxPush, px, py, radius, tick, x, y]);

  return { x, y };
}
