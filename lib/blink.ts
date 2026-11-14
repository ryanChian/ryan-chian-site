export const BLINK_MIN_MS = 2500;
export const BLINK_MAX_MS = 5500;

/** Delay before the next blink. `random` is a value in [0, 1), e.g. Math.random(). */
export function nextBlinkDelay(random: number): number {
  if (!Number.isFinite(random) || random < 0 || random >= 1) {
    throw new RangeError("nextBlinkDelay: random must be in [0, 1)");
  }
  return BLINK_MIN_MS + random * (BLINK_MAX_MS - BLINK_MIN_MS);
}
