"use client";

import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "framer-motion";
import { useEffect, useState } from "react";
import { BACKDROPS, backdropWeights, getBackdrop, type Backdrop as BackdropData, type BackdropId } from "@/lib/scenes";
import { SMALL_SCREEN_QUERY, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { SkyLife } from "./overlays/SkyLife";
import { WaterLife } from "./overlays/WaterLife";

/** Below this weight a layer is invisible, so its overlays stop rendering. */
const VISIBLE_WEIGHT = 0.001;

/** Sets the drawn-overlay colors (clouds, birds, sparkles) for the backdrop that currently dominates. */
function applyTheme(id: BackdropId) {
  const root = document.documentElement;
  if (root.dataset.backdrop === id) return;
  root.dataset.backdrop = id;
  const b = getBackdrop(id);
  root.style.setProperty("--cloud-top", b.cloudTop);
  root.style.setProperty("--cloud-bottom", b.cloudBottom);
  root.style.setProperty("--line", b.outline);
  b.sparkle.forEach((c, i) => root.style.setProperty(`--sparkle-${i}`, c));
}

function dominant(weights: Readonly<Record<BackdropId, number>>): BackdropId {
  return (Object.keys(weights) as BackdropId[]).reduce((a, b) => (weights[b] > weights[a] ? b : a));
}

function Layer({ backdrop, opacity, isActive, isLight, isPriority }: Readonly<{ backdrop: BackdropData; opacity: MotionValue<number>; isActive: boolean; isLight: boolean; isPriority: boolean }>) {
  const style = { opacity, "--zenith": backdrop.zenith, "--image-top": backdrop.imageTop, "--aspect": backdrop.aspect } as unknown as React.ComponentProps<typeof motion.div>["style"];
  return (
    <motion.div className="backdrop-layer" style={style} data-backdrop={backdrop.id}>
      <div className="backdrop-sky" />
      <div className="skyline">
        <Image className="skyline-img" src={backdrop.src} alt="" width={2114} height={392} priority={isPriority} unoptimized draggable={false} />
        {isActive && <WaterLife id={backdrop.id} isLight={isLight} />}
      </div>
    </motion.div>
  );
}

/** The painted city behind every section. Crossfades sunrise, sunset and night as the page scrolls. */
export function Backdrop() {
  const { scrollY } = useScroll();
  const isLight = useMediaQuery(SMALL_SCREEN_QUERY);
  const sunrise = useMotionValue(1);
  const sunset = useMotionValue(0);
  const night = useMotionValue(0);
  const opacities: Readonly<Record<BackdropId, MotionValue<number>>> = { sunrise, sunset, night };
  const [active, setActive] = useState<Readonly<Record<BackdropId, boolean>>>({ sunrise: true, sunset: false, night: false });
  // Later paintings load after the first one has painted.
  const [isRestLoaded, setIsRestLoaded] = useState(false);

  const apply = (y: number) => {
    const weights = backdropWeights(y / window.innerHeight);
    sunrise.set(weights.sunrise);
    sunset.set(weights.sunset);
    night.set(weights.night);
    const next = { sunrise: weights.sunrise > VISIBLE_WEIGHT, sunset: weights.sunset > VISIBLE_WEIGHT, night: weights.night > VISIBLE_WEIGHT };
    setActive((prev) => (prev.sunrise === next.sunrise && prev.sunset === next.sunset && prev.night === next.night ? prev : next));
    applyTheme(dominant(weights));
  };

  useMotionValueEvent(scrollY, "change", apply);

  useEffect(() => {
    const first = requestAnimationFrame(() => apply(window.scrollY));
    const timer = window.setTimeout(() => setIsRestLoaded(true), 1200);
    return () => {
      cancelAnimationFrame(first);
      window.clearTimeout(timer);
    };
    // apply only reads stable motion values and setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      {BACKDROPS.map((b, i) =>
        i === 0 || isRestLoaded ? <Layer key={b.id} backdrop={b} opacity={opacities[b.id]} isActive={active[b.id]} isLight={isLight} isPriority={i === 0} /> : null,
      )}
      <SkyLife scrollY={scrollY} isLight={isLight} />
    </div>
  );
}
