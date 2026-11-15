"use client";

import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { leanAngle } from "@/lib/pointer";
import { poseAt, type MascotPose } from "@/lib/poses";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";
import { SMALL_SCREEN_QUERY, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { Eyelids } from "./Eyelids";

const MAX_LEAN_DEG = 4.5;
const MAX_SHIFT_PX = 14;
const LEAN_SPRING = { stiffness: 70, damping: 14, mass: 0.9 } as const;
const POSE_SPRING = { stiffness: 90, damping: 22, mass: 1 } as const;
/** Rendered height as a fraction of the viewport; at least the largest pose scale. Keep in sync with .mascot in globals.css. */
const BASE_HEIGHT = 0.6;

/** Ryan's chibi, from the single character painting. Lives in a fixed layer and walks to a new spot per section. */
export function Mascot() {
  const isSmall = useMediaQuery(SMALL_SCREEN_QUERY);
  const { isMotionOn } = useMotionPrefs();
  const { x: px, tick, isFinePointer } = usePointer();
  const { scrollY } = useScroll();
  const layout = isSmall ? "mobile" : "desktop";
  const [pose, setPose] = useState<MascotPose>(() => poseAt(0, "desktop"));

  const lean = useSpring(0, LEAN_SPRING);
  const shift = useSpring(0, LEAN_SPRING);
  const poseX = useSpring(pose.x, POSE_SPRING);
  const poseY = useSpring(pose.y, POSE_SPRING);
  const poseScale = useSpring(pose.scale, POSE_SPRING);
  const poseTilt = useSpring(pose.tilt, POSE_SPRING);
  const x = useTransform(poseX, (v) => `${v}vw`);
  const y = useTransform(poseY, (v) => `${v}svh`);
  // the element is drawn at BASE_HEIGHT and scaled down, so pose changes never trigger layout
  const scale = useTransform(poseScale, (v) => v / BASE_HEIGHT);
  const rotate = useTransform([lean, poseTilt] as const, ([a, b]: number[]) => a + b);

  const applyPose = (y: number) => {
    const next = poseAt(y / window.innerHeight, layout);
    poseX.set(next.x);
    poseY.set(next.y);
    poseScale.set(next.scale);
    poseTilt.set(next.tilt);
    setPose((prev) => (prev.flip === next.flip ? prev : next));
  };
  useMotionValueEvent(scrollY, "change", applyPose);
  useEffect(() => {
    const frame = requestAnimationFrame(() => applyPose(window.scrollY));
    return () => cancelAnimationFrame(frame);
    // re-run when the layout changes between phone and desktop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  useMotionValueEvent(tick, "change", () => {
    if (!isFinePointer || !isMotionOn) return;
    const center = (poseX.get() / 100) * window.innerWidth;
    const range = window.innerWidth / 2;
    const angle = leanAngle(px.get(), center, range, MAX_LEAN_DEG);
    lean.set(angle);
    shift.set((angle / MAX_LEAN_DEG) * MAX_SHIFT_PX);
  });
  useEffect(() => {
    if (isMotionOn) return;
    lean.set(0);
    shift.set(0);
  }, [isMotionOn, lean, shift]);

  return (
    <motion.div className="mascot" style={{ x, y, scale, transformOrigin: "50% 100%" }}>
      <motion.div className="mascot-entrance" initial={{ y: "18%", opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 13, delay: 0.55 }}>
        <div className="mascot-shadow anim" />
        <motion.div className="mascot-lean" style={{ rotate, x: shift }}>
          <div className="mascot-sway anim">
            <div className="mascot-bob anim">
              <div className="mascot-breathe anim">
                <div className="mascot-art" style={{ transform: pose.flip ? "scaleX(-1)" : undefined }}>
                  <Image src="/scenes/character.webp" alt="Ryan as a chibi character in a navy suit" width={1199} height={1312} priority unoptimized draggable={false} />
                  <Eyelids isEnabled={isMotionOn} />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
