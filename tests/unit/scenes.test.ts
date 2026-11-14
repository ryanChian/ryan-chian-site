import { describe, expect, test } from "vitest";
import { SCENES, getScene, sceneToCssVars } from "@/lib/scenes";

const HEX = /^#[0-9A-F]{6}$/i;

describe("scenes", () => {
  test("the hero scene is fog-hour", () => {
    expect(SCENES[0].id).toBe("fog-hour");
  });
  test("every palette color is a 6-digit hex", () => {
    for (const scene of SCENES) {
      for (const value of Object.values(scene.palette)) {
        expect(value).toMatch(HEX);
      }
    }
  });
  test("getScene finds a scene by id", () => {
    expect(getScene("fog-hour").label).toBeTruthy();
  });
  test("getScene throws for an unknown id", () => {
    // @ts-expect-error testing an invalid id on purpose
    expect(() => getScene("nope")).toThrow(/Unknown scene/);
  });
  test("sceneToCssVars maps palette keys to CSS custom properties", () => {
    const vars = sceneToCssVars(getScene("fog-hour"));
    expect(vars["--void-top"]).toBe("#0E0A26");
    expect(vars["--glow"]).toBe("#FF7A4F");
    expect(Object.keys(vars).every((k) => k.startsWith("--"))).toBe(true);
  });
  test("sceneToCssVars returns a new object each call", () => {
    const scene = getScene("fog-hour");
    expect(sceneToCssVars(scene)).not.toBe(sceneToCssVars(scene));
  });
});
