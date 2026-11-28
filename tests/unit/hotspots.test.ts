import { describe, expect, test } from "vitest";
import { HOTSPOTS, NAV_ORDER, getHotspot, hotspotForSection, placeLabels, type LabelRequest } from "@/lib/hotspots";
import { FOREGROUND } from "@/lib/stage";

type Rect = Readonly<{ left: number; top: number; width: number; height: number }>;
const overlaps = (a: Rect, b: Rect, gap = 0) =>
  a.left < b.left + b.width + gap && b.left < a.left + a.width + gap && a.top < b.top + b.height + gap && b.top < a.top + a.height + gap;

describe("hotspots", () => {
  test("map each object to its section", () => {
    expect(HOTSPOTS.map((h) => [h.id, h.section])).toEqual([
      ["jersey", "interests"],
      ["golf", "interests"],
      ["books", "writing"],
      ["laptop", "projects"],
      ["matcha", "about"],
      ["phone", "contact"],
    ]);
  });
  test("the jersey and the golf clubs open Interests at their own item", () => {
    expect(getHotspot("jersey").item).toBe("basketball");
    expect(getHotspot("golf").item).toBe("golf");
    expect(getHotspot("laptop").item).toBeUndefined();
  });
  test("labels read object · section", () => {
    expect(HOTSPOTS.map((h) => `${h.object} · ${h.title}`)).toContain("Golf clubs · Interests");
    expect(HOTSPOTS.map((h) => `${h.object} · ${h.title}`)).toContain("Jersey · Interests");
  });
  test("About has no eyebrow; the other panels keep theirs", () => {
    expect(hotspotForSection("about").eyebrow).toBe("");
    expect(hotspotForSection("projects").eyebrow).toBe("On the laptop");
  });
  test("sit inside the painting", () => {
    for (const h of HOTSPOTS) {
      expect(h.box.left).toBeGreaterThanOrEqual(0);
      expect(h.box.top).toBeGreaterThanOrEqual(0);
      expect(h.box.left + h.box.width).toBeLessThanOrEqual(FOREGROUND.width);
      expect(h.box.top + h.box.height).toBeLessThanOrEqual(FOREGROUND.height);
    }
  });
  test("never overlap, with at least a 2px gap between zones", () => {
    for (const a of HOTSPOTS) for (const b of HOTSPOTS) if (a !== b) expect(overlaps(a.box, b.box, 2)).toBe(false);
  });
  test("are at least 44px tall and wide at the smallest stage we render (390x844 phone)", () => {
    const scale = (844 * (1672 / 941) * 1.012) / FOREGROUND.width;
    for (const h of HOTSPOTS) {
      expect(h.box.width * scale).toBeGreaterThanOrEqual(44);
      expect(h.box.height * scale).toBeGreaterThanOrEqual(44);
    }
  });
  test("getHotspot throws for an unknown id", () => {
    // @ts-expect-error invalid id on purpose
    expect(() => getHotspot("lamp")).toThrow(/Unknown hotspot/);
  });
});

/** Builds label requests for the three desk objects at a given stage scale and stage offset, like the page does. */
function deskRequests(scale: number, offsetX: number): LabelRequest[] {
  return HOTSPOTS.filter((h) => ["laptop", "matcha", "phone"].includes(h.id)).map((h) => ({
    id: h.id,
    anchorX: offsetX + (h.box.left + h.box.width / 2) * scale,
    anchorY: (h.labelSide === "above" ? h.box.top : h.box.top + h.box.height) * scale,
    side: h.labelSide,
    width: h.id === "laptop" ? 150 : 140,
    height: 34,
  }));
}

describe("placeLabels", () => {
  const MARGIN = 12;
  const GAP = 8;
  const VIEWPORTS = [320, 390, 768, 1024, 1280, 1440, 1920, 2560];

  for (const vw of VIEWPORTS) {
    test(`desk labels never overlap or leave the screen at ${vw}px`, () => {
      const stageWidth = Math.max(vw * 1.02, 844 * 1.8);
      const scale = stageWidth / FOREGROUND.width;
      const offsetX = vw - stageWidth * 0.995;
      const placed = placeLabels(deskRequests(scale, offsetX), { minX: MARGIN, maxX: vw - MARGIN, gap: GAP });
      for (const p of placed) {
        expect(p.left).toBeGreaterThanOrEqual(MARGIN - 1e-6);
        expect(p.left + p.width).toBeLessThanOrEqual(vw - MARGIN + 1e-6);
      }
      for (const a of placed) for (const b of placed) if (a !== b) expect(overlaps(a, b)).toBe(false);
    });
  }

  test("keeps each tail pointing at its object", () => {
    const placed = placeLabels(deskRequests(0.95, -100), { minX: 12, maxX: 1440 - 12, gap: 8 });
    for (const p of placed) {
      expect(p.tailX).toBeGreaterThanOrEqual(12);
      expect(p.tailX).toBeLessThanOrEqual(p.width - 12);
    }
  });

  test("a lone label is centred over its object", () => {
    const [p] = placeLabels([{ id: "laptop", anchorX: 500, anchorY: 300, side: "above", width: 100, height: 30 }], { minX: 0, maxX: 1000, gap: 8 });
    expect(p.left).toBe(450);
    expect(p.top).toBe(300 - 8 - 30);
    expect(p.tailX).toBe(50);
  });

  test("labels below an object sit under it", () => {
    const [p] = placeLabels([{ id: "phone", anchorX: 500, anchorY: 300, side: "below", width: 100, height: 30 }], { minX: 0, maxX: 1000, gap: 8 });
    expect(p.top).toBe(308);
  });

  test("clamps to the right edge and moves the tail instead", () => {
    const [p] = placeLabels([{ id: "matcha", anchorX: 990, anchorY: 300, side: "above", width: 100, height: 30 }], { minX: 10, maxX: 1000, gap: 8 });
    expect(p.left + p.width).toBe(1000);
    expect(p.tailX).toBe(88);
  });

  test("does not mutate its input", () => {
    const input = Object.freeze([Object.freeze({ id: "laptop" as const, anchorX: 500, anchorY: 300, side: "above" as const, width: 100, height: 30 })]);
    expect(() => placeLabels(input, { minX: 0, maxX: 1000, gap: 8 })).not.toThrow();
  });

  test("a label that would leave the top of the screen flips below its object", () => {
    const [p] = placeLabels([{ id: "jersey", anchorX: 500, anchorY: 20, side: "above", width: 100, height: 30, flipY: 400 }], { minX: 0, maxX: 1000, minY: 0, gap: 8 });
    expect(p.side).toBe("below");
    expect(p.top).toBe(408);
  });

  test("all six labels stay apart and on screen on a wide desktop", () => {
    const scale = 1454 / FOREGROUND.width;
    const requests = HOTSPOTS.map((h) => ({
      id: h.id,
      anchorX: (h.box.left + h.box.width / 2) * scale,
      anchorY: (h.labelSide === "above" ? h.box.top : h.box.top + h.box.height) * scale,
      flipY: (h.labelSide === "above" ? h.box.top + h.box.height : h.box.top) * scale,
      side: h.labelSide,
      width: h.id === "golf" ? 170 : 150,
      height: 40,
    }));
    const placed = placeLabels(requests, { minX: 12, maxX: 1454 - 12, minY: 0, gap: 10 });
    for (const a of placed) for (const b of placed) if (a !== b) expect(overlaps(a, b)).toBe(false);
    for (const p of placed) expect(p.top).toBeGreaterThanOrEqual(0);
  });

  test("rejects a screen too narrow for any label", () => {
    expect(() => placeLabels([{ id: "laptop", anchorX: 5, anchorY: 300, side: "above", width: 100, height: 30 }], { minX: 0, maxX: 50, gap: 8 })).toThrow(RangeError);
  });
});

describe("hotspotForSection", () => {
  test("finds the object that opens each section", () => {
    expect(hotspotForSection("projects").id).toBe("laptop");
    expect(hotspotForSection("contact").id).toBe("phone");
    expect(hotspotForSection("interests").id).toBe("jersey");
  });
  test("throws for a section nothing opens", () => {
    // @ts-expect-error invalid id on purpose
    expect(() => hotspotForSection("blog")).toThrow(/No hotspot/);
  });
});

describe("NAV_ORDER", () => {
  test("lists every section once, projects first", () => {
    expect(NAV_ORDER).toEqual(["projects", "writing", "interests", "about", "contact"]);
    expect([...NAV_ORDER].sort()).toEqual([...new Set(HOTSPOTS.map((h) => h.section))].sort());
  });
});
