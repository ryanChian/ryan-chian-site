/** Shared proportions (world units). Feet at y = 0; total height about 2.6, head about half of it. */
export const HEAD_R = 0.68;
export const HEAD_SQUASH = 0.95;
export const HEAD_Y = 1.95;
export const HAIR_R = 0.74;
/** Point on the head surface at azimuth `az` (0 = facing camera, radians) and elevation `el`. */
export function onHead(az: number, el: number, r = HEAD_R): [number, number, number] {
  return [r * Math.sin(az) * Math.cos(el), r * Math.sin(el), r * Math.cos(az) * Math.cos(el) * HEAD_SQUASH];
}
