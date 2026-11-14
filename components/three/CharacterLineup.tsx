"use client";

import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { CHARACTER_VARIANTS } from "@/lib/characterVariants";
import { getQualityTier } from "@/lib/quality";
import { useMotionPrefs } from "@/components/motion/MotionPrefs";
import { Character } from "./character/Character";
import { Floor } from "./Floor";
import { Lighting } from "./Lighting";
import { Sky } from "./Sky";
import { Effects } from "./Effects";
import { ScenePointerProvider } from "./useScenePointer";

const SPACING = 2.7;

/** The three character variants side by side in the hero's lighting, for picking one. */
export default function CharacterLineup() {
  const { isMotionOn } = useMotionPrefs();
  const quality = getQualityTier({ isMobile: false });
  return (
    <Canvas
      frameloop={isMotionOn ? "always" : "demand"}
      dpr={[1, 2]}
      camera={{ position: [0, 1.6, 9.2], fov: 32 }}
      gl={{ antialias: false, toneMapping: ACESFilmicToneMapping }}
      onCreated={({ camera }) => camera.lookAt(0, 1.35, 0)}
    >
      <ScenePointerProvider>
      <fog attach="fog" args={["#2a1452", 11, 40]} />
      <Lighting />
      <Sky />
      <Floor quality={quality} />
      {CHARACTER_VARIANTS.map((v, i) => (
        <group key={v.id} position={[(i - 1) * SPACING, 0, 0]}>
          <Character variant={v} isMotionOn={isMotionOn} shouldFollowPointer={false} />
        </group>
      ))}
      <Effects quality={quality} />
      </ScenePointerProvider>
    </Canvas>
  );
}
