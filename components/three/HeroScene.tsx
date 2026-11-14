"use client";

import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { easing } from "maath";
import { Suspense } from "react";
import { getVariant } from "@/lib/characterVariants";
import type { QualityTier } from "@/lib/quality";
import { Bubbles } from "./Bubbles";
import { Character } from "./character/Character";
import { Effects } from "./Effects";
import { Floor } from "./Floor";
import { FogBanks } from "./FogBanks";
import { Lighting } from "./Lighting";
import { Name3D } from "./Name3D";
import { Sky } from "./Sky";
import { Skyline3D } from "./Skyline3D";
import { ScenePointerProvider, useScenePointer } from "./useScenePointer";

export const HERO_VARIANT_ID = "a";
const STACK_ASPECT = 0.85;

type SceneProps = Readonly<{ progress: MotionValue<number>; quality: QualityTier; isMotionOn: boolean }>;

/** Camera framing per aspect, with a little pointer parallax and a pull-back as you scroll. */
function CameraRig({ progress, isStacked, isMotionOn }: Readonly<{ progress: MotionValue<number>; isStacked: boolean; isMotionOn: boolean }>) {
  const pointer = useScenePointer();
  const base = isStacked ? { x: 0, y: 2.8, z: 14, lookY: 2.3 } : { x: 0, y: 1.6, z: 8.6, lookY: 1.5 };
  useFrame(({ camera }, delta) => {
    if (!isMotionOn) {
      camera.position.set(base.x, base.y, base.z);
      camera.lookAt(0, base.lookY, 0);
      return;
    }
    const p = progress.get();
    const px = isMotionOn ? pointer.ndc.current.x * 0.35 : 0;
    const py = isMotionOn ? pointer.ndc.current.y * 0.15 : 0;
    easing.damp3(camera.position, [base.x + px, base.y + py + p * 1.5, base.z + p * 3], 0.4, delta);
    camera.lookAt(0, base.lookY + p * 2.2, 0);
  });
  return null;
}

export function HeroScene({ progress, quality, isMotionOn }: SceneProps) {
  const aspect = useThree((s) => s.size.width / s.size.height);
  const isStacked = aspect < STACK_ASPECT;
  return (
    <ScenePointerProvider>
      <fog attach="fog" args={["#2a1452", 11, 40]} />
      <CameraRig progress={progress} isStacked={isStacked} isMotionOn={isMotionOn} />
      <Lighting />
      <Sky />
      <Skyline3D />
      <FogBanks />
      <Floor quality={quality} />
      <Suspense fallback={null}>
        <Name3D progress={progress} isMotionOn={isMotionOn} isStacked={isStacked} />
      </Suspense>
      <group position={[0, 0, 1.1]} scale={isStacked ? 1.15 : 1}>
        <Character variant={getVariant(HERO_VARIANT_ID)} isMotionOn={isMotionOn} />
      </group>
      <Bubbles quality={quality} progress={progress} isMotionOn={isMotionOn} />
      <Effects quality={quality} />
    </ScenePointerProvider>
  );
}
