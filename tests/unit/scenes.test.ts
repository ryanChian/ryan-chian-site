import { describe, expect, test } from "vitest";
import { BACKDROPS, BACKDROP_STOPS, backdropWeights, getBackdrop, type BackdropStop } from "@/lib/scenes";

const HEX = /^#[0-9A-F]{6}$/i;
const sum = (w: Readonly<Record<string, number>>) => Object.values(w).reduce((a, b) => a + b, 0);

describe("backdrops", () => {
  test("ships sunrise, sunset and night in that order", () => {
    expect(BACKDROPS.map((b) => b.id)).toEqual(["sunrise", "sunset", "night"]);
  });
  test("every color is a 6-digit hex", () => {
    for (const b of BACKDROPS) {
      for (const v of [b.zenith, b.imageTop, b.ink, b.outline, b.cloudTop, b.cloudBottom, ...b.sparkle]) expect(v).toMatch(HEX);
    }
  });
  test("every image has a positive aspect ratio", () => {
    for (const b of BACKDROPS) expect(b.aspect).toBeGreaterThan(1);
  });
  test("getBackdrop throws for an unknown id", () => {
    // @ts-expect-error invalid id on purpose
    expect(() => getBackdrop("noon")).toThrow(/Unknown backdrop/);
  });
});

describe("backdropWeights", () => {
  test("is fully sunrise at the top of the page", () => {
    expect(backdropWeights(0)).toEqual({ sunrise: 1, sunset: 0, night: 0 });
  });
  test("is fully night at and beyond the last stop", () => {
    expect(backdropWeights(99)).toEqual({ sunrise: 0, sunset: 0, night: 1 });
  });
  test("clamps negative positions to the first stop", () => {
    expect(backdropWeights(-3).sunrise).toBe(1);
  });
  test("crossfades linearly between neighbouring stops", () => {
    const [a, b] = BACKDROP_STOPS;
    const mid = (a.at + a.hold + b.at) / 2;
    const w = backdropWeights(mid);
    expect(w[a.id]).toBeCloseTo(0.5, 5);
    expect(w[b.id]).toBeCloseTo(0.5, 5);
  });
  test("weights always sum to 1", () => {
    for (let p = 0; p <= 6; p += 0.37) expect(sum(backdropWeights(p))).toBeCloseTo(1, 6);
  });
  test("holds a stop before it starts blending", () => {
    const stops: readonly BackdropStop[] = [
      { id: "sunrise", at: 0, hold: 1 },
      { id: "night", at: 3, hold: 0 },
    ];
    expect(backdropWeights(0.9, stops).sunrise).toBe(1);
    expect(backdropWeights(2, stops).night).toBeCloseTo(0.5, 5);
  });
  test("rejects unsorted stops", () => {
    const bad: readonly BackdropStop[] = [
      { id: "night", at: 3, hold: 0 },
      { id: "sunrise", at: 0, hold: 0 },
    ];
    expect(() => backdropWeights(1, bad)).toThrow(/sorted/);
  });
});
