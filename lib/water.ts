import type { TimeId } from "./time-of-day";

/** Small, fast, seedable PRNG (mulberry32), so the stars and motes land in the same places on every load. */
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
