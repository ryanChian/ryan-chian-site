"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, type Group, SRGBColorSpace } from "three";

type Bank = Readonly<{ x: number; y: number; z: number; w: number; h: number; opacity: number; speed: number; color: string }>;

const BANKS: readonly Bank[] = [
  { x: -6, y: 2.2, z: -12, w: 30, h: 5, opacity: 0.22, speed: 0.12, color: "#b9a6ff" },
  { x: 8, y: 4.5, z: -14, w: 26, h: 4.5, opacity: 0.22, speed: -0.08, color: "#9c84ff" },
  { x: 0, y: 0.9, z: -9, w: 34, h: 3, opacity: 0.2, speed: 0.06, color: "#d4c6ff" },
  { x: 2, y: 0.4, z: -4, w: 24, h: 1.6, opacity: 0.12, speed: -0.05, color: "#e2d8ff" },
];

function useSoftTexture(): CanvasTexture | null {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.45, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, []);
}

/** Soft drifting fog banks in front of the skyline. */
export function FogBanks() {
  const tex = useSoftTexture();
  const ref = useRef<Group>(null);
  useEffect(() => () => tex?.dispose(), [tex]);
  useFrame(({ clock }) => {
    ref.current?.children.forEach((child, i) => {
      const b = BANKS[i];
      child.position.x = b.x + Math.sin(clock.elapsedTime * b.speed + i) * 3;
    });
  });
  if (!tex) return null;
  return (
    <group ref={ref}>
      {BANKS.map((b) => (
        <mesh key={`${b.x}-${b.z}`} position={[b.x, b.y, b.z]}>
          <planeGeometry args={[b.w, b.h]} />
          <meshBasicMaterial map={tex} color={b.color} transparent opacity={b.opacity} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </group>
  );
}
