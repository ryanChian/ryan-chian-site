import { describe, expect, test } from "vitest";
import { getQualityTier } from "@/lib/quality";

describe("getQualityTier", () => {
  test("desktop gets transmission, the reflective floor and the most bubbles", () => {
    const q = getQualityTier({ isMobile: false });
    expect(q.tier).toBe("high");
    expect(q.useTransmission).toBe(true);
    expect(q.useReflector).toBe(true);
    expect(q.bubbleCount).toBeGreaterThan(getQualityTier({ isMobile: true }).bubbleCount);
  });
  test("mobile gets a simpler scene with a capped pixel ratio", () => {
    const q = getQualityTier({ isMobile: true });
    expect(q.tier).toBe("low");
    expect(q.useTransmission).toBe(false);
    expect(q.useReflector).toBe(false);
    expect(q.maxDpr).toBeLessThanOrEqual(1.5);
  });
  test("returns a fresh object each call", () => {
    expect(getQualityTier({ isMobile: false })).not.toBe(getQualityTier({ isMobile: false }));
  });
});
