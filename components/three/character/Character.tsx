"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { CharacterVariant } from "@/lib/characterVariants";
import { ProceduralCharacter } from "./ProceduralCharacter";

export type CharacterProps = Readonly<{
  variant: CharacterVariant;
  isMotionOn: boolean;
  /** Optional path to a .glb (e.g. "/models/ryan.glb"). When set, it replaces the procedural figure. */
  modelUrl?: string;
  shouldFollowPointer?: boolean;
}>;

/** Loads a .glb character. Expects feet at y = 0 and about 2.6 units tall, facing +z. */
function GlbCharacter({ url, isMotionOn }: Readonly<{ url: string; isMotionOn: boolean }>) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => scene.clone(true), [scene]);
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && isMotionOn) ref.current.position.y = Math.sin(clock.elapsedTime * 2.2) * 0.02;
  });
  return (
    <group ref={ref}>
      <primitive object={clone} />
    </group>
  );
}

/** The single swap point for the mascot: procedural today, a .glb model later. */
export function Character({ variant, isMotionOn, modelUrl, shouldFollowPointer }: CharacterProps) {
  if (modelUrl) return <GlbCharacter url={modelUrl} isMotionOn={isMotionOn} />;
  return <ProceduralCharacter variant={variant} isMotionOn={isMotionOn} shouldFollowPointer={shouldFollowPointer} />;
}
