import { seeded } from "./water";

export type Star = Readonly<{
  x: number;
  y: number;
  /** Diameter in px. */
  size: number;
  /** One in eight: bigger, and its glow pulses as it brightens. */
  isBright: boolean;
  /** Seconds for one twinkle, 2 to 6; some quick, most slow. */
  duration: number;
  delay: number;
  /** Opacity at its dimmest and brightest. */
  low: number;
  high: number;
  /** Scale at the peak of a twinkle. */
  peak: number;
  /** Glow radius in px. */
  glow: number;
}>;

type Area = Readonly<{ x: readonly [number, number]; y: readonly [number, number] }>;

const between = (r: () => number, [a, b]: readonly [number, number]) => a + r() * (b - a);

/**
 * A seeded field of stars inside `area` (percent of the layer). Every star gets its own timing (2 to 6 s),
 * a dim-to-bright range of roughly 30% to 100%, a peak size and a glow, so they twinkle independently.
 * About one in eight is a brighter, bigger star whose glow pulses.
 */
export function buildStars(seed: number, count: number, area: Area): readonly Star[] {
  const r = seeded(seed);
  return Array.from({ length: count }, () => {
    const isBright = r() < 0.125;
    // squaring skews toward the slow end, leaving a few quick twinklers
    const speed = r();
    return {
      x: between(r, area.x),
      y: between(r, area.y),
      size: isBright ? 3 + r() * 1.2 : 1.6 + r() * 1.2,
      isBright,
      duration: 2 + speed * speed * 4,
      delay: -r() * 6,
      low: 0.28 + r() * 0.12,
      high: isBright ? 1 : 0.9 + r() * 0.1,
      peak: 1 + r() * (isBright ? 0.35 : 0.2),
      glow: isBright ? 8 + r() * 4 : 3 + r() * 3,
    };
  });
}
