import { clamp, lerp } from "./math";

export type MascotPose = Readonly<{
  /** Horizontal center, % of viewport width. */
  x: number;
  /** Feet position, % of viewport height from the top. */
  y: number;
  /** Height as a fraction of the viewport height. */
  scale: number;
  /** Mirror horizontally. */
  flip: boolean;
  /** Resting tilt in degrees. */
  tilt: number;
}>;

export type PoseLayout = "desktop" | "mobile";

/** One pose per section, in page order. Sections are added as they are built. */
export const MASCOT_POSES: Readonly<Record<PoseLayout, readonly MascotPose[]>> = Object.freeze({
  desktop: Object.freeze([Object.freeze({ x: 74, y: 95.5, scale: 0.56, flip: false, tilt: 0 })]),
  mobile: Object.freeze([Object.freeze({ x: 64, y: 95.5, scale: 0.5, flip: false, tilt: 0 })]),
});

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Pose at a scroll position measured in sections (0 = hero). Eases between neighbouring poses. */
export function poseAt(position: number, layout: PoseLayout): MascotPose {
  const list = MASCOT_POSES[layout];
  const p = clamp(position, 0, list.length - 1);
  const i = Math.min(Math.floor(p), list.length - 1);
  const from = list[i];
  const to = list[Math.min(i + 1, list.length - 1)];
  const raw = p - i;
  const t = smooth(raw);
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
    scale: lerp(from.scale, to.scale, t),
    tilt: lerp(from.tilt, to.tilt, t),
    flip: raw < 0.5 ? from.flip : to.flip,
  };
}
