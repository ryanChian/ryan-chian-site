"use client";

import { useEffect, useRef } from "react";
import { getScene } from "@/lib/scenes";
import { parseTimeMode, type TimeId } from "@/lib/time-of-day";
import { seeded, stepWeights, type Weights } from "@/lib/water";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";

const MAX_DPR = 2;
const PETALS = 11;
const DUST = 22;
/** Dust only shows where the lamp lights it: this box, in stage fractions. */
const LAMP_BEAM = Object.freeze({ x: 0.85, w: 0.14, y: 0.3, h: 0.5 });

type Mote = Readonly<{ x: number; y: number; speed: number; sway: number; phase: number; size: number; tone: number }>;

function makeMotes(count: number, seed: number): readonly Mote[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    speed: 0.004 + rand() * 0.008,
    sway: 0.004 + rand() * 0.01,
    phase: rand() * Math.PI * 2,
    size: 0.6 + rand() * 0.8,
    tone: Math.floor(rand() * 4),
  }));
}

const PETAL_SET = makeMotes(PETALS, 5);
const DUST_SET = makeMotes(DUST, 9);
const frac = (v: number) => v - Math.floor(v);

function currentTime(): TimeId {
  const mode = parseTimeMode(document.documentElement.dataset.time);
  return mode === "auto" ? "sunset" : mode;
}

function drawPetal(ctx: CanvasRenderingContext2D, m: Mote, t: number, w: number, h: number, color: string, alpha: number) {
  // petals drift down and to the right across the whole balcony, tumbling as they go
  const x = frac(m.x + t * m.speed) * w;
  const y = frac(m.y + t * m.speed * 0.45) * h + Math.sin(t * 0.8 + m.phase) * m.sway * h;
  const r = (3 + m.size * 3.5) * (w / 1600);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.6 + m.phase);
  ctx.scale(1, 0.45 + 0.35 * Math.sin(t * 1.3 + m.phase));
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDust(ctx: CanvasRenderingContext2D, m: Mote, t: number, w: number, h: number, alpha: number) {
  // dust rises slowly through the lamp's beam and twinkles as it turns
  const bx = LAMP_BEAM.x + m.x * LAMP_BEAM.w + Math.sin(t * 0.3 + m.phase) * 0.01;
  const by = LAMP_BEAM.y + frac(m.y - t * m.speed * 0.4) * LAMP_BEAM.h;
  const edge = Math.min(1, (by - LAMP_BEAM.y) / 0.08, (LAMP_BEAM.y + LAMP_BEAM.h - by) / 0.08);
  ctx.globalAlpha = alpha * Math.max(0, edge) * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + m.phase)));
  ctx.fillStyle = "#FFE7B0";
  ctx.beginPath();
  ctx.arc(bx * w, by * h, 0.8 + m.size, 0, Math.PI * 2);
  ctx.fill();
}

/** Petals blowing across the balcony by day; dust drifting through the lamp light at night. */
export function Motes() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMotionOn } = useMotionPrefs();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (!isMotionOn) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    let size = { w: 0, h: 0 };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      size = { w: r.width, h: r.height };
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let weights: Weights = { sunrise: 0, sunset: 0, night: 0, [currentTime()]: 1 };
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const time = currentTime();
      weights = stepWeights(weights, time, dt, 1.6);
      const t = now / 1000;
      const palette = getScene(time === "night" ? "sunset" : time).sparkle;
      ctx.clearRect(0, 0, size.w, size.h);
      const day = 1 - weights.night;
      if (day > 0.01) PETAL_SET.forEach((m) => drawPetal(ctx, m, t, size.w, size.h, palette[m.tone], day));
      if (weights.night > 0.01) DUST_SET.forEach((m) => drawDust(ctx, m, t, size.w, size.h, weights.night));
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isMotionOn]);

  return <canvas ref={canvasRef} className="motes-canvas" aria-hidden="true" />;
}
