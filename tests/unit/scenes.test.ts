import { describe, expect, test } from "vitest";
import { SCENES, getScene } from "@/lib/scenes";
import { TIME_IDS } from "@/lib/time-of-day";

const HEX = /^#[0-9A-F]{6}$/i;

describe("scenes", () => {
  test("ships one painting per time of day, in order", () => {
    expect(SCENES.map((s) => s.id)).toEqual([...TIME_IDS]);
  });
  test("every color is a 6-digit hex", () => {
    for (const s of SCENES) {
      const colors = [s.zenith, s.imageTop, s.water, s.waterDeep, s.glint, s.ripple, s.line, s.cloudTop, s.cloudBottom, s.tint, ...s.sparkle];
      for (const c of colors) expect(c).toMatch(HEX);
    }
  });
  test("each painting has its real size and a horizon inside the strip", () => {
    for (const s of SCENES) {
      expect(s.width / s.height).toBeGreaterThan(5);
      expect(s.horizon).toBeGreaterThan(0.8);
      expect(s.horizon).toBeLessThan(0.95);
    }
  });
  test("the sun or moon sits inside the painting", () => {
    for (const s of SCENES) {
      expect(s.light.x).toBeGreaterThan(0);
      expect(s.light.x).toBeLessThan(1);
      expect(s.light.y).toBeLessThan(s.horizon);
    }
  });
  test("only night switches the lamp on and has window lights", () => {
    expect(SCENES.filter((s) => s.isLampOn).map((s) => s.id)).toEqual(["night"]);
    expect(getScene("night").lights.length).toBeGreaterThan(0);
    expect(getScene("sunrise").lights).toHaveLength(0);
  });
  test("getScene throws for an unknown id", () => {
    // @ts-expect-error invalid id on purpose
    expect(() => getScene("noon")).toThrow(/Unknown scene/);
  });
});
