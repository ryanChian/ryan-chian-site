import { LatheGeometry, Vector2 } from "three";

const STEPS = 18;

/**
 * A soft hair lock: rounded at the root, tapering to a point, hanging along -y from the origin.
 * `curl` bends the tip outward along +z, so locks lift off the face instead of lying flat.
 */
export function makeLockGeometry(curl: number): LatheGeometry {
  const profile = Array.from({ length: STEPS + 1 }, (_, i) => {
    const s = i / STEPS; // 0 root, 1 tip
    const radius = Math.sin(Math.min(1, s * 3.2) * (Math.PI / 2)) * (1 - s) ** 0.6;
    return new Vector2(Math.max(radius, 0.0001), -s);
  });
  const geo = new LatheGeometry(profile, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + curl * y * y);
  }
  geo.computeVertexNormals();
  return geo;
}
