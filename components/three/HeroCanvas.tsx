"use client";

import { Canvas } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import { getQualityTier } from "@/lib/quality";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { HeroScene } from "./HeroScene";

const MOBILE_QUERY = "(max-width: 767px), (pointer: coarse)";

function useIsVisible(ref: React.RefObject<HTMLElement | null>): boolean {
  const [isVisible, setIsVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return isVisible;
}

function useIsMobile(): boolean {
  // client-only component (dynamic, ssr: false), so matchMedia is safe in the initializer
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const q = window.matchMedia(MOBILE_QUERY);
    const sync = () => setIsMobile(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  return isMobile;
}

/** The WebGL hero. Stops rendering when scrolled out of view, and renders on demand when motion is off. */
export default function HeroCanvas({ progress }: Readonly<{ progress: MotionValue<number> }>) {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useIsVisible(ref);
  const isMobile = useIsMobile();
  const { isMotionOn } = useMotionPrefs();
  const quality = useMemo(() => getQualityTier({ isMobile }), [isMobile]);
  const frameloop = isVisible && isMotionOn ? "always" : "demand";

  return (
    <div ref={ref} className="hero-canvas" aria-hidden="true">
      <Canvas
        key={quality.tier}
        frameloop={frameloop}
        dpr={[1, quality.maxDpr]}
        camera={{ position: [0, 1.75, 10.5], fov: 30, near: 0.1, far: 200 }}
        gl={{ antialias: false, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping, outputColorSpace: SRGBColorSpace }}
        events={undefined}
      >
        <HeroScene progress={progress} quality={quality} isMotionOn={isMotionOn} />
      </Canvas>
    </div>
  );
}
