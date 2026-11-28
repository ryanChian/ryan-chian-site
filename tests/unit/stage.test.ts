import { describe, expect, test } from "vitest";
import { FOREGROUND, HORIZON, PLANT_LEFT, SKYLINE_SCALE, skylineBox, toStagePercent } from "@/lib/stage";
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
