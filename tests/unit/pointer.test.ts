import { describe, expect, test } from "vitest";
import { gazeOffset, magnetPull, repelOffset } from "@/lib/pointer";

describe("gazeOffset", () => {
  test("is zero when the pointer sits on the center", () => {
    expect(gazeOffset({ x: 10, y: 10 }, { x: 10, y: 10 }, 4)).toEqual({ x: 0, y: 0 });
  });
  test("never exceeds the max offset however far the pointer is", () => {
    const o = gazeOffset({ x: 5000, y: 0 }, { x: 0, y: 0 }, 4);
    expect(Math.hypot(o.x, o.y)).toBeCloseTo(4, 5);
    expect(o.x).toBeGreaterThan(0);
  });
  test("scales smoothly for nearby pointers", () => {
    const near = gazeOffset({ x: 50, y: 0 }, { x: 0, y: 0 }, 4, 200);
    expect(near.x).toBeGreaterThan(0);
    expect(near.x).toBeLessThan(4);
  });
  test("points toward the pointer on both axes", () => {
    const o = gazeOffset({ x: -100, y: 100 }, { x: 0, y: 0 }, 4);
    expect(o.x).toBeLessThan(0);
    expect(o.y).toBeGreaterThan(0);
  });
});

describe("repelOffset", () => {
  test("is zero outside the radius", () => {
    expect(repelOffset({ x: 300, y: 0 }, { x: 0, y: 0 }, 200, 30)).toEqual({ x: 0, y: 0 });
  });
  test("pushes away from the pointer inside the radius", () => {
    const o = repelOffset({ x: 50, y: 0 }, { x: 0, y: 0 }, 200, 30);
    expect(o.x).toBeLessThan(0);
    expect(o.y).toBeCloseTo(0, 5);
  });
  test("pushes harder the closer the pointer is", () => {
    const close = repelOffset({ x: 20, y: 0 }, { x: 0, y: 0 }, 200, 30);
    const far = repelOffset({ x: 150, y: 0 }, { x: 0, y: 0 }, 200, 30);
    expect(Math.abs(close.x)).toBeGreaterThan(Math.abs(far.x));
    expect(Math.abs(close.x)).toBeLessThanOrEqual(30);
  });
  test("is zero when the pointer is exactly on the center", () => {
    expect(repelOffset({ x: 0, y: 0 }, { x: 0, y: 0 }, 200, 30)).toEqual({ x: 0, y: 0 });
  });
});

describe("magnetPull", () => {
  test("moves a fraction of the way toward the pointer", () => {
    expect(magnetPull({ x: 100, y: 50 }, { x: 0, y: 0 }, 0.3)).toEqual({ x: 30, y: 15 });
  });
  test("rejects strengths outside 0..1", () => {
    expect(() => magnetPull({ x: 1, y: 1 }, { x: 0, y: 0 }, 1.5)).toThrow(/strength/);
  });
});

import { leanAngle } from "@/lib/pointer";

describe("leanAngle", () => {
  test("is zero when the pointer is level with the center", () => {
    expect(leanAngle(500, 500, 1000, 6)).toBe(0);
  });
  test("leans right for a pointer on the right, capped at max", () => {
    expect(leanAngle(5000, 500, 1000, 6)).toBe(6);
    expect(leanAngle(750, 500, 1000, 6)).toBeGreaterThan(0);
  });
  test("leans left for a pointer on the left", () => {
    expect(leanAngle(0, 500, 1000, 6)).toBeLessThan(0);
  });
  test("rejects a non-positive range", () => {
    expect(() => leanAngle(0, 0, 0, 6)).toThrow(RangeError);
  });
});
