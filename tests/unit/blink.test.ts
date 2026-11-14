import { describe, expect, test } from "vitest";
import { BLINK_MAX_MS, BLINK_MIN_MS, nextBlinkDelay } from "@/lib/blink";

describe("nextBlinkDelay", () => {
  test("returns the minimum delay for a random value of 0", () => {
    expect(nextBlinkDelay(0)).toBe(BLINK_MIN_MS);
  });
  test("stays below the maximum for random values near 1", () => {
    expect(nextBlinkDelay(0.9999)).toBeLessThan(BLINK_MAX_MS);
  });
  test("rejects random values outside [0, 1)", () => {
    expect(() => nextBlinkDelay(1)).toThrow();
    expect(() => nextBlinkDelay(-0.1)).toThrow();
    expect(() => nextBlinkDelay(Number.NaN)).toThrow();
  });
});
