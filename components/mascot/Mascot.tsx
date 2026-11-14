"use client";

import { motion, type MotionValue, useAnimate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { nextBlinkDelay } from "@/lib/blink";
import { gazeOffset } from "@/lib/pointer";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";
import { useAnchorCenter } from "@/hooks/useAnchorCenter";
import { MascotArt } from "./MascotArt";
import { SparkleBurst } from "./Sparkles";

const EYE_MAX = 9;
const HEAD_MAX = 12;
const HEAD_TILT_DEG = 7;
const BLINK_MS = 140;
const WAVE_EVERY_MS = 7000;
const SPARKLE_LIFETIME_MS = 900;
const HAPPY_MS = 1400;
const GAZE_SPRING = { stiffness: 120, damping: 16 } as const;

function useBlink(isMotionOn: boolean): MotionValue<number> {
  const eyeScaleY = useMotionValue(1);
  useEffect(() => {
    if (!isMotionOn) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        eyeScaleY.set(0.08);
        timer = setTimeout(() => {
          eyeScaleY.set(1);
          schedule();
        }, BLINK_MS);
      }, nextBlinkDelay(Math.random()));
    };
    schedule();
    return () => {
      clearTimeout(timer);
      eyeScaleY.set(1);
    };
  }, [eyeScaleY, isMotionOn]);
  return eyeScaleY;
}

function useGaze(targetRef: React.RefObject<HTMLElement | null>, isMotionOn: boolean) {
  const { x: px, y: py, tick } = usePointer();
  const getCenter = useAnchorCenter(targetRef, 0.4);
  const eyeX = useSpring(0, GAZE_SPRING);
  const eyeY = useSpring(0, GAZE_SPRING);
  const headX = useSpring(0, GAZE_SPRING);
  const headY = useSpring(0, GAZE_SPRING);
  const headRotate = useTransform(headX, [-HEAD_MAX, HEAD_MAX], [-HEAD_TILT_DEG, HEAD_TILT_DEG]);

  useEffect(() => {
    if (!isMotionOn) {
      [eyeX, eyeY, headX, headY].forEach((v) => v.set(0));
      return;
    }
    return tick.on("change", () => {
      const center = getCenter();
      if (!center) return;
      const pointer = { x: px.get(), y: py.get() };
      const eye = gazeOffset(pointer, center, EYE_MAX);
      const head = gazeOffset(pointer, center, HEAD_MAX, 700);
      eyeX.set(eye.x);
      eyeY.set(eye.y);
      headX.set(head.x);
      headY.set(head.y * 0.6);
    });
  }, [eyeX, eyeY, getCenter, headX, headY, isMotionOn, px, py, tick]);

  return { eyeX, eyeY, headX, headY, headRotate };
}

function useWave(isMotionOn: boolean): MotionValue<number> {
  const armRotate = useSpring(0, { stiffness: 220, damping: 9 });
  useEffect(() => {
    if (!isMotionOn) return;
    let lowerTimer: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      armRotate.set(-38);
      lowerTimer = setTimeout(() => armRotate.set(0), 650);
    }, WAVE_EVERY_MS);
    return () => {
      clearInterval(id);
      clearTimeout(lowerTimer);
      armRotate.set(0);
    };
  }, [armRotate, isMotionOn]);
  return armRotate;
}

/** Glossy toy Ryan: idles, follows the cursor, and hops when clicked or activated with the keyboard. */
export function Mascot() {
  const id = useId().replace(/:/g, "");
  const { isMotionOn } = useMotionPrefs();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [hopScope, animateHop] = useAnimate<HTMLDivElement>();
  const [isHovered, setIsHovered] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [bursts, setBursts] = useState<readonly number[]>([]);
  const burstCounter = useRef(0);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const hopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isHappy = isHovered || isHopping;

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      clearTimeout(hopTimer.current);
    };
  }, []);

  const eyeScaleY = useBlink(isMotionOn);
  const gaze = useGaze(buttonRef, isMotionOn);
  const armRotate = useWave(isMotionOn);

  const hop = useCallback(() => {
    setIsHopping(true);
    clearTimeout(hopTimer.current);
    hopTimer.current = setTimeout(() => setIsHopping(false), HAPPY_MS);
    burstCounter.current += 1;
    const burstId = burstCounter.current;
    setBursts((prev) => [...prev, burstId]);
    const t = setTimeout(() => {
      timers.current.delete(t);
      setBursts((prev) => prev.filter((b) => b !== burstId));
    }, SPARKLE_LIFETIME_MS);
    timers.current.add(t);
    if (!isMotionOn || !hopScope.current) return;
    animateHop(
      hopScope.current,
      { y: [0, 10, -110, 0, 0], scaleY: [1, 0.86, 1.1, 0.9, 1], scaleX: [1, 1.1, 0.94, 1.08, 1] },
      { duration: 0.85, times: [0, 0.15, 0.5, 0.82, 1], ease: "easeOut" },
    );
  }, [animateHop, hopScope, isMotionOn]);

  return (
    <motion.div
      className="mascot-stage"
      initial={isMotionOn ? { y: "40vh", scaleY: 0.6, scaleX: 1.3, opacity: 0 } : false}
      animate={{ y: 0, scaleY: 1, scaleX: 1, opacity: 1 }}
      transition={{ delay: 1.35, type: "spring", stiffness: 160, damping: 12 }}
      style={{ transformOrigin: "50% 100%" }}
    >
      {/* glow ripple on the water under the floating toy */}
      <div className="mascot-ripple" aria-hidden="true" />
      <motion.div
        className="h-full w-full"
        animate={isMotionOn ? { y: [0, -16, 0] } : { y: 0 }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div ref={hopScope} className="mascot-figure h-full w-full" style={{ transformOrigin: "50% 100%" }}>
          <button
            ref={buttonRef}
            type="button"
            className="mascot-button h-full w-full"
            data-cursor="mascot"
            aria-label="Mini Ryan. Press to make him hop."
            onClick={hop}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
          >
            <MascotArt id={id} m={{ ...gaze, eyeScaleY, armRotate, isHappy }} />
          </button>
        </div>
      </motion.div>
      {bursts.map((b) => (
        <SparkleBurst key={b} />
      ))}
    </motion.div>
  );
}
