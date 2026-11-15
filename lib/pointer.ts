export type Point = Readonly<{ x: number; y: number }>;

const ZERO: Point = Object.freeze({ x: 0, y: 0 });
const DEFAULT_GAZE_RANGE = 400;

/** Offset for an eye or head that looks toward the pointer, capped at maxOffset. */
export function gazeOffset(pointer: Point, center: Point, maxOffset: number, range = DEFAULT_GAZE_RANGE): Point {
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return ZERO;
  const strength = Math.min(distance / range, 1) * maxOffset;
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

/** Push away from the pointer when it is within radius; strongest at the center. */
export function repelOffset(pointer: Point, center: Point, radius: number, maxPush: number): Point {
  const dx = center.x - pointer.x;
  const dy = center.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance >= radius) return ZERO;
  const falloff = 1 - distance / radius;
  const push = falloff * falloff * maxPush;
  return { x: (dx / distance) * push, y: (dy / distance) * push };
}

/** Move a fraction of the way from an element's center toward the pointer. */
export function magnetPull(pointer: Point, center: Point, strength: number): Point {
  if (strength < 0 || strength > 1) throw new RangeError("magnetPull: strength must be between 0 and 1");
  return { x: (pointer.x - center.x) * strength, y: (pointer.y - center.y) * strength };
}

/** Degrees to lean toward the pointer: proportional to horizontal distance, capped at maxDeg. */
export function leanAngle(pointerX: number, centerX: number, range: number, maxDeg: number): number {
  if (!(range > 0)) throw new RangeError("leanAngle: range must be positive");
  const t = Math.max(-1, Math.min(1, (pointerX - centerX) / range));
  return t * maxDeg;
}
