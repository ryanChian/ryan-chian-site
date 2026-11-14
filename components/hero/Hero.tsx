"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Mascot } from "@/components/mascot/Mascot";
import { AtmosphereBack, AtmosphereFront } from "@/components/scene/Atmosphere";
import { Orbs } from "@/components/scene/Orbs";
import { Logo } from "@/components/ui/Logo";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { PuffyName } from "./PuffyName";

const FADE_IN = { duration: 1.2, ease: [0.16, 1, 0.3, 1] } as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { isMotionOn } = useMotionPrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mascotY = useTransform(scrollYProgress, [0, 1], ["0vh", "-30vh"]);
  const mascotScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const chromeOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  return (
    <section ref={ref} className="scene" aria-labelledby="hero-name">
      <motion.div className="layer" initial={isMotionOn ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={FADE_IN}>
        <AtmosphereBack progress={scrollYProgress} />
      </motion.div>
      <Orbs progress={scrollYProgress} />

      <h1 id="hero-name" className="sr-only" tabIndex={-1}>
        Ryan Chian
      </h1>
      <PuffyName progress={scrollYProgress} />

      <motion.div className="layer" style={isMotionOn ? { y: mascotY, scale: mascotScale } : undefined}>
        <div className="pointer-events-auto">
          <Mascot />
        </div>
      </motion.div>

      <AtmosphereFront progress={scrollYProgress} />

      <header className="hero-top">
        <Logo />
        <MotionToggle />
      </header>

      <motion.div className="hero-subtitle-row" style={isMotionOn ? { opacity: chromeOpacity } : undefined}>
        <motion.p
          className="hero-subtitle"
          initial={isMotionOn ? { opacity: 0, y: 16 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_IN, delay: 1.9 }}
        >
          <span className="hero-subtitle-dot" aria-hidden="true" />
          Artificial Intelligence for Business
        </motion.p>
      </motion.div>

      <motion.div className="hero-bottom" style={isMotionOn ? { opacity: chromeOpacity } : undefined}>
        <motion.div
          className="scroll-cue ui-label"
          aria-hidden="true"
          initial={isMotionOn ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ ...FADE_IN, delay: 2.3 }}
        >
          <span className="scroll-cue-track">
            <span className="scroll-cue-dot" />
          </span>
          Scroll
        </motion.div>
      </motion.div>
    </section>
  );
}
