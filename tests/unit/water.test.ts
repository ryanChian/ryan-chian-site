import { describe, expect, test } from "vitest";
import { SWELL_DEPTHS, buildStrokes, columnSway, rowDepth, seeded, strokeAt, stepWeights, swellOffset } from "@/lib/water";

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

describe("rowDepth", () => {
  test("starts at the horizon and ends at the balcony", () => {
    expect(rowDepth(0, 10)).toBe(0);
    expect(rowDepth(9, 10)).toBe(1);
  });
  test("rows bunch up near the horizon, like perspective", () => {
    const gaps = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => rowDepth(i, 10) - rowDepth(i - 1, 10));
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
  });
  test("rejects fewer than two rows", () => {
    expect(() => rowDepth(0, 1)).toThrow(RangeError);
  });
});

describe("buildStrokes", () => {
  test("is deterministic", () => {
    expect(buildStrokes(3)).toEqual(buildStrokes(3));
  });
  test("puts strokes on every depth, inside the water", () => {
    const strokes = buildStrokes(3);
    expect(strokes.length).toBeGreaterThan(100);
    for (const s of strokes) {
      expect(s.depth).toBeGreaterThanOrEqual(0);
      expect(s.depth).toBeLessThanOrEqual(1);
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(1);
    }
  });
});

describe("strokeAt", () => {
  const stroke = { x: 0.5, depth: 0.5, length: 0.02, speed: 0.01, phase: 0, lane: "open" as const };
  test("drifts sideways over time and wraps around the bay", () => {
    const a = strokeAt(stroke, 0);
    const b = strokeAt(stroke, 10);
    expect(b.x).not.toBeCloseTo(a.x, 4);
    for (let t = 0; t < 400; t += 7) {
      const p = strokeAt(stroke, t);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(1);
    }
  });
  test("fades in and out instead of popping", () => {
    const alphas = Array.from({ length: 60 }, (_, i) => strokeAt(stroke, i * 0.1).alpha);
    expect(Math.min(...alphas)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...alphas)).toBeLessThanOrEqual(1);
    for (let i = 1; i < alphas.length; i++) expect(Math.abs(alphas[i] - alphas[i - 1])).toBeLessThan(0.2);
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

describe("swellOffset", () => {
  test("moves over time", () => {
    expect(swellOffset(0.3, 0.5, 0)).not.toBeCloseTo(swellOffset(0.3, 0.5, 2), 3);
  });
  test("stays gentle: never more than ~4px, smaller near the horizon", () => {
    let far = 0;
    let near = 0;
    for (let t = 0; t < 60; t += 0.7)
      for (let x = 0; x <= 1; x += 0.05) {
        far = Math.max(far, Math.abs(swellOffset(x, 0, t)));
        near = Math.max(near, Math.abs(swellOffset(x, 1, t)));
      }
    expect(near).toBeLessThanOrEqual(4.2);
    expect(far).toBeLessThan(near);
  });
  test("swell rows sit inside the water, in order", () => {
    for (let i = 1; i < SWELL_DEPTHS.length; i++) expect(SWELL_DEPTHS[i]).toBeGreaterThan(SWELL_DEPTHS[i - 1]);
    expect(SWELL_DEPTHS[SWELL_DEPTHS.length - 1]).toBeLessThanOrEqual(1);
  });
});

describe("columnSway", () => {
  test("wavers by under half a percent of the bay", () => {
    for (let t = 0; t < 100; t += 0.5) expect(Math.abs(columnSway(t))).toBeLessThanOrEqual(0.005);
  });
});
