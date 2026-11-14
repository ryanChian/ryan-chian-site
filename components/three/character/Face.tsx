"use client";

import { forwardRef } from "react";
import type { Group } from "three";
import type { Expression } from "@/lib/characterVariants";
import type { CharacterMaterials } from "./materials";
import { onHead } from "./geometry";

const EYE_X = 0.25;
const EYE_EL = -0.24;

function Eye({ side, m, squint }: Readonly<{ side: 1 | -1; m: CharacterMaterials; squint: number }>) {
  const az = side * Math.asin(EYE_X / 0.68);
  const [x, y, z] = onHead(az, EYE_EL, 0.665);
  return (
    <group position={[x, y, z]} rotation={[-EYE_EL * 0.6, az, 0]}>
      <mesh scale={[0.12, 0.155 * squint, 0.05]} material={m.eye}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      <mesh position={[-0.035 * side - 0.01, 0.05 * squint, 0.045]} material={m.highlight}>
        <sphereGeometry args={[0.038, 16, 12]} />
      </mesh>
      <mesh position={[0.04 * side, -0.055 * squint, 0.045]} material={m.highlight}>
        <sphereGeometry args={[0.018, 12, 10]} />
      </mesh>
    </group>
  );
}

function Mouth({ expression, m }: Readonly<{ expression: Expression; m: CharacterMaterials }>) {
  const [x, y, z] = onHead(0, -0.46, 0.69);
  if (expression === "happy") {
    return (
      <group position={[x, y, z]} rotation={[0.35, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI]} scale={[1, 1, 0.4]} material={m.mouth}>
          <circleGeometry args={[0.07, 24, 0, Math.PI]} />
        </mesh>
        <mesh position={[0, -0.035, 0.002]} scale={[1, 0.55, 1]} material={m.tongue}>
          <circleGeometry args={[0.035, 20]} />
        </mesh>
      </group>
    );
  }
  if (expression === "calm") {
    return (
      <mesh position={[x, y + 0.01, z]} rotation={[0.35, 0, Math.PI / 2]} material={m.mouth}>
        <capsuleGeometry args={[0.011, 0.04, 4, 8]} />
      </mesh>
    );
  }
  return (
    <mesh position={[x, y + 0.02, z]} rotation={[0.35, 0, Math.PI]} material={m.mouth}>
      <torusGeometry args={[0.045, 0.012, 8, 24, Math.PI]} />
    </mesh>
  );
}

/** Big low-set glossy eyes, tiny mouth, soft blush. The ref'd group is scaled on Y to blink. */
export const Face = forwardRef<Group, Readonly<{ expression: Expression; m: CharacterMaterials }>>(function Face({ expression, m }, eyesRef) {
  const squint = expression === "happy" ? 0.85 : expression === "calm" ? 0.92 : 1;
  const blush = (side: 1 | -1) => onHead(side * 0.6, -0.38, 0.668);
  return (
    <group>
      <group ref={eyesRef} position={[0, onHead(0, EYE_EL)[1], 0]}>
        <group position={[0, -onHead(0, EYE_EL)[1], 0]}>
          <Eye side={1} m={m} squint={squint} />
          <Eye side={-1} m={m} squint={squint} />
        </group>
      </group>
      <Mouth expression={expression} m={m} />
      {([1, -1] as const).map((side) => (
        <mesh key={side} position={blush(side)} rotation={[0, side * 0.62, 0]} scale={[0.11, 0.06, 0.02]} material={m.blush}>
          <sphereGeometry args={[1, 20, 12]} />
        </mesh>
      ))}
    </group>
  );
});
