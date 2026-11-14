"use client";

import { RoundedBox } from "@react-three/drei";
import { forwardRef, useMemo } from "react";
import { type Group, LatheGeometry, Vector2 } from "three";
import type { CharacterMaterials } from "./materials";

const HOODIE_PROFILE = [
  [0.001, 0],
  [0.48, 0],
  [0.53, 0.07],
  [0.52, 0.3],
  [0.45, 0.6],
  [0.32, 0.82],
  [0.14, 0.9],
  [0.001, 0.9],
] as const;

/** Oversized navy hoodie with hood, drawstrings and pocket; stubby legs; sleeves swallow the hands. */
export const Body = forwardRef<Group, Readonly<{ m: CharacterMaterials }>>(function Body({ m }, torsoRef) {
  const hoodie = useMemo(() => new LatheGeometry(HOODIE_PROFILE.map(([x, y]) => new Vector2(x, y)), 48), []);
  return (
    <group>
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <mesh position={[s * 0.16, 0.08, 0.06]} scale={[0.15, 0.09, 0.22]} material={m.shoe}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
          <mesh position={[s * 0.15, 0.24, 0]} material={m.pants}>
            <capsuleGeometry args={[0.1, 0.12, 6, 12]} />
          </mesh>
        </group>
      ))}
      <group ref={torsoRef} position={[0, 0.3, 0]}>
        <mesh geometry={hoodie} material={m.hoodie} />
        <mesh position={[0, 0.86, -0.04]} rotation={[Math.PI / 2 - 0.35, 0, 0]} material={m.hoodie}>
          <torusGeometry args={[0.27, 0.11, 16, 40]} />
        </mesh>
        <mesh position={[0, 0.9, -0.3]} scale={[0.32, 0.26, 0.22]} material={m.hoodieDeep}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
        <RoundedBox args={[0.5, 0.2, 0.08]} radius={0.04} smoothness={4} position={[0, 0.24, 0.47]} rotation={[-0.12, 0, 0]} material={m.hoodieDeep} />
        {([1, -1] as const).map((s) => (
          <group key={s}>
            <mesh position={[s * 0.08, 0.66, 0.36]} rotation={[-0.35, 0, 0]} material={m.string}>
              <cylinderGeometry args={[0.016, 0.016, 0.26, 8]} />
            </mesh>
            <mesh position={[s * 0.08, 0.53, 0.41]} material={m.string}>
              <sphereGeometry args={[0.03, 12, 10]} />
            </mesh>
            <group position={[s * 0.44, 0.62, 0.04]} rotation={[0.15, 0, s * 0.5]}>
              <mesh position={[0, -0.18, 0]} material={m.hoodie}>
                <capsuleGeometry args={[0.15, 0.36, 8, 16]} />
              </mesh>
              <mesh position={[0, -0.44, 0.03]} material={m.skin}>
                <sphereGeometry args={[0.085, 16, 12]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
});
