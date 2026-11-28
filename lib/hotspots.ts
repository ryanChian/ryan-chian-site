import type { Box } from "./stage";

export type SectionId = "projects" | "writing" | "interests" | "about" | "contact";
export type HotspotId = "jersey" | "golf" | "books" | "laptop" | "matcha" | "phone";
/** Entries in the Interests panel that an object can open straight to. */
export type InterestId = "basketball" | "golf";
export type LabelSide = "above" | "below";

export type Hotspot = Readonly<{
  id: HotspotId;
  section: SectionId;
  /** Object name shown in the hover label, in serif italic. */
  object: string;
  /** Section name shown after it. */
  title: string;
  /** Eyebrow on the panel this object opens. Empty for none. */
  eyebrow: string;
  /** For Interests: the entry the panel scrolls to. */
  item?: InterestId;
  /** Clickable zone in foreground pixels. Zones never overlap (see the unit tests). */
  box: Box;
  labelSide: LabelSide;
}>;

/**
 * Measured on foreground2.png. The laptop, matcha and phone sit close together on the desk, so their zones are
 * cut to meet without overlapping: the laptop stops where the cup starts, and the cup stops just above the
 * phone. The jersey's zone ends above the golf bag's.
 */
export const HOTSPOTS: readonly Hotspot[] = Object.freeze([
  Object.freeze({ id: "jersey", section: "interests", object: "Jersey", title: "Interests", eyebrow: "On the wall", item: "basketball", box: Object.freeze({ left: 10, top: 84, width: 120, height: 362 }), labelSide: "below" }),
  Object.freeze({ id: "golf", section: "interests", object: "Golf clubs", title: "Interests", eyebrow: "On the wall", item: "golf", box: Object.freeze({ left: 50, top: 470, width: 132, height: 346 }), labelSide: "below" }),
  Object.freeze({ id: "books", section: "writing", object: "Books", title: "Writing", eyebrow: "From the book stack", box: Object.freeze({ left: 266, top: 738, width: 194, height: 80 }), labelSide: "above" }),
  Object.freeze({ id: "laptop", section: "projects", object: "Laptop", title: "Projects", eyebrow: "On the laptop", box: Object.freeze({ left: 1344, top: 652, width: 198, height: 126 }), labelSide: "above" }),
  Object.freeze({ id: "matcha", section: "about", object: "Matcha", title: "About", eyebrow: "", box: Object.freeze({ left: 1544, top: 656, width: 62, height: 106 }), labelSide: "above" }),
  Object.freeze({ id: "phone", section: "contact", object: "Phone", title: "Contact", eyebrow: "On the phone", box: Object.freeze({ left: 1568, top: 764, width: 84, height: 49 }), labelSide: "below" }),
] satisfies Hotspot[]);

/** Order of the section links in the nav. */
export const NAV_ORDER: readonly SectionId[] = Object.freeze(["projects", "writing", "interests", "about", "contact"]);

export function getHotspot(id: HotspotId): Hotspot {
  const found = HOTSPOTS.find((h) => h.id === id);
  if (!found) throw new Error(`Unknown hotspot: ${id}`);
  return found;
}

export function hotspotForSection(section: SectionId): Hotspot {
  const found = HOTSPOTS.find((h) => h.section === section);
  if (!found) throw new Error(`No hotspot opens ${section}`);
  return found;
}

export type LabelRequest = Readonly<{
  id: HotspotId;
  /** Point on the object the label's tail points at: horizontal centre, and its top (above) or bottom (below) edge. */
  anchorX: number;
  anchorY: number;
  side: LabelSide;
  width: number;
  height: number;
  /** The object's opposite edge, used if an "above" label would leave the top of the screen. */
  flipY?: number;
}>;

export type PlacedLabel = Readonly<{ id: HotspotId; left: number; top: number; width: number; height: number; side: LabelSide; tailX: number }>;

export type LabelBounds = Readonly<{ minX: number; maxX: number; gap: number; /** Top of the screen; omit for no limit. */ minY?: number }>;

/** The tail keeps this far from a label's rounded ends. */
const TAIL_INSET = 12;
const MAX_PASSES = 12;

type Rect = Readonly<{ left: number; top: number; width: number; height: number }>;

const overlapX = (a: Rect, b: Rect, gap: number) => Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left) + gap;
const overlapY = (a: Rect, b: Rect, gap: number) => Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top) + gap;
const collides = (a: Rect, b: Rect, gap: number) => overlapX(a, b, gap) > 0 && overlapY(a, b, 0) > 0;

/** Whether the label at this left edge still sits over its object (the tail can reach the anchor). */
const coversAnchor = (r: LabelRequest, left: number) => r.anchorX >= left + TAIL_INSET && r.anchorX <= left + r.width - TAIL_INSET;

function initial(r: LabelRequest, b: LabelBounds): PlacedLabel {
  const left = Math.min(Math.max(r.anchorX - r.width / 2, b.minX), b.maxX - r.width);
  const aboveTop = r.anchorY - b.gap - r.height;
  // an object near the top of a cropped screen gets its label underneath instead
  if (r.side === "above" && b.minY !== undefined && aboveTop < b.minY && r.flipY !== undefined) {
    return { id: r.id, left, top: r.flipY + b.gap, width: r.width, height: r.height, side: "below", tailX: 0 };
  }
  const top = r.side === "above" ? aboveTop : r.anchorY + b.gap;
  return { id: r.id, left, top, width: r.width, height: r.height, side: r.side, tailX: 0 };
}

/** Tries to separate two colliding labels sideways, keeping both on screen and over their objects. */
function nudgeApart(a: PlacedLabel, b: PlacedLabel, ra: LabelRequest, rb: LabelRequest, bounds: LabelBounds): readonly [PlacedLabel, PlacedLabel] | null {
  const [left, right, rl, rr] = a.left <= b.left ? [a, b, ra, rb] : [b, a, rb, ra];
  const push = overlapX(left, right, bounds.gap);
  // split the push between the two, then fall back to moving whichever one can
  for (const share of [0.5, 1, 0]) {
    const newLeft = left.left - push * share;
    const newRight = right.left + push * (1 - share);
    const fits = newLeft >= bounds.minX && newRight + right.width <= bounds.maxX;
    if (fits && coversAnchor(rl, newLeft) && coversAnchor(rr, newRight)) {
      const moved: readonly [PlacedLabel, PlacedLabel] = [
        { ...left, left: newLeft },
        { ...right, left: newRight },
      ];
      return a.left <= b.left ? moved : [moved[1], moved[0]];
    }
  }
  return null;
}

/** Moves a label further from its object, by enough to clear another label vertically. */
function stackAway(label: PlacedLabel, other: PlacedLabel, gap: number): PlacedLabel {
  const shift = overlapY(label, other, gap);
  return { ...label, top: label.side === "above" ? label.top - shift : label.top + shift };
}

/**
 * Positions hover labels so none of them overlap or leave the screen. Each starts centred over its object
 * and clamped to the edges; colliding pairs are nudged sideways while both still sit over their objects,
 * and otherwise the later one steps further from its object. Returns new objects; the input is untouched.
 */
export function placeLabels(requests: readonly LabelRequest[], bounds: LabelBounds): readonly PlacedLabel[] {
  for (const r of requests) {
    if (r.width > bounds.maxX - bounds.minX) throw new RangeError(`placeLabels: no room for the ${r.id} label`);
  }
  let placed = requests.map((r) => initial(r, bounds));
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    let changed = false;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        if (!collides(placed[i], placed[j], bounds.gap)) continue;
        const nudged = nudgeApart(placed[i], placed[j], requests[i], requests[j], bounds);
        const next = nudged ?? [placed[i], stackAway(placed[j], placed[i], bounds.gap)];
        placed = placed.map((p, k) => (k === i ? next[0] : k === j ? next[1] : p));
        changed = true;
      }
    }
    if (!changed) break;
  }
  return placed.map((p, k) => {
    const tail = requests[k].anchorX - p.left;
    return { ...p, tailX: Math.min(Math.max(tail, TAIL_INSET), p.width - TAIL_INSET) };
  });
}
