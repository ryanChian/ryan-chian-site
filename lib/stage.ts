/**
 * The scene is laid out on a "stage" with the foreground painting's proportions. Every layer is positioned
 * in fractions of the stage, so the skyline, the water and the clickable objects stay registered at any size.
 */
export const FOREGROUND = Object.freeze({ width: 1672, height: 941 });

/** Where the bay's waterline sits, as a fraction of stage height (matches the reference composition). */
export const HORIZON = 0.672;

/** The skyline is drawn a little wider than the stage so pointer parallax never shows its edges. */
export const SKYLINE_SCALE = 1.1;

export type Box = Readonly<{ left: number; top: number; width: number; height: number }>;

type Painting = Readonly<{ width: number; height: number; horizon: number }>;

/** Skyline position in stage fractions (left/width of stage width, top/height of stage height). */
export function skylineBox(painting: Painting): Box {
  const stageAspect = FOREGROUND.width / FOREGROUND.height;
  const height = (SKYLINE_SCALE * stageAspect * painting.height) / painting.width;
  return { left: (1 - SKYLINE_SCALE) / 2, top: HORIZON - painting.horizon * height, width: SKYLINE_SCALE, height };
}

/** Leaves of the cabinet plant over open window, lifted into their own layer so they sway. Matches scripts/build-scene.mjs. */
export const PLANT: Box = Object.freeze({ left: 174, top: 640, width: 110, height: 70 });

/** Pendant lamp bulb, in foreground pixels. */
export const LAMP_BULB = Object.freeze({ x: 1568, y: 238 });

/** Converts a box in foreground pixels to CSS percentages of the stage. */
export function toStagePercent(box: Box): Readonly<{ left: string; top: string; width: string; height: string }> {
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  return {
    left: pct(box.left, FOREGROUND.width),
    top: pct(box.top, FOREGROUND.height),
    width: pct(box.width, FOREGROUND.width),
    height: pct(box.height, FOREGROUND.height),
  };
}

/** Height (foreground px) of the generated roof that continues above the painting. Matches scripts/build-scene.mjs. */
export const ROOF_EXTENSION_HEIGHT = 520;

type Point = Readonly<{ x: number; y: number }>;
type Size = Readonly<{ width: number; height: number }>;

/**
 * Translation to apply while scaling the scene by `scale` about `origin`: moves the object `pull` of the way
 * toward the middle of the screen, but never so far that the scene's edge comes into view.
 */
export function zoomShift(origin: Point, viewport: Size, scale: number, pull: number): Point {
  const axis = (at: number, size: number) => {
    const wanted = (size / 2 - at) * pull;
    const max = (scale - 1) * at; // left/top edge stays at or beyond 0
    const min = size - at - scale * (size - at); // right/bottom edge stays at or beyond the screen
    return Math.min(max, Math.max(min, wanted));
  };
  return { x: axis(origin.x, viewport.width), y: axis(origin.y, viewport.height) };
}
