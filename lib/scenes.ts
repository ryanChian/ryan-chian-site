import type { TimeId } from "./time-of-day";

/** CSS filter values for the foreground at this time of day. Same functions every time so they crossfade. */
export type Grade = Readonly<{ brightness: number; saturate: number; hue: number; sepia: number }>;

export type Scene = Readonly<{
  id: TimeId;
  label: string;
  src: string;
  /** Natural size of the painting. */
  width: number;
  height: number;
  /** Waterline, as a fraction of the painting's height. */
  horizon: number;
  /** Sun or moon, as fractions of the painting. Its reflection runs straight down from here. */
  light: Readonly<{ x: number; y: number; isMoon: boolean }>;
  /** Top of the screen. */
  zenith: string;
  /** The painting's own top-row color; the sky gradient lands on it so there is no seam. */
  imageTop: string;
  /** The painting's bottom-row water, and a deeper tone for the bay closer to the balcony. */
  water: string;
  waterDeep: string;
  /** Reflection of the sun or moon on the water. */
  glint: string;
  /** Light catching the crest of each wave. */
  ripple: string;
  /** Outline color sampled from the painting. */
  line: string;
  /**
   * Sky just above the painting's faded top edge. Deep enough that cream text over it clears 4.5:1;
   * the sky then brightens into the painting's own top-row color, like a glow over the horizon.
   */
  skyMid: string;
  cloudTop: string;
  cloudBottom: string;
  /** Cursor trail, sparkles and petals. */
  sparkle: readonly string[];
  grade: Grade;
  /** Color washed over the foreground, and how strongly. */
  tint: string;
  tintStrength: number;
  isLampOn: boolean;
  /** Window and bridge light layers that switch on one group at a time. */
  lights: readonly string[];
}>;

export const SCENES: readonly Scene[] = Object.freeze([
  Object.freeze({
    id: "sunrise",
    label: "Sunrise",
    src: "/scene/sunrise.webp",
    width: 2114,
    height: 392,
    horizon: 344 / 392,
    light: Object.freeze({ x: 0.32, y: 0.71, isMoon: false }),
    zenith: "#563E8E",
    imageTop: "#AD76B9",
    water: "#9460A7",
    waterDeep: "#6E4A93",
    glint: "#FFD9A0",
    ripple: "#E7A9CF",
    line: "#352171",
    skyMid: "#6A4F9E",
    cloudTop: "#FFDCC0",
    cloudBottom: "#F9A2B3",
    sparkle: Object.freeze(["#FDE7B3", "#FA8B94", "#FDA582", "#FFF4E6"]),
    grade: Object.freeze({ brightness: 1.14, saturate: 0.92, hue: 0, sepia: 0.06 }),
    tint: "#FFE6D6",
    tintStrength: 0.22,
    isLampOn: false,
    lights: Object.freeze([]),
  }),
  Object.freeze({
    id: "sunset",
    label: "Sunset",
    src: "/scene/sunset.webp",
    width: 2110,
    height: 390,
    horizon: 332 / 390,
    light: Object.freeze({ x: 0.32, y: 0.71, isMoon: false }),
    zenith: "#4A5FC0",
    imageTop: "#89A6F3",
    water: "#A48BC9",
    waterDeep: "#7A66AC",
    glint: "#FFE0A6",
    ripple: "#E9CFEA",
    line: "#362E6F",
    skyMid: "#5268C8",
    cloudTop: "#FFF1DC",
    cloudBottom: "#E8C2DE",
    sparkle: Object.freeze(["#FDE3A8", "#EDC2BF", "#FFF6EA", "#C9B8F2"]),
    grade: Object.freeze({ brightness: 1.06, saturate: 1.12, hue: -6, sepia: 0.16 }),
    tint: "#FFB27A",
    tintStrength: 0.2,
    isLampOn: false,
    lights: Object.freeze([]),
  }),
  Object.freeze({
    id: "night",
    label: "Night",
    src: "/scene/night.webp",
    width: 2102,
    height: 380,
    horizon: 336 / 380,
    light: Object.freeze({ x: 0.23, y: 0.21, isMoon: true }),
    zenith: "#0E1645",
    imageTop: "#192764",
    water: "#353984",
    waterDeep: "#1F2463",
    glint: "#FFF0C8",
    ripple: "#7B86D6",
    line: "#08071A",
    skyMid: "#152058",
    cloudTop: "#6E66BC",
    cloudBottom: "#47439A",
    sparkle: Object.freeze(["#FBE7D8", "#FFE29A", "#B9C4FF", "#FFFFFF"]),
    grade: Object.freeze({ brightness: 0.74, saturate: 0.92, hue: 10, sepia: 0 }),
    tint: "#3B3BA8",
    tintStrength: 0.4,
    isLampOn: true,
    lights: Object.freeze([0, 1, 2, 3].map((g) => `/scene/night-lights-${g}.webp`)),
  }),
]);

export function getScene(id: TimeId): Scene {
  const found = SCENES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown scene: ${id}`);
  return found;
}
