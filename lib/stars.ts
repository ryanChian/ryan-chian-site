import { seeded } from "./water";

export type Star = Readonly<{
  x: number;
  y: number;
  /** Diameter in px. */
  size: number;
  /** Seconds for one twinkle; some quick, most slow. */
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
 * A seeded field of stars inside `area` (percent of the layer). Every star gets its own timing, brightness
 * range, peak size and glow, so they twinkle independently. About one in eight is a brighter, bigger star.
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
      size: isBright ? 2.4 + r() * 1.2 : 1 + r() * 1.4,
      duration: 1.6 + speed * speed * 6,
      delay: -r() * 8,
      low: 0.12 + r() * 0.3,
      high: isBright ? 1 : 0.7 + r() * 0.3,
      peak: 1 + r() * (isBright ? 0.5 : 0.3),
      glow: isBright ? 7 + r() * 4 : 3 + r() * 4,
    };
  });
}
