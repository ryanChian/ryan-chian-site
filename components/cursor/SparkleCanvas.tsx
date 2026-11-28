"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Point } from "@/lib/pointer";
import { burst, isAlive, spawnTrail, stepParticle, type Particle } from "@/lib/sparkles";

export type SparkleCanvasHandle = Readonly<{
  trail: (at: Point, palette: readonly string[]) => void;
  burst: (at: Point, palette: readonly string[]) => void;
}>;

/** Pointer travel between trail sparkles, in px. */
const TRAIL_SPACING = 11;
const BURST_COUNT = 12;
const MAX_PARTICLES = 140;
const MAX_DPR = 2;

function drawStar(ctx: CanvasRenderingContext2D, p: Particle) {
  const fade = 1 - p.age / p.life;
  const r = p.size * (0.6 + 0.4 * fade);
  const inner = r * 0.28;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = Math.max(0, fade);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const a = (i / 8) * Math.PI * 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = p.color;
  // soft glow instead of an outline, so the trail reads as light
  ctx.shadowColor = p.color;
  ctx.shadowBlur = r * 1.6;
  ctx.fill();
  ctx.restore();
}

/** Full-screen canvas for the cursor's star trail and click bursts. Sleeps when nothing is alive. */
export const SparkleCanvas = forwardRef<SparkleCanvasHandle>(function SparkleCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<readonly Particle[]>([]);
  const frame = useRef(0);
  const last = useRef<Point | null>(null);
  const lastTime = useRef(0);

  const tick = (now: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dt = Math.min((now - lastTime.current) / 1000, 0.05);
    lastTime.current = now;
    particles.current = particles.current.map((p) => stepParticle(p, dt)).filter(isAlive);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.current.forEach((p) => drawStar(ctx, p));
    frame.current = particles.current.length > 0 ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame.current) return;
    lastTime.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  };

  const add = (next: readonly Particle[]) => {
    particles.current = [...particles.current, ...next].slice(-MAX_PARTICLES);
    wake();
  };

  useImperativeHandle(ref, () => ({
    trail: (at, palette) => {
      const prev = last.current;
      if (prev && Math.hypot(at.x - prev.x, at.y - prev.y) < TRAIL_SPACING) return;
      last.current = at;
      add([spawnTrail(at, palette, Math.random)]);
    },
    burst: (at, palette) => add(burst(at, BURST_COUNT, palette, Math.random)),
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  return <canvas ref={canvasRef} className="sparkle-canvas" />;
});
