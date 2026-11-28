"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { getScene } from "@/lib/scenes";
import { timeFromDataset } from "@/lib/time-of-day";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePanel } from "@/components/panels/PanelContext";
import { usePointer } from "@/components/pointer/PointerProvider";
import { SparkleCanvas, type SparkleCanvasHandle } from "./SparkleCanvas";

const palette = () => getScene(timeFromDataset(document.documentElement.dataset.time)).sparkle;

/**
 * A small glowing star in the time of day's colors, trailing tiny sparkles. It looks the same everywhere:
 * clickable objects show their own glow and label instead. A click throws a small burst. Mouse and trackpad
 * only. With reduced motion the star stays, without the trail and burst.
 */
export function Cursor() {
  const { isFinePointer, x, y } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const { open } = usePanel();

  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sparkles = useRef<SparkleCanvasHandle>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  // read in the pointer handlers, so toggling motion doesn't tear the cursor down and hide it
  const isMotionOnRef = useRef(isMotionOn);
  useEffect(() => {
    isMotionOnRef.current = isMotionOn;
  }, [isMotionOn]);

  // The panel is a modal dialog in the browser's top layer. The cursor is a manual popover so it can sit
  // in the top layer too; re-showing it after the dialog opens puts it back on top.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof layer.showPopover !== "function") return;
    if (open === null && layer.matches(":popover-open")) return;
    const frame = requestAnimationFrame(() => {
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, isFinePointer]);

  useEffect(() => {
    if (!isFinePointer) return;
    const root = document.documentElement;
    // hide the system cursor as soon as ours exists, not on the first move
    root.classList.add("has-custom-cursor");
    const isMouse = (e: PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";

    const onMove = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      setIsVisible(true);
      if (isMotionOnRef.current) sparkles.current?.trail({ x: e.clientX, y: e.clientY }, palette());
    };
    const onDown = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      setIsPressed(true);
      if (isMotionOnRef.current) sparkles.current?.burst({ x: e.clientX, y: e.clientY }, palette());
    };
    const onUp = () => setIsPressed(false);
    const onLeave = () => setIsVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      setIsVisible(false);
      setIsPressed(false);
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  return (
    <div ref={layerRef} popover="manual" className="cursor-layer" aria-hidden="true" data-visible={isVisible}>
      <SparkleCanvas ref={sparkles} />
      <motion.div className="cursor-star" style={{ x, y }} animate={{ scale: isPressed ? 0.7 : 1 }} transition={{ type: "spring", stiffness: 600, damping: 24 }}>
        <svg viewBox="0 0 20 20" width="18" height="18">
          <path className="cursor-star-shape anim" d="M10 0.5 C10.9 7 13 9.1 19.5 10 C13 10.9 10.9 13 10 19.5 C9.1 13 7 10.9 0.5 10 C7 9.1 9.1 7 10 0.5 Z" />
        </svg>
      </motion.div>
    </div>
  );
}
