"use client";

import { motion } from "framer-motion";
import { KineticText } from "@/components/type/KineticText";
import { usePointerParallax } from "@/components/hooks/usePointerParallax";

/** First screen: the name and the subject over the sunrise city. */
export function Hero() {
  const title = usePointerParallax(18);
  const subtitle = usePointerParallax(9);
  return (
    <section id="hero" className="section hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <motion.div style={{ x: title.x, y: title.y }}>
          <KineticText as="h1" id="hero-title" className="hero-title" text="Ryan Chian" delay={0.15} stagger={0.06} />
        </motion.div>
        <motion.div style={{ x: subtitle.x, y: subtitle.y }}>
          <KineticText as="p" className="hero-subtitle" text="Artificial Intelligence for Business" delay={0.85} stagger={0.018} />
        </motion.div>
      </div>
    </section>
  );
}
