import { describe, expect, test } from "vitest";
import { layoutSplitName, layoutStackedName } from "@/lib/letterLayout";

const ADV = { r: 1, y: 1, a: 1, n: 1, c: 1, h: 1, i: 0.5 } as const;

describe("layoutSplitName", () => {
  test("places the first word left of the gap and the second right of it", () => {
    const letters = layoutSplitName(["ry", "an"], ADV, 2);
    const first = letters.filter((l) => l.word === 0);
    const second = letters.filter((l) => l.word === 1);
    expect(Math.max(...first.map((l) => l.x + l.width))).toBeCloseTo(-1);
    expect(Math.min(...second.map((l) => l.x))).toBeCloseTo(1);
  });
  test("keeps reading order and returns one entry per character", () => {
    const letters = layoutSplitName(["ryan", "chian"], ADV, 2);
    expect(letters.map((l) => l.char).join("")).toBe("ryanchian");
    const xs = letters.map((l) => l.x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });
  test("uses each glyph's own advance", () => {
    const letters = layoutSplitName(["a", "ih"], ADV, 0);
    const [, i, h] = letters;
    expect(h.x - i.x).toBeCloseTo(0.5);
  });
  test("throws on a character with no advance", () => {
    expect(() => layoutSplitName(["z", "a"], ADV, 1)).toThrow(/z/);
  });
  test("rejects a negative gap", () => {
    expect(() => layoutSplitName(["a", "a"], ADV, -1)).toThrow(/gap/);
  });
});

describe("layoutStackedName", () => {
  test("centers each word on its own row, first row on top", () => {
    const letters = layoutStackedName(["ry", "chian"], ADV, 1.2);
    const row0 = letters.filter((l) => l.word === 0);
    const row1 = letters.filter((l) => l.word === 1);
    const center = (row: typeof letters) => (Math.min(...row.map((l) => l.x)) + Math.max(...row.map((l) => l.x + l.width))) / 2;
    expect(center(row0)).toBeCloseTo(0);
    expect(center(row1)).toBeCloseTo(0);
    expect(row0[0].y).toBeGreaterThan(row1[0].y);
    expect(row0[0].y - row1[0].y).toBeCloseTo(1.2);
  });
});
