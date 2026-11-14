import { describe, expect, test } from "vitest";
import { clamp, lerp, mapRange } from "@/lib/math";

describe("clamp", () => {
  test("keeps values inside the range unchanged", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
  test("pins values below the minimum to the minimum", () => {
    expect(clamp(-3, 0, 10)).toBe(0);
  });
  test("pins values above the maximum to the maximum", () => {
    expect(clamp(12, 0, 10)).toBe(10);
  });
  test("throws when min is greater than max", () => {
    expect(() => clamp(1, 10, 0)).toThrow(/min/);
  });
});

describe("lerp", () => {
  test("returns the start at t=0 and the end at t=1", () => {
    expect(lerp(2, 8, 0)).toBe(2);
    expect(lerp(2, 8, 1)).toBe(8);
  });
  test("interpolates linearly in between", () => {
    expect(lerp(0, 10, 0.25)).toBe(2.5);
  });
});

describe("mapRange", () => {
  test("maps a value from one range to another", () => {
    expect(mapRange(5, 0, 10, 100, 200)).toBe(150);
  });
  test("clamps to the output range when asked", () => {
    expect(mapRange(20, 0, 10, 0, 1, true)).toBe(1);
    expect(mapRange(-5, 0, 10, 0, 1, true)).toBe(0);
  });
  test("extrapolates when clamping is off", () => {
    expect(mapRange(20, 0, 10, 0, 1)).toBe(2);
  });
  test("throws when the input range is empty", () => {
    expect(() => mapRange(1, 3, 3, 0, 1)).toThrow(/input range/);
  });
});
