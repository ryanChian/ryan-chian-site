"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { HopProvider, useHopBus } from "@/components/three/character/HopBus";
import { SceneErrorBoundary } from "@/components/three/SceneErrorBoundary";
import { Logo } from "@/components/ui/Logo";
import { MotionToggle } from "@/components/ui/MotionToggle";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), { ssr: false });

const FADE_IN = { duration: 1.2, ease: [0.16, 1, 0.3, 1] } as const;

/** Invisible hit area over the 3D character: keyboard and pointer can make him hop, and the cursor turns into a heart. */
function CharacterButton() {
  const bus = useHopBus();
  const { isMotionOn } = useMotionPrefs();
  if (!isMotionOn) return null;
  return <button type="button" className="character-hit" data-cursor="mascot" aria-label="Mini Ryan. Press to make him hop." onClick={() => bus?.hop()} />;
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { isMotionOn } = useMotionPrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const chromeOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  return (
    <HopProvider>
      <section ref={ref} className="scene" aria-labelledby="hero-name">
        <SceneErrorBoundary
          fallback={
            <p className="hero-fallback-name" aria-hidden="true">
              ryan chian
            </p>
          }
        >
          <HeroCanvas progress={scrollYProgress} />
        </SceneErrorBoundary>

        <h1 id="hero-name" className="sr-only" tabIndex={-1}>
          Ryan Chian
        </h1>
        <CharacterButton />

        <header className="hero-top">
          <Logo />
          <MotionToggle />
        </header>

        <motion.div className="hero-subtitle-row" style={isMotionOn ? { opacity: chromeOpacity } : undefined}>
          <motion.p
            className="hero-subtitle"
            initial={isMotionOn ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...FADE_IN, delay: 1.6 }}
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
            transition={{ ...FADE_IN, delay: 2 }}
          >
            <span className="scroll-cue-track">
              <span className="scroll-cue-dot" />
            </span>
            Scroll
          </motion.div>
        </motion.div>
      </section>
    </HopProvider>
  );
}
