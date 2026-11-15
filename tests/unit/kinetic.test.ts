import { describe, expect, test } from "vitest";
import { splitGraphemes } from "@/lib/kinetic";

describe("splitGraphemes", () => {
  test("keeps spaces as their own entries", () => {
    expect(splitGraphemes("Ry an")).toEqual(["R", "y", " ", "a", "n"]);
  });
  test("keeps an accented letter whole", () => {
    expect(splitGraphemes("e\u0301a")).toEqual(["e\u0301", "a"]);
  });
  test("returns an empty list for an empty string", () => {
    expect(splitGraphemes("")).toEqual([]);
  });
});
