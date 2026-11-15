import { clamp } from "./math";

export type BackdropId = "sunrise" | "sunset" | "night";

export type Backdrop = Readonly<{
  id: BackdropId;
  src: string;
  /** Natural width / height of the painting. */
  aspect: number;
  /** Sky color for the top of the screen, above the painting. */
  zenith: string;
  /** The painting's own top-row color; the sky gradient lands on it so the seam disappears. */
  imageTop: string;
  /** Text and fill color that reads on this sky. */
  ink: string;
  /** Line color taken from the painting's outlines. */
  outline: string;
  /** Colors sampled from the painting, used for sparkles and the cursor trail. */
  sparkle: readonly string[];
  /** Drawn cloud fill, top and bottom, matching the painting's own clouds. */
  cloudTop: string;
  cloudBottom: string;
}>;

export type BackdropStop = Readonly<{
  id: BackdropId;
  /** Scroll position, in viewport heights, where this backdrop is fully shown. */
  at: number;
  /** How many viewport heights it stays fully shown before blending into the next one. */
  hold: number;
}>;

export const BACKDROPS: readonly Backdrop[] = Object.freeze([
  Object.freeze({
    id: "sunrise",
    src: "/scenes/sunrise.webp",
    aspect: 2114 / 392,
    zenith: "#9675C3",
    imageTop: "#AC77BB",
    ink: "#FFF4E6",
    outline: "#352171",
    sparkle: Object.freeze(["#FDE7B3", "#FA8B94", "#FDA582", "#FFF4E6"]),
    cloudTop: "#FFDCC0",
    cloudBottom: "#F9A2B3",
  }),
  Object.freeze({
    id: "sunset",
    src: "/scenes/sunset.webp",
    aspect: 2110 / 390,
    zenith: "#6C8BE6",
    imageTop: "#8AA5F3",
    ink: "#FFF6EA",
    outline: "#362E6F",
    sparkle: Object.freeze(["#FDE3A8", "#EDC2BF", "#FFF6EA", "#C9B8F2"]),
    cloudTop: "#FFF1DC",
    cloudBottom: "#E8C2DE",
  }),
  Object.freeze({
    id: "night",
    src: "/scenes/night.webp",
    aspect: 2102 / 380,
    zenith: "#111A4C",
    imageTop: "#1B2865",
    ink: "#FBE7D8",
    outline: "#08071A",
    sparkle: Object.freeze(["#FBE7D8", "#FFE29A", "#B9C4FF", "#FFFFFF"]),
    cloudTop: "#6E66BC",
    cloudBottom: "#47439A",
  }),
]);

export function getBackdrop(id: BackdropId): Backdrop {
  const found = BACKDROPS.find((b) => b.id === id);
  if (!found) throw new Error(`Unknown backdrop: ${id}`);
  return found;
}

/** Sunrise holds through the bio, sunset owns the middle sections, night lands on contact. */
export const BACKDROP_STOPS: readonly BackdropStop[] = Object.freeze([
  Object.freeze({ id: "sunrise", at: 0, hold: 1 }),
  Object.freeze({ id: "sunset", at: 2.4, hold: 0.8 }),
  Object.freeze({ id: "night", at: 4.4, hold: 0 }),
]);

export type BackdropWeights = Readonly<Record<BackdropId, number>>;

const ZERO_WEIGHTS: BackdropWeights = Object.freeze({ sunrise: 0, sunset: 0, night: 0 });

/** Opacity of each backdrop at a scroll position (in viewport heights). Weights sum to 1. */
export function backdropWeights(position: number, stops: readonly BackdropStop[] = BACKDROP_STOPS): BackdropWeights {
  if (stops.length === 0) throw new RangeError("backdropWeights: needs at least one stop");
  for (let i = 1; i < stops.length; i++) {
    if (stops[i].at <= stops[i - 1].at + stops[i - 1].hold) {
      throw new RangeError("backdropWeights: stops must be sorted and not overlap");
    }
  }
  const first = stops[0];
  const last = stops[stops.length - 1];
  const p = clamp(position, first.at, Math.max(first.at, last.at));
  if (p >= last.at) return { ...ZERO_WEIGHTS, [last.id]: 1 };

  const index = stops.findIndex((s, i) => i < stops.length - 1 && p < stops[i + 1].at);
  const from = stops[index];
  const to = stops[index + 1];
  const blendStart = from.at + from.hold;
  if (p <= blendStart) return { ...ZERO_WEIGHTS, [from.id]: 1 };
  const t = (p - blendStart) / (to.at - blendStart);
  return { ...ZERO_WEIGHTS, [from.id]: 1 - t, [to.id]: t };
}
