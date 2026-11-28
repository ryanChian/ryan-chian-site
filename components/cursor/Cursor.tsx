"use client";

import { motion, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { magnetPull } from "@/lib/pointer";
import { getScene } from "@/lib/scenes";
import { parseTimeMode } from "@/lib/time-of-day";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePanel } from "@/components/panels/PanelContext";
import { usePointer } from "@/components/pointer/PointerProvider";
import { SparkleCanvas, type SparkleCanvasHandle } from "./SparkleCanvas";

type CursorMode = "default" | "link" | "card";

const RING_SIZE = 34;
const CARD_SIZE = 92;
const LINK_PADDING = 16;
const LINK_MAX = 150;
const MAGNET = 0.25;
const RING_SPRING = { stiffness: 210, damping: 22, mass: 0.7 } as const;
const SIZE_SPRING = { stiffness: 300, damping: 24 } as const;

function readTarget(target: EventTarget | null): Readonly<{ mode: CursorMode; el: HTMLElement | null; label: string }> {
  const el = target instanceof Element ? (target.closest("[data-cursor]") as HTMLElement | null) : null;
  const raw = el?.dataset.cursor;
  const mode: CursorMode = raw === "link" || raw === "card" ? raw : "default";
  return { mode, el, label: el?.dataset.cursorLabel ?? "view" };
}

function currentPalette(): readonly string[] {
  const mode = parseTimeMode(document.documentElement.dataset.time);
  return getScene(mode === "auto" ? "sunset" : mode).sparkle;
}

/** Glowing dot, lagging ring, sparkle trail. Snaps to links, opens up over cards, bursts on click. Mouse only. */
export function Cursor() {
  const { isFinePointer, x, y } = usePointer();
  const { isMotionOn } = useMotionPrefs();
  const isEnabled = isFinePointer && isMotionOn;

  const ringX = useSpring(0, RING_SPRING);
  const ringY = useSpring(0, RING_SPRING);
  const size = useSpring(RING_SIZE, SIZE_SPRING);
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState("view");
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const modeRef = useRef<CursorMode>("default");
  const sparkles = useRef<SparkleCanvasHandle>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const { open } = usePanel();

  // The panel is a modal dialog in the browser's top layer. The cursor is a manual popover so it can sit
  // in the top layer too; re-showing it after the dialog opens puts it back on top.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof layer.showPopover !== "function") return;
    // first show on mount; afterwards only when a panel opens, to get back above the dialog
    if (open === null && layer.matches(":popover-open")) return;
    const frame = requestAnimationFrame(() => {
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, isEnabled]);

  useEffect(() => {
    if (!isEnabled) return;
    const root = document.documentElement;
    let hasShown = false;
    const isMouse = (e: PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";

    const onMove = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      if (!hasShown) {
        // first move: hide the native cursor only now, and start the ring where the pointer is
        hasShown = true;
        root.classList.add("has-custom-cursor");
        ringX.jump(e.clientX);
        ringY.jump(e.clientY);
      }
      setIsVisible(true);
      const { mode: next, el, label: nextLabel } = readTarget(e.target);
      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
      if (next === "card") setLabel(nextLabel);
      const point = { x: e.clientX, y: e.clientY };
      sparkles.current?.trail(point, currentPalette());
      if (next === "link" && el) {
        const r = el.getBoundingClientRect();
        const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        const pull = magnetPull(point, center, MAGNET);
        ringX.set(center.x + pull.x);
        ringY.set(center.y + pull.y);
        size.set(Math.min(Math.max(r.width, r.height) + LINK_PADDING, LINK_MAX));
        return;
      }
      ringX.set(point.x);
      ringY.set(point.y);
      size.set(next === "card" ? CARD_SIZE : RING_SIZE);
    };
    const onDown = (e: PointerEvent) => {
      if (!isMouse(e)) return;
      setIsPressed(true);
      sparkles.current?.burst({ x: e.clientX, y: e.clientY }, currentPalette());
    };
    const onUp = () => setIsPressed(false);
    const onLeave = () => {
      setIsVisible(false);
      hasShown = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setIsVisible(false);
      setIsPressed(false);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [isEnabled, ringX, ringY, size]);

  if (!isEnabled) return null;

  return (
    <div ref={layerRef} popover="manual" className="cursor-layer" aria-hidden="true" data-visible={isVisible} data-mode={mode}>
      <SparkleCanvas ref={sparkles} />
      <motion.div className="cursor-ring" style={{ x: ringX, y: ringY, width: size, height: size }} animate={{ scale: isPressed ? 0.8 : 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
        <span className="cursor-label">{label}</span>
      </motion.div>
      <motion.div className="cursor-dot" style={{ x, y }} />
    </div>
  );
}
