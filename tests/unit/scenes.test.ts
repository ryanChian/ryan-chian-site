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
      const colors = [s.zenith, s.imageTop, s.water, s.waterDeep, s.glint, s.ripple, s.line, s.skyMid, s.cloudTop, s.cloudBottom, s.tint, ...s.sparkle];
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
  test("cream text clears 4.5:1 on the sky behind the hero, at every time of day", () => {
    const channel = (c: number) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const cream = luminance("#FFF6EC");
    for (const s of SCENES) {
      for (const sky of [s.zenith, s.skyMid]) expect((cream + 0.05) / (luminance(sky) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
  test("getScene throws for an unknown id", () => {
    // @ts-expect-error invalid id on purpose
    expect(() => getScene("noon")).toThrow(/Unknown scene/);
  });
});
