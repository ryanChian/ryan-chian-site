import type { TimeId } from "./time-of-day";

/** Small, fast, seedable PRNG (mulberry32), so the bay looks the same on every load. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exponent for row spacing: rows bunch up toward the horizon like real water seen from above. */
const PERSPECTIVE = 1.7;

/** Depth of row i of count, from 0 (horizon) to 1 (closest to the balcony). */
export function rowDepth(i: number, count: number): number {
  if (count < 2) throw new RangeError("rowDepth: needs at least two rows");
  return Math.pow(i / (count - 1), PERSPECTIVE);
}

/**
 * open: wave crests across the whole bay. column: the sun or moon's reflection. city: lights under the skyline.
 * For column and city, x is a position inside that lane (0 to 1), not across the bay.
 */
export type Lane = "open" | "column" | "city";

export type Stroke = Readonly<{ x: number; depth: number; length: number; speed: number; phase: number; lane: Lane }>;

const ROWS = 30;
const OPEN_PER_ROW = 7;
const COLUMN_PER_ROW = 6;
const CITY_ROWS = 12;
const CITY_PER_ROW = 9;

export function buildStrokes(seed: number): readonly Stroke[] {
  const rand = seeded(seed);
  const strokes: Stroke[] = [];
  const add = (lane: Lane, depth: number, count: number) => {
    for (let k = 0; k < count; k++) {
      strokes.push({
        x: rand(),
        depth,
        length: 0.006 + rand() * 0.02,
        // alternate rows drift opposite ways, which reads as swell rather than a conveyor belt
        speed: (0.003 + rand() * 0.006) * (Math.round(depth * ROWS) % 2 ? 1 : -1),
        phase: rand() * Math.PI * 2,
        lane,
      });
    }
  };
  for (let i = 0; i < ROWS; i++) {
    const depth = rowDepth(i, ROWS);
    add("open", depth, OPEN_PER_ROW);
    add("column", depth, COLUMN_PER_ROW);
  }
  for (let i = 0; i < CITY_ROWS; i++) add("city", rowDepth(i, ROWS) * 0.9, CITY_PER_ROW);
  return strokes;
}

export type StrokeFrame = Readonly<{ x: number; alpha: number; lift: number; stretch: number }>;

const frac = (v: number) => v - Math.floor(v);

/** Where a stroke is at time t (seconds): position across its lane, opacity, vertical bob and length factor. */
export function strokeAt(stroke: Stroke, t: number): StrokeFrame {
  const rate = 0.5 + Math.abs(stroke.speed) * 60;
  const wave = Math.sin(t * rate + stroke.phase);
  const drift = stroke.lane === "open" ? stroke.speed * t : Math.sin(t * 0.35 + stroke.phase) * 0.015;
  return {
    x: frac(stroke.x + drift),
    alpha: 0.5 + 0.5 * wave,
    lift: Math.sin(t * 0.9 + stroke.phase + stroke.x * 12),
    stretch: 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * rate * 0.7 + stroke.phase * 1.3)),
  };
}

export type Weights = Readonly<Record<TimeId, number>>;

/** Moves each scene's weight toward the target over roughly `seconds`, keeping the total at 1. */
export function stepWeights(current: Weights, target: TimeId, dt: number, seconds: number): Weights {
  const k = 1 - Math.exp((-dt * 4) / seconds);
  const next = {
    sunrise: current.sunrise + ((target === "sunrise" ? 1 : 0) - current.sunrise) * k,
    sunset: current.sunset + ((target === "sunset" ? 1 : 0) - current.sunset) * k,
    night: current.night + ((target === "night" ? 1 : 0) - current.night) * k,
  };
  const total = next.sunrise + next.sunset + next.night;
  return { sunrise: next.sunrise / total, sunset: next.sunset / total, night: next.night / total };
}

/** Rows of slow swell lines across the bay, as depths from the horizon. */
export const SWELL_DEPTHS: readonly number[] = Object.freeze([0.06, 0.13, 0.22, 0.33, 0.46, 0.6, 0.76, 0.93]);

/**
 * Vertical offset (px) of a swell line at a point across the bay (0 to 1) and time t: two slow sine waves
 * travelling at different speeds, bigger closer to the balcony.
 */
export function swellOffset(x: number, depth: number, t: number): number {
  const amplitude = 0.8 + depth * 3.4;
  return amplitude * (Math.sin(x * 9 + t * 0.55 + depth * 7) * 0.65 + Math.sin(x * 23 - t * 0.9 + depth * 3) * 0.35);
}

/** Sideways drift (fraction of the bay) of the whole sun or moon reflection, so it wavers instead of sitting still. */
export function columnSway(t: number): number {
  return Math.sin(t * 0.37) * 0.0035 + Math.sin(t * 0.91) * 0.0015;
}
