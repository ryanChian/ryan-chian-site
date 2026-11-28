"use client";

import { useEffect, useRef } from "react";
import { SCENES, type Scene } from "@/lib/scenes";
import { timeFromDataset, type TimeId } from "@/lib/time-of-day";
import { SWELL_DEPTHS, buildStrokes, columnSway, strokeAt, stepWeights, swellOffset, type Stroke, type Weights } from "@/lib/water";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";

const STROKES = buildStrokes(20261127);
const MAX_DPR = 2;
const CROSSFADE_S = 1.6;
/** Frame shown when motion is off: a calm, representative moment. */
const STILL_T = 14;
/** The skyline between these points of the painting is the city; its lights reflect below it. */
const CITY_SPAN = Object.freeze({ from: 0.47, to: 0.98 });
const CITY_COLORS = Object.freeze(["#FFD98A", "#FFC27A", "#FFE9B8", "#B8C2FF"]);

const currentTime = (): TimeId => timeFromDataset(document.documentElement.dataset.time);

type Ctx = CanvasRenderingContext2D;

function dash(ctx: Ctx, x: number, y: number, len: number, thick: number) {
  ctx.beginPath();
  ctx.roundRect(x - len / 2, y - thick / 2, len, thick, thick / 2);
  ctx.fill();
}

/** Long, faint swell lines rolling across the whole bay. */
function drawSwell(ctx: Ctx, t: number, w: number, h: number, scene: Scene, weight: number) {
  const SAMPLES = 48;
  ctx.strokeStyle = scene.ripple;
  for (const depth of SWELL_DEPTHS) {
    ctx.globalAlpha = weight * (0.12 + depth * 0.18);
    ctx.lineWidth = 0.8 + depth * 1.4;
    ctx.beginPath();
    for (let k = 0; k <= SAMPLES; k++) {
      const x = k / SAMPLES;
      const y = depth * h + swellOffset(x, depth, t);
      if (k === 0) ctx.moveTo(x * w, y);
      else ctx.lineTo(x * w, y);
    }
    ctx.stroke();
  }
}

function drawOpen(ctx: Ctx, s: Stroke, t: number, w: number, h: number, scene: Scene, weight: number) {
  const f = strokeAt(s, t);
  const depth = s.depth;
  ctx.globalAlpha = weight * f.alpha * (0.26 + 0.45 * depth);
  ctx.fillStyle = scene.ripple;
  const len = s.length * w * (0.35 + depth * 1.5) * f.stretch;
  dash(ctx, f.x * w, depth * h + f.lift * (0.6 + depth * 2.6), len, 0.8 + depth * 2);
}

function drawColumn(ctx: Ctx, s: Stroke, t: number, w: number, h: number, scene: Scene, weight: number) {
  const f = strokeAt(s, t);
  const depth = s.depth;
  const { isMoon } = scene.light;
  const half = w * (isMoon ? 0.004 + 0.016 * depth : 0.008 + 0.034 * depth);
  const x = (scene.light.x + columnSway(t)) * w + (f.x * 2 - 1) * half;
  ctx.globalAlpha = weight * f.alpha * (isMoon ? 0.8 : 0.95) * (1 - depth * 0.55);
  ctx.fillStyle = scene.glint;
  const len = s.length * w * (isMoon ? 0.7 : 1.1) * (0.5 + depth * 1.2) * f.stretch;
  const y = depth * h + f.lift * (0.5 + depth * 2);
  dash(ctx, x, y, len, 1 + depth * 2.2);
  // now and then a stroke catches the light and glints
  if (f.alpha > 0.93 && depth < 0.6) {
    ctx.globalAlpha = weight * (f.alpha - 0.93) * 10;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + depth * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCity(ctx: Ctx, s: Stroke, t: number, w: number, h: number, weight: number, index: number) {
  const f = strokeAt(s, t);
  ctx.globalAlpha = weight * f.alpha * 0.85;
  ctx.fillStyle = CITY_COLORS[index % CITY_COLORS.length];
  const x = (CITY_SPAN.from + f.x * (CITY_SPAN.to - CITY_SPAN.from)) * w;
  dash(ctx, x, s.depth * h + 2 + f.lift, 2 + f.stretch * 5, 1.4);
}

function drawScene(ctx: Ctx, scene: Scene, weight: number, t: number, w: number, h: number) {
  drawSwell(ctx, t, w, h, scene, weight);
  STROKES.forEach((s, i) => {
    if (s.lane === "open") drawOpen(ctx, s, t, w, h, scene, weight);
    else if (s.lane === "column") drawColumn(ctx, s, t, w, h, scene, weight);
    else if (scene.light.isMoon) drawCity(ctx, s, t, w, h, weight, i);
  });
}

/**
 * Light on the bay: wave crests rolling across, the sun's (or moon's) reflection shimmering in a column below
 * it, and at night the city's lights breaking up on the water. Drawn over the painted water, crossfading
 * with the time of day.
 */
export function Water() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isAmbientOn } = useMotionPrefs();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let size = { w: 0, h: 0 };
    let weights: Weights = { sunrise: 0, sunset: 0, night: 0, [currentTime()]: 1 };
    const render = (t: number) => {
      ctx.clearRect(0, 0, size.w, size.h);
      for (const scene of SCENES) {
        const weight = weights[scene.id];
        if (weight > 0.01) drawScene(ctx, scene, weight, t, size.w, size.h);
      }
      ctx.globalAlpha = 1;
    };
    const still = () => {
      weights = { sunrise: 0, sunset: 0, night: 0, [currentTime()]: 1 };
      render(STILL_T);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      size = { w: r.width, h: r.height };
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // resizing clears the canvas; with motion off nothing else would repaint it
      if (!isAmbientOn) still();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    if (!isAmbientOn) {
      const watch = new MutationObserver(still);
      watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-time"] });
      return () => {
        observer.disconnect();
        watch.disconnect();
      };
    }

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      weights = stepWeights(weights, currentTime(), dt, CROSSFADE_S);
      render(now / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isAmbientOn]);

  return <canvas ref={canvasRef} className="water-canvas" aria-hidden="true" />;
}
