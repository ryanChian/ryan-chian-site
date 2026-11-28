import { describe, expect, test } from "vitest";
import { FOREGROUND, HORIZON, PLANT_LEFT, SKYLINE_SCALE, skylineBox, toStagePercent, zoomShift } from "@/lib/stage";
import { SCENES } from "@/lib/scenes";

describe("skylineBox", () => {
  test("puts every painting's waterline on the same line of the stage", () => {
    for (const s of SCENES) {
      const box = skylineBox(s);
      expect(box.top + box.height * s.horizon).toBeCloseTo(HORIZON, 6);
    }
  });
  test("keeps the painting at its own aspect ratio, a little wider than the stage", () => {
    const aspect = FOREGROUND.width / FOREGROUND.height;
    for (const s of SCENES) {
      const box = skylineBox(s);
      // height is a fraction of stage height, width a fraction of stage width
      expect((box.width * aspect) / box.height).toBeCloseTo(s.width / s.height, 6);
      expect(box.width).toBe(SKYLINE_SCALE);
      expect(box.left).toBeCloseTo((1 - SKYLINE_SCALE) / 2, 6);
    }
  });
  test("leaves room for the extended sky above the painting", () => {
    for (const s of SCENES) expect(skylineBox(s).top).toBeGreaterThan(0.2);
  });
});

describe("toStagePercent", () => {
  test("turns foreground pixels into stage percentages", () => {
    const box = toStagePercent({ left: 836, top: 470.5, width: 167.2, height: 94.1 });
    expect(box).toEqual({ left: "50.000%", top: "50.000%", width: "10.000%", height: "10.000%" });
  });
  test("places the plant inside the painting", () => {
    expect(PLANT_LEFT.left + PLANT_LEFT.width).toBeLessThanOrEqual(FOREGROUND.width);
    expect(PLANT_LEFT.top + PLANT_LEFT.height).toBeLessThanOrEqual(FOREGROUND.height);
  });
});

describe("zoomShift", () => {
  const W = 1440;
  const H = 900;
  test("drifts the object toward the middle", () => {
    const { x, y } = zoomShift({ x: 1200, y: 700 }, { width: W, height: H }, 1.45, 0.35);
    expect(x).toBeLessThan(0);
    expect(y).toBeLessThan(0);
  });
  test("never pulls the room's edge into view", () => {
    for (const origin of [{ x: 20, y: 20 }, { x: 160, y: 760 }, { x: 1420, y: 880 }, { x: 720, y: 450 }]) {
      const s = 1.45;
      const { x, y } = zoomShift(origin, { width: W, height: H }, s, 0.35);
      // after scaling about the origin and shifting, the scene must still cover 0..W and 0..H
      expect(origin.x * (1 - s) + x).toBeLessThanOrEqual(1e-9);
      expect(origin.x + s * (W - origin.x) + x).toBeGreaterThanOrEqual(W - 1e-9);
      expect(origin.y * (1 - s) + y).toBeLessThanOrEqual(1e-9);
      expect(origin.y + s * (H - origin.y) + y).toBeGreaterThanOrEqual(H - 1e-9);
    }
  });
});
