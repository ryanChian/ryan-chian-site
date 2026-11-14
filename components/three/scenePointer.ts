import { type Camera, Plane, Raycaster, Vector2, Vector3 } from "three";
import type { MotionValue } from "framer-motion";

const raycaster = new Raycaster();
const ndc = new Vector2();
const plane = new Plane(new Vector3(0, 0, 1), 0);

/** Window pointer (CSS px) to normalized device coords, relative to the canvas rect. */
export function toNdc(px: MotionValue<number>, py: MotionValue<number>, rect: DOMRect, out: Vector2): Vector2 {
  const x = ((px.get() - rect.left) / rect.width) * 2 - 1;
  const y = -(((py.get() - rect.top) / rect.height) * 2 - 1);
  return out.set(Math.max(-1.5, Math.min(1.5, x)), Math.max(-1.5, Math.min(1.5, y)));
}

/** Where the pointer ray crosses the plane z = `z`, written into `out`. Returns null if parallel. */
export function pointerOnPlaneZ(camera: Camera, pointerNdc: Vector2, z: number, out: Vector3): Vector3 | null {
  ndc.copy(pointerNdc);
  raycaster.setFromCamera(ndc, camera);
  plane.constant = -z;
  return raycaster.ray.intersectPlane(plane, out);
}
