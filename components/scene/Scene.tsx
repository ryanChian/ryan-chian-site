"use client";

import { motion } from "framer-motion";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";
import { Foreground } from "./Foreground";
import { Motes } from "./Motes";
import { Sky } from "./Sky";
import { Skyline } from "./Skyline";
import { Water } from "./Water";

/** Max pointer shift in px. The city moves more than the balcony, which reads as depth. */
const FAR_DEPTH = 16;
const NEAR_DEPTH = 5;

/** The whole illustrated room: sky, the bay and the city behind, the balcony in front. Decorative. */
export function Scene({ children }: Readonly<{ children?: React.ReactNode }>) {
  const far = usePointerParallax(FAR_DEPTH);
  const near = usePointerParallax(NEAR_DEPTH);
  return (
    <div className="scene">
      <Sky />
      <div className="stage">
        <motion.div className="stage-layer stage-far" style={{ x: far.x, y: far.y }} aria-hidden="true">
          <div className="water-fill" />
          <Skyline />
          <div className="water-box">
            <Water />
          </div>
        </motion.div>
        <motion.div className="stage-layer stage-near" style={{ x: near.x, y: near.y }}>
          <div className="stage-art" aria-hidden="true">
            <Foreground />
            <Motes />
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
