"use client";

import { useEffect, useRef } from "react";
import { repelOffset } from "@/lib/pointer";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";
import { SMALL_SCREEN_QUERY, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { Cloud } from "./overlays/Cloud";

type Bit = Readonly<{ kind: "spark" | "puff"; x: number; y: number; size: number; drift: number; speed: number; phase: number; onPhone?: boolean }>;

/** Fixed table so server and client render the same layout. x and y are % of the viewport. */
/** Fixed table so server and client render the same layout. x and y are % of the viewport; all sit clear of the title block. */
const BITS: readonly Bit[] = [
  { kind: "spark", x: 4, y: 12, size: 18, drift: 10, speed: 0.5, phase: 0 },
  { kind: "puff", x: 18, y: 58, size: 64, drift: 14, speed: 0.3, phase: 1.2, onPhone: true },
  { kind: "spark", x: 33, y: 8, size: 12, drift: 8, speed: 0.7, phase: 2.1, onPhone: true },
  { kind: "spark", x: 46, y: 52, size: 14, drift: 9, speed: 0.6, phase: 0.6, onPhone: true },
  { kind: "puff", x: 60, y: 9, size: 46, drift: 12, speed: 0.35, phase: 2.8 },
  { kind: "spark", x: 66, y: 44, size: 20, drift: 11, speed: 0.45, phase: 1.7 },
  { kind: "spark", x: 88, y: 12, size: 15, drift: 10, speed: 0.55, phase: 3.3, onPhone: true },
  { kind: "puff", x: 92, y: 50, size: 54, drift: 13, speed: 0.28, phase: 0.3, onPhone: true },
  { kind: "spark", x: 4, y: 48, size: 11, drift: 7, speed: 0.8, phase: 2.5, onPhone: true },
  { kind: "spark", x: 82, y: 58, size: 10, drift: 7, speed: 0.75, phase: 4.1 },
  { kind: "spark", x: 30, y: 47, size: 13, drift: 8, speed: 0.65, phase: 5 },
  { kind: "spark", x: 52, y: 4, size: 16, drift: 9, speed: 0.5, phase: 3.9 },
];
const PHONE_BITS = BITS.filter((b) => b.onPhone);
/** Sparkle colors come from the current backdrop through --sparkle-0..3. */
const SPARKLE_TONES = 4;
const REPEL_RADIUS = 170;
const REPEL_PUSH = 70;
/** Fraction of the remaining distance covered per frame at 60fps. */
const FOLLOW = 0.08;

function Spark({ tone, size }: Readonly<{ tone: number; size: number }>) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 1 C11 7 13 9 19 10 C13 11 11 13 10 19 C9 13 7 11 1 10 C7 9 9 7 10 1 Z" fill={`var(--sparkle-${tone})`} stroke="var(--line)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Little sparkles and puffs that float in front of the sky and scatter from the pointer. */
export function FloatingBits() {
  const isLight = useMediaQuery(SMALL_SCREEN_QUERY);
  const { isMotionOn } = useMotionPrefs();
  const { x: px, y: py, isFinePointer } = usePointer();
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const bits = isLight ? PHONE_BITS : BITS;

  useEffect(() => {
    if (!isMotionOn) {
      refs.current.forEach((el) => el?.style.removeProperty("transform"));
      return;
    }
    const offsets = bits.map(() => ({ x: 0, y: 0 }));
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      const t = now / 1000;
      const pointer = { x: px.get(), y: py.get() };
      bits.forEach((bit, i) => {
        const el = refs.current[i];
        if (!el) return;
        const home = { x: (bit.x / 100) * window.innerWidth, y: (bit.y / 100) * window.innerHeight };
        const push = isFinePointer ? repelOffset(pointer, home, REPEL_RADIUS, REPEL_PUSH) : { x: 0, y: 0 };
        const k = 1 - Math.pow(1 - FOLLOW, dt);
        offsets[i] = { x: offsets[i].x + (push.x - offsets[i].x) * k, y: offsets[i].y + (push.y - offsets[i].y) * k };
        const dx = Math.sin(t * bit.speed + bit.phase) * bit.drift;
        const dy = Math.cos(t * bit.speed * 0.8 + bit.phase) * bit.drift * 0.7;
        const spin = bit.kind === "spark" ? Math.sin(t * bit.speed * 1.4 + bit.phase) * 18 : 0;
        el.style.transform = `translate3d(${dx + offsets[i].x}px, ${dy + offsets[i].y}px, 0) rotate(${spin}deg)`;
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [bits, isMotionOn, isFinePointer, px, py]);

  return (
    <div className="floating-bits" aria-hidden="true">
      {bits.map((bit, i) => (
        <div
          key={`${bit.x}-${bit.y}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`floating-bit floating-bit--${bit.kind}`}
          style={{ left: `${bit.x}%`, top: `${bit.y}%` }}
        >
          {bit.kind === "spark" ? (
            <Spark tone={i % SPARKLE_TONES} size={bit.size} />
          ) : (
            <Cloud shape={i % 2 ? 1 : 4} style={{ width: bit.size }} />
          )}
        </div>
      ))}
    </div>
  );
}

