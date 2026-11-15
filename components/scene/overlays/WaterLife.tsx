import type { BackdropId } from "@/lib/scenes";

type Glint = Readonly<{ x: number; y: number; w: number; delay: number; duration: number; isBright: boolean }>;

/**
 * Light strokes on the bay, in the painting's box coordinates (percent). The bright ones sit in the sun's
 * reflection column, like the painting's own highlights; the rest are faint and tinted from the water.
 */
const GLINTS: readonly Glint[] = [
  { x: 31.2, y: 90.5, w: 2.4, delay: 0, duration: 2.6, isBright: true },
  { x: 33.4, y: 93, w: 1.6, delay: -0.8, duration: 3.1, isBright: true },
  { x: 30.4, y: 95.4, w: 2.8, delay: -1.6, duration: 2.8, isBright: true },
  { x: 32.6, y: 97.6, w: 1.8, delay: -2.2, duration: 3.4, isBright: true },
  { x: 29.6, y: 92, w: 1.2, delay: -1.1, duration: 2.4, isBright: true },
  { x: 34.6, y: 96, w: 1.3, delay: -0.4, duration: 3, isBright: true },
  { x: 58, y: 92.5, w: 1, delay: -1.9, duration: 3.6, isBright: false },
  { x: 71, y: 95.5, w: 1.1, delay: -0.6, duration: 3.2, isBright: false },
  { x: 12, y: 94, w: 0.9, delay: -2.6, duration: 3.8, isBright: false },
  { x: 85, y: 91.5, w: 0.8, delay: -1.3, duration: 3.4, isBright: false },
];

const BRIGHT: Readonly<Record<BackdropId, string>> = { sunrise: "#FED794", sunset: "#FDE3A8", night: "#FFE7B8" };
const DIM: Readonly<Record<BackdropId, string>> = { sunrise: "#E9A9C2", sunset: "#E4CBE6", night: "#8E9BE0" };
/** Where the sun (or moon) sits in each painting, in box percent. */
const SUN: Readonly<Record<BackdropId, Readonly<{ x: number; y: number }> | null>> = {
  sunrise: { x: 32, y: 73 },
  sunset: { x: 31, y: 74 },
  night: null,
};

export function WaterLife({ id, isLight }: Readonly<{ id: BackdropId; isLight: boolean }>) {
  const glints = isLight ? GLINTS.filter((g) => g.isBright) : GLINTS;
  const sun = SUN[id];
  return (
    <div className="water-life" aria-hidden="true">
      {sun && <span className="sun-glow anim" style={{ left: `${sun.x}%`, top: `${sun.y}%` }} />}
      {glints.map((g) => (
        <span
          key={`${g.x}-${g.y}`}
          className={`glint anim${g.isBright ? "" : " glint--dim"}`}
          style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.w}%`, background: g.isBright ? BRIGHT[id] : DIM[id], animationDelay: `${g.delay}s`, animationDuration: `${g.duration}s` }}
        />
      ))}
    </div>
  );
}
