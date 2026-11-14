"use client";

import { type MotionValue, motion, useTransform } from "framer-motion";
import { Skyline } from "./Skyline";

type FogSpec = Readonly<{ top: string; height: string; opacity: number; drift: string; isFar?: boolean }>;

const FAR_FOG: readonly FogSpec[] = [
  { top: "26%", height: "26%", opacity: 0.16, drift: "90s", isFar: true },
  { top: "44%", height: "20%", opacity: 0.26, drift: "70s", isFar: true },
  { top: "53%", height: "14%", opacity: 0.3, drift: "48s" },
];
const NEAR_FOG: readonly FogSpec[] = [{ top: "74%", height: "22%", opacity: 0.16, drift: "36s" }];

function FogBands({ bands }: Readonly<{ bands: readonly FogSpec[] }>) {
  return (
    <>
      {bands.map((b) => (
        <div
          key={b.top}
          className={`fog-band${b.isFar ? " is-far" : ""}`}
          style={{ top: b.top, height: b.height, opacity: b.opacity, ["--drift" as string]: b.drift }}
        />
      ))}
    </>
  );
}

/** Background layers of the hero scene, each moving at its own scroll speed. */
export function AtmosphereBack({ progress }: Readonly<{ progress: MotionValue<number> }>) {
  const skyY = useTransform(progress, [0, 1], ["0%", "18%"]);
  const glowScale = useTransform(progress, [0, 1], [1, 1.35]);
  const skylineY = useTransform(progress, [0, 1], ["0%", "10%"]);
  const fogY = useTransform(progress, [0, 1], ["0%", "-14%"]);
  return (
    <>
      <motion.div className="layer fill-glow" style={{ y: skyY }} />
      <motion.div className="layer key-glow" style={{ scale: glowScale }} />
      <motion.div className="layer skyline" style={{ y: skylineY }}>
        <Skyline />
      </motion.div>
      <div className="layer water" />
      <div className="layer water-sheen" />
      <motion.div className="layer" style={{ y: fogY }}>
        <FogBands bands={FAR_FOG} />
      </motion.div>
    </>
  );
}

/** Foreground fog and vignette, drawn over the mascot and letters. */
export function AtmosphereFront({ progress }: Readonly<{ progress: MotionValue<number> }>) {
  const fogY = useTransform(progress, [0, 1], ["0%", "-40%"]);
  return (
    <>
      <motion.div className="layer" style={{ y: fogY }}>
        <FogBands bands={NEAR_FOG} />
      </motion.div>
      <div className="layer vignette" />
    </>
  );
}
