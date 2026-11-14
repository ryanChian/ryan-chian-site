"use client";

import { forwardRef, useMemo } from "react";
import { type BufferGeometry, type Group, type MeshPhysicalMaterial } from "three";
import type { HairStyle } from "@/lib/characterVariants";
import { HAIR_R } from "./geometry";
import { makeLockGeometry } from "./lockGeometry";

type LockSpec = Readonly<{ az: number; el: number; len: number; w: number; out: number; twist: number; flat?: number }>;

const BACK_TUFTS: readonly LockSpec[] = [
  { az: 2.5, el: 0.55, len: 0.32, w: 0.14, out: 0.9, twist: 0.3 },
  { az: Math.PI, el: 0.35, len: 0.3, w: 0.13, out: 1.0, twist: 0 },
  { az: -2.6, el: 0.6, len: 0.3, w: 0.12, out: 0.85, twist: -0.4 },
];
const SIDE = (len: number): LockSpec[] => [
  { az: 1.2, el: 0.14, len, w: 0.2, out: 0.08, twist: -0.12 },
  { az: -1.2, el: 0.14, len, w: 0.2, out: 0.08, twist: 0.12 },
  { az: 1.55, el: 0.24, len: len * 0.8, w: 0.2, out: 0.12, twist: -0.1 },
  { az: -1.55, el: 0.24, len: len * 0.8, w: 0.2, out: 0.12, twist: 0.1 },
];
/** Layered locks over the crown so the hair never reads as a smooth helmet. */
const CROWN: readonly LockSpec[] = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, Math.PI].map((az) => ({ az, el: 1.05, len: 0.55, w: 0.24, out: 0.04, twist: az * 0.05, flat: 0.45 }));
const AHOGE = (az: number, len: number): LockSpec => ({ az, el: 1.42, len, w: 0.08, out: -4.25, twist: 0.4 });

const STYLES: Readonly<Record<HairStyle, readonly LockSpec[]>> = {
  "layered-bangs": [
    ...CROWN,
    ...[-0.8, -0.54, -0.27, 0, 0.27, 0.54, 0.8].map((az, i) => ({ az, el: 0.4, len: [0.4, 0.5, 0.38, 0.52, 0.42, 0.48, 0.36][i], w: 0.2, out: 0.16, twist: 0.16 - i * 0.02 })),
    ...SIDE(0.66),
    ...BACK_TUFTS,
    AHOGE(0.2, 0.36),
  ],
  "curtain-part": [
    // no crown lock at the front, so the centre part shows
    ...CROWN.filter((l) => Math.abs(l.az) > 0.5),
    ...[0.2, 0.46, 0.72, 0.98].map((az, i) => ({ az, el: 0.46, len: 0.56 - i * 0.04, w: 0.22, out: 0.14, twist: 0.6 })),
    ...[-0.2, -0.46, -0.72, -0.98].map((az, i) => ({ az, el: 0.46, len: 0.56 - i * 0.04, w: 0.22, out: 0.14, twist: -0.6 })),
    ...SIDE(0.95),
    ...BACK_TUFTS.slice(0, 2),
  ],
  "messy-tufts": [
    ...CROWN.map((l) => ({ ...l, out: 0.95, len: 0.46, w: 0.2 })),
    ...[-0.7, -0.42, -0.14, 0.14, 0.42, 0.7].map((az, i) => ({ az, el: 0.42, len: [0.34, 0.42, 0.3, 0.44, 0.32, 0.38][i], w: 0.19, out: 0.24, twist: [0.3, -0.2, 0.25, -0.3, 0.2, -0.25][i] })),
    ...SIDE(0.55),
    ...BACK_TUFTS.map((l) => ({ ...l, out: l.out + 0.4 })),
    AHOGE(-0.1, 0.5),
  ],
};

function Lock({ spec, material, geometry }: Readonly<{ spec: LockSpec; material: MeshPhysicalMaterial; geometry: BufferGeometry }>) {
  const y = HAIR_R * Math.sin(spec.el) * 0.98;
  const z = HAIR_R * Math.cos(spec.el) * 0.98;
  return (
    <group rotation={[0, spec.az, 0]}>
      <group position={[0, y, z]} rotation={[-(spec.el * 0.9 + spec.out), 0, spec.twist]}>
        <mesh scale={[spec.w * 1.25, spec.len, spec.w * (spec.flat ?? 0.6)]} geometry={geometry} material={material} />
      </group>
    </group>
  );
}

/** Black glossy layered hair: a cap, back volume, and individual pointed locks. Ref is the sway group. */
export const Hair = forwardRef<Group, Readonly<{ style: HairStyle; material: MeshPhysicalMaterial }>>(function Hair({ style, material }, ref) {
  const lock = useMemo(() => makeLockGeometry(0.35), []);
  return (
    <group>
      <mesh rotation={[-0.3, 0, 0]} scale={[1.03, 0.94, 1.04]} material={material}>
        <sphereGeometry args={[HAIR_R, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      </mesh>
      <mesh position={[0, 0.02, -0.26]} scale={[0.97, 0.95, 0.85]} material={material}>
        <sphereGeometry args={[0.7, 48, 32]} />
      </mesh>
      <group ref={ref}>
        {STYLES[style].map((spec, i) => (
          <Lock key={`${style}-${i}`} spec={spec} material={material} geometry={lock} />
        ))}
      </group>
    </group>
  );
});
