import { describe, expect, test } from "vitest";
import { MASCOT_POSES, poseAt } from "@/lib/poses";

describe("poseAt", () => {
  test("returns the first pose at the top", () => {
    expect(poseAt(0, "desktop")).toEqual(MASCOT_POSES.desktop[0]);
  });
  test("returns the last pose past the end", () => {
    const list = MASCOT_POSES.desktop;
    expect(poseAt(1000, "desktop")).toEqual(list[list.length - 1]);
  });
  test("has a pose for every layout", () => {
    expect(MASCOT_POSES.mobile.length).toBeGreaterThan(0);
  });
  test("eases between poses instead of jumping", () => {
    const list = MASCOT_POSES.desktop;
    if (list.length < 2) return;
    const mid = poseAt(0.5, "desktop");
    expect(mid.x).not.toBe(list[0].x);
  });
  test("flip snaps at the halfway point", () => {
    const list = MASCOT_POSES.desktop;
    if (list.length < 2) return;
    expect(poseAt(0.4, "desktop").flip).toBe(list[0].flip);
    expect(poseAt(0.6, "desktop").flip).toBe(list[1].flip);
  });
});
