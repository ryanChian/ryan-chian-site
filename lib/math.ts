export function clamp(value: number, min: number, max: number): number {
  if (min > max) throw new RangeError(`clamp: min (${min}) is greater than max (${max})`);
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  shouldClamp = false,
): number {
  if (inMin === inMax) throw new RangeError("mapRange: input range is empty");
  const t = (value - inMin) / (inMax - inMin);
  const mapped = lerp(outMin, outMax, t);
  if (!shouldClamp) return mapped;
  return clamp(mapped, Math.min(outMin, outMax), Math.max(outMin, outMax));
}
