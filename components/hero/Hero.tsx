"use client";

import { motion } from "framer-motion";
import { KineticText } from "@/components/type/KineticText";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";
import { usePanel } from "@/components/panels/PanelContext";
import { RoomHint } from "./RoomHint";

/** Name and subject, set over the open sky on the left. */
export function Hero() {
  const title = usePointerParallax(10);
  const subtitle = usePointerParallax(6);
  const { open } = usePanel();
  return (
    <motion.section className="hero" aria-labelledby="hero-title" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.4 }}>
      <motion.div style={{ x: title.x, y: title.y }}>
        <KineticText as="h1" id="hero-title" className="hero-title" text="Ryan Chian" delay={0.2} stagger={0.075} reach={0.06} entrance="flip" />
      </motion.div>
      <motion.div style={{ x: subtitle.x, y: subtitle.y }}>
        <KineticText as="p" className="hero-subtitle" text="AI for Business @ USC Marshall & Viterbi | Class of 2030" delay={1.35} stagger={0.026} reach={0.32} hoverLift={0.42} entrance="type" />
      </motion.div>
      <RoomHint />
    </motion.section>
  );
}
