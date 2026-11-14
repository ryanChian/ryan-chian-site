"use client";

import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useRef } from "react";
import type { Group } from "three";
import { nextBlinkDelay } from "@/lib/blink";
import type { CharacterVariant } from "@/lib/characterVariants";
import { useScenePointer } from "../useScenePointer";
import { Body } from "./Body";
import { Face } from "./Face";
import { Hair } from "./Hair";
import { HEAD_R, HEAD_SQUASH, HEAD_Y } from "./geometry";
import { useHopBus } from "./HopBus";
import { useCharacterMaterials } from "./materials";

const HOP_S = 0.65;
const HOP_HEIGHT = 0.7;
const BLINK_S = 0.12;
const MAX_YAW = 0.55;
const MAX_PITCH = 0.3;

type Props = Readonly<{ variant: CharacterVariant; isMotionOn: boolean; shouldFollowPointer?: boolean }>;

/** Procedural chibi vinyl figure of Ryan. Same props as the future .glb-backed character. */
export function ProceduralCharacter({ variant, isMotionOn, shouldFollowPointer = true }: Props) {
  const m = useCharacterMaterials();
  const root = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const hair = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const pointer = useScenePointer();
  const hopAt = useRef(-10);
  const blink = useRef({ next: 2, closingUntil: 0 });
  const prevYaw = useRef(0);
  const bus = useHopBus();

  useEffect(() => bus?.subscribe(() => (hopAt.current = performance.now() / 1000)), [bus]);

  useFrame(({ clock }, delta) => {
    if (!isMotionOn) return;
    const t = clock.elapsedTime;
    const now = performance.now() / 1000;

    // hop: parabola with squash at take-off and landing
    const s = (now - hopAt.current) / HOP_S;
    const isHopping = s >= 0 && s <= 1;
    if (root.current) {
      root.current.position.y = isHopping ? 4 * HOP_HEIGHT * s * (1 - s) : 0;
      const squash = isHopping ? 1 + Math.sin(s * Math.PI * 2) * 0.08 : 1;
      easing.damp3(root.current.scale, [2 - squash, squash, 2 - squash], 0.06, delta);
    }
    // breathing and a gentle bob of the head
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 2.2) * 0.015;
    if (head.current) {
      head.current.position.y = HEAD_Y + Math.sin(t * 2.2 - 0.6) * 0.02;
      const yaw = shouldFollowPointer ? pointer.ndc.current.x * MAX_YAW : Math.sin(t * 0.5) * 0.25;
      const pitch = shouldFollowPointer ? -pointer.ndc.current.y * MAX_PITCH + 0.05 : 0.05;
      easing.dampE(head.current.rotation, [pitch, yaw, -yaw * 0.12], 0.25, delta);
      // hair lags behind head turns and sways a little
      if (hair.current) {
        const yawVel = (head.current.rotation.y - prevYaw.current) / Math.max(delta, 1e-3);
        prevYaw.current = head.current.rotation.y;
        easing.dampE(hair.current.rotation, [Math.sin(t * 1.3) * 0.02, -yawVel * 0.04, Math.sin(t * 1.1) * 0.03 - yawVel * 0.03], 0.3, delta);
      }
    }
    // blink
    const b = blink.current;
    if (t > b.next) {
      b.closingUntil = t + BLINK_S;
      b.next = t + nextBlinkDelay(Math.random()) / 1000;
    }
    if (eyes.current) eyes.current.scale.y = t < b.closingUntil ? 0.1 : 1;
  });

  return (
    <group ref={root}>
      <Body ref={torso} m={m} />
      <group ref={head} position={[0, HEAD_Y, 0]}>
        <mesh scale={[1, HEAD_SQUASH, HEAD_SQUASH]} material={m.skin}>
          <sphereGeometry args={[HEAD_R, 64, 48]} />
        </mesh>
        {([1, -1] as const).map((s) => (
          <mesh key={s} position={[s * 0.66, -0.08, 0]} scale={[0.6, 1, 0.8]} material={m.skin}>
            <sphereGeometry args={[0.13, 16, 12]} />
          </mesh>
        ))}
        <Face ref={eyes} expression={variant.expression} m={m} />
        <Hair ref={hair} style={variant.hair} material={m.hair} />
      </group>
    </group>
  );
}
