"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { magnetPull } from "@/lib/pointer";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePointer } from "@/components/pointer/PointerProvider";

type CursorMode = "default" | "link" | "mascot";

const RING_SIZE = 38;
const MASCOT_RING_SIZE = 76;
const LINK_PADDING = 18;
const LINK_MAX_SIZE = 140;
const MAGNET_STRENGTH = 0.22;
const RING_SPRING = { stiffness: 380, damping: 32, mass: 0.6 } as const;

function readMode(target: EventTarget | null): { mode: CursorMode; el: HTMLElement | null } {
  const el = target instanceof Element ? (target.closest("[data-cursor]") as HTMLElement | null) : null;
  const raw = el?.dataset.cursor;
  const mode: CursorMode = raw === "link" || raw === "mascot" ? raw : "default";
  return { mode, el };
}

export function Cursor() {
  const { isFinePointer, x, y } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const isEnabled = isFinePointer && isMotionOn;

  const ringX = useSpring(useMotionValue(0), RING_SPRING);
  const ringY = useSpring(useMotionValue(0), RING_SPRING);
  const ringSize = useSpring(RING_SIZE, { stiffness: 300, damping: 26 });
  const [mode, setMode] = useState<CursorMode>("default");
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const modeRef = useRef<CursorMode>("default");
  const isVisibleRef = useRef(false);

  useEffect(() => {
    if (!isEnabled) return;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
      const { mode: nextMode, el } = readMode(e.target);
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
      if (nextMode === "link" && el) {
        const r = el.getBoundingClientRect();
        const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        const pull = magnetPull({ x: e.clientX, y: e.clientY }, center, MAGNET_STRENGTH);
        ringX.set(center.x + pull.x);
        ringY.set(center.y + pull.y);
        ringSize.set(Math.min(Math.max(r.width, r.height) + LINK_PADDING, LINK_MAX_SIZE));
        return;
      }
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      ringSize.set(nextMode === "mascot" ? MASCOT_RING_SIZE : RING_SIZE);
    };
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [isEnabled, ringX, ringY, ringSize]);

  if (!isEnabled) return null;

  const isMascot = mode === "mascot";
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true" style={{ opacity: isVisible ? 1 : 0 }}>
      <motion.div
        className="absolute left-0 top-0 grid place-items-center rounded-full"
        style={{
          x: ringX,
          y: ringY,
          width: ringSize,
          height: ringSize,
          translateX: "-50%",
          translateY: "-50%",
          border: isMascot ? "none" : "1.5px solid rgb(255 246 238 / 0.85)",
          background: isMascot
            ? "radial-gradient(circle at 35% 30%, #ffd0da, #ff8fa3 55%, #e0567a)"
            : mode === "link"
              ? "rgb(255 246 238 / 0.08)"
              : "transparent",
          boxShadow: isMascot ? "0 8px 24px rgb(255 80 120 / 0.45)" : "0 0 24px rgb(185 140 255 / 0.35)",
          backdropFilter: mode === "link" ? "blur(2px)" : undefined,
        }}
        animate={{ scale: isPressed ? 0.78 : 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 24 }}
      >
        {isMascot && (
          <svg width="26" height="24" viewBox="0 0 26 24">
            <path d="M13 22 C5 16 1 11 3 6.5 C5 2.5 10 2.5 13 6.5 C16 2.5 21 2.5 23 6.5 C25 11 21 16 13 22Z" fill="#fff" />
          </svg>
        )}
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 h-[7px] w-[7px] rounded-full"
        style={{ x, y, translateX: "-50%", translateY: "-50%", background: "#fff6ee", opacity: isMascot ? 0 : 1 }}
      />
    </div>
  );
}
