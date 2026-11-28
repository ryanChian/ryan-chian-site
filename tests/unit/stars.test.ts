import { describe, expect, test } from "vitest";
import { buildStars } from "@/lib/stars";

const AREA = { x: [10, 90], y: [5, 40] } as const;

describe("buildStars", () => {
  test("is the same for the same seed", () => {
    expect(buildStars(4, 30, AREA)).toEqual(buildStars(4, 30, AREA));
  });
  test("keeps every star inside the area, with a dim-to-bright range", () => {
    for (const s of buildStars(4, 200, AREA)) {
      expect(s.x).toBeGreaterThanOrEqual(10);
      expect(s.x).toBeLessThanOrEqual(90);
      expect(s.y).toBeGreaterThanOrEqual(5);
      expect(s.y).toBeLessThanOrEqual(40);
      expect(s.low).toBeGreaterThanOrEqual(0.28);
      expect(s.low).toBeLessThanOrEqual(0.4);
      expect(s.high).toBeGreaterThanOrEqual(0.9);
      expect(s.high).toBeLessThanOrEqual(1);
      expect(s.size).toBeGreaterThanOrEqual(1.6);
      expect(s.duration).toBeGreaterThanOrEqual(2);
      expect(s.duration).toBeLessThanOrEqual(6);
      expect(s.peak).toBeGreaterThanOrEqual(1);
    }
  });
  test("mixes quick and slow twinkles, and a few bright stars", () => {
    const stars = buildStars(4, 200, AREA);
    const durations = stars.map((s) => s.duration);
    expect(Math.min(...durations)).toBeLessThan(2.6);
    expect(Math.max(...durations)).toBeGreaterThan(5.4);
    expect(new Set(durations).size).toBe(stars.length);
    const bright = stars.filter((s) => s.isBright).length;
    expect(bright).toBeGreaterThan(5);
    expect(bright).toBeLessThan(60);
  });
});
