import { describe, expect, test } from "vitest";
import { seeded, stepWeights } from "@/lib/water";

describe("seeded", () => {
  test("repeats the same sequence for the same seed", () => {
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  test("stays in [0, 1)", () => {
    const r = seeded(1);
    for (let i = 0; i < 500; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("stepWeights", () => {
  test("eases toward the target and lands on it", () => {
    let w = { sunrise: 1, sunset: 0, night: 0 };
    for (let i = 0; i < 400; i++) w = stepWeights(w, "night", 1 / 60, 1.5);
    expect(w.night).toBeCloseTo(1, 3);
    expect(w.sunrise).toBeCloseTo(0, 3);
  });
  test("never mutates its input", () => {
    const w = Object.freeze({ sunrise: 1, sunset: 0, night: 0 });
    expect(() => stepWeights(w, "sunset", 0.1, 1.5)).not.toThrow();
    expect(w.sunrise).toBe(1);
  });
  test("weights always sum to 1", () => {
    let w = { sunrise: 0.2, sunset: 0.5, night: 0.3 };
    for (let i = 0; i < 30; i++) {
      w = stepWeights(w, "sunrise", 0.05, 1.5);
      expect(w.sunrise + w.sunset + w.night).toBeCloseTo(1, 6);
    }
  });
});
