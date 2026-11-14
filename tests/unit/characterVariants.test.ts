import { describe, expect, test } from "vitest";
import { CHARACTER_VARIANTS, getVariant } from "@/lib/characterVariants";

describe("character variants", () => {
  test("there are exactly three to choose from", () => {
    expect(CHARACTER_VARIANTS).toHaveLength(3);
  });
  test("each variant differs in both hair and expression", () => {
    const hair = new Set(CHARACTER_VARIANTS.map((v) => v.hair));
    const faces = new Set(CHARACTER_VARIANTS.map((v) => v.expression));
    expect(hair.size).toBe(3);
    expect(faces.size).toBe(3);
  });
  test("every variant has a short label for the picker", () => {
    for (const v of CHARACTER_VARIANTS) expect(v.label.length).toBeGreaterThan(0);
  });
  test("getVariant falls back to the first variant for unknown ids", () => {
    expect(getVariant("nope").id).toBe(CHARACTER_VARIANTS[0].id);
    expect(getVariant("b").id).toBe("b");
  });
});
