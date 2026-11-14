"use client";

import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { easing } from "maath";
import { useMemo, useRef } from "react";
import { Color, type Mesh, MeshPhysicalMaterial, Vector3 } from "three";
import type { QualityTier } from "@/lib/quality";
import { pointerOnPlaneZ } from "./scenePointer";
import { useScenePointer } from "./useScenePointer";

type BubbleSpec = Readonly<{ x: number; y: number; z: number; r: number; speed: number; phase: number }>;

const SPECS: readonly BubbleSpec[] = [
  { x: -4.6, y: 3.4, z: 0.4, r: 0.62, speed: 0.5, phase: 0 },
  { x: 3.9, y: 4.1, z: -0.4, r: 0.42, speed: 0.6, phase: 1.3 },
  { x: -2.2, y: 1.1, z: 2.6, r: 0.28, speed: 0.8, phase: 2.1 },
  { x: 4.6, y: 1.5, z: 1.8, r: 0.5, speed: 0.45, phase: 3.4 },
  { x: -5.8, y: 0.9, z: 3.2, r: 0.95, speed: 0.35, phase: 4.2 },
  { x: 1.6, y: 4.8, z: -2.5, r: 0.22, speed: 0.9, phase: 5.1 },
  { x: 6.4, y: 3.2, z: -1.5, r: 0.3, speed: 0.7, phase: 0.7 },
];
const REPEL_RADIUS = 1.8;
const REPEL_PUSH = 1.1;

function useBubbleMaterial(quality: QualityTier): MeshPhysicalMaterial {
  return useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color("#ffffff"),
        roughness: 0.03,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        iridescence: 1,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [120, 900],
        envMapIntensity: 2.4,
        ...(quality.useTransmission
          ? { transmission: 1, thickness: 0.35, ior: 1.22, attenuationColor: new Color("#e9dcff"), attenuationDistance: 2 }
          : { transparent: true, opacity: 0.32 }),
      }),
    [quality.useTransmission],
  );
}

function Bubble({ spec, material, progress, isMotionOn }: Readonly<{ spec: BubbleSpec; material: MeshPhysicalMaterial; progress: MotionValue<number>; isMotionOn: boolean }>) {
  const ref = useRef<Mesh>(null);
  const camera = useThree((s) => s.camera);
  const pointer = useScenePointer();
  const scratch = useRef({ hit: new Vector3(), target: new Vector3() });

  useFrame(({ clock }, delta) => {
    const m = ref.current;
    if (!m || !isMotionOn) return;
    const { hit, target } = scratch.current;
    const t = clock.elapsedTime * spec.speed + spec.phase;
    target.set(spec.x + Math.sin(t * 0.7) * 0.35, spec.y + Math.sin(t) * 0.3 + progress.get() * 3 * (1 + spec.z * 0.2), spec.z + Math.cos(t * 0.5) * 0.2);
    if (pointer.isActive && pointerOnPlaneZ(camera, pointer.ndc.current, spec.z, hit)) {
      const dx = target.x - hit.x;
      const dy = target.y - hit.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < REPEL_RADIUS + spec.r) {
        const f = (1 - d / (REPEL_RADIUS + spec.r)) * REPEL_PUSH;
        target.x += (dx / d) * f;
        target.y += (dy / d) * f;
      }
    }
    easing.damp3(m.position, target, 0.35, delta);
    m.rotation.y += delta * 0.2;
  });

  return (
    <mesh ref={ref} position={[spec.x, spec.y, spec.z]} material={material}>
      <sphereGeometry args={[spec.r, 48, 48]} />
    </mesh>
  );
}

/** Iridescent glass bubbles that refract the scene, drift, and slide away from the cursor. */
export function Bubbles({ quality, progress, isMotionOn }: Readonly<{ quality: QualityTier; progress: MotionValue<number>; isMotionOn: boolean }>) {
  const material = useBubbleMaterial(quality);
  return (
    <group>
      {SPECS.slice(0, quality.bubbleCount).map((spec) => (
        <Bubble key={spec.phase} spec={spec} material={material} progress={progress} isMotionOn={isMotionOn} />
      ))}
    </group>
  );
}
