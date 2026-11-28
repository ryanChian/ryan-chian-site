"use client";

import { motion } from "framer-motion";
import { zoomShift } from "@/lib/stage";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { usePanel } from "@/components/panels/PanelContext";
import { Foreground } from "./Foreground";
import { Hotspots } from "./Hotspots";
import { Motes } from "./Motes";
import { Sky } from "./Sky";
import { buildStars } from "@/lib/stars";
import { Skyline } from "./Skyline";
import { Stars } from "./Stars";

/** Stars over the night painting's sky in the window, clear of the city and kept inside the window frame. */
const WINDOW_STARS = buildStars(27, 64, { x: [9, 97], y: [3, 40] });

/** Max pointer shift in px. The city moves more than the balcony, which reads as depth. */
const FAR_DEPTH = 16;
const NEAR_DEPTH = 5;
/** Opening a panel zooms toward the object that opened it, and drifts it a little toward the middle. */
const ZOOM_SCALE = 1.45;
const ZOOM_CENTRE_PULL = 0.35;
const ZOOM_TRANSITION = { duration: 0.85, ease: [0.65, 0, 0.35, 1] } as const;

function useZoom() {
  const { open, origin } = usePanel();
  const { isMotionOn } = useMotionPrefs();
  if (!open || !origin || !isMotionOn) return { target: { scale: 1, x: 0, y: 0 }, transformOrigin: origin ? `${origin.x}px ${origin.y}px` : "50% 50%" };
  const shift = zoomShift(origin, { width: window.innerWidth, height: window.innerHeight }, ZOOM_SCALE, ZOOM_CENTRE_PULL);
  return {
    target: { scale: ZOOM_SCALE, x: shift.x, y: shift.y },
    transformOrigin: `${origin.x}px ${origin.y}px`,
  };
}

/** The whole illustrated room: sky, the bay and the city behind, the balcony in front with its clickable objects. */
export function Scene() {
  const far = usePointerParallax(FAR_DEPTH);
  const near = usePointerParallax(NEAR_DEPTH);
  const zoom = useZoom();
  return (
    <motion.div className="scene" style={{ transformOrigin: zoom.transformOrigin }} animate={zoom.target} transition={ZOOM_TRANSITION}>
      <Sky />
      <div className="stage">
        <motion.div className="stage-layer stage-far" style={{ x: far.x, y: far.y }} aria-hidden="true">
          <div className="water-fill" />
          <Skyline />
          <Stars stars={WINDOW_STARS} className="stars--window" />
        </motion.div>
        <motion.div className="stage-layer stage-near" style={{ x: near.x, y: near.y }}>
          <div className="stage-art" aria-hidden="true">
            <Foreground />
            <Motes />
          </div>
          <Hotspots />
        </motion.div>
      </div>
    </motion.div>
  );
}
