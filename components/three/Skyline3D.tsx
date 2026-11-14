"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Color, InstancedMesh, Object3D, Vector3 } from "three";

const SILHOUETTE = "#1a0f3d";
const TOWER_X = [6.5, -12];
const TOWER_Z = -16;
const TOWER_H = 9;
const LIGHT_COUNT = 70;

function Tower({ x }: Readonly<{ x: number }>) {
  const legs = [-0.55, 0.55];
  const struts = [TOWER_H * 0.95, TOWER_H * 0.72, TOWER_H * 0.5, TOWER_H * 0.28];
  return (
    <group position={[x, 0, TOWER_Z]}>
      {legs.map((dx) => (
        <mesh key={dx} position={[dx, TOWER_H / 2, 0]}>
          <boxGeometry args={[0.32, TOWER_H, 0.4]} />
          <meshStandardMaterial color={SILHOUETTE} roughness={0.9} />
        </mesh>
      ))}
      {struts.map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[1.42, 0.22, 0.36]} />
          <meshStandardMaterial color={SILHOUETTE} roughness={0.9} />
        </mesh>
      ))}
      {legs.map((dx) => (
        <mesh key={`lamp-${dx}`} position={[dx, TOWER_H + 0.18, 0]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color={new Color("#ff4a2a").multiplyScalar(6)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Cable() {
  const curve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-30, TOWER_H + 2, TOWER_Z),
        new Vector3(TOWER_X[1], TOWER_H, TOWER_Z),
        new Vector3((TOWER_X[0] + TOWER_X[1]) / 2, 1.2, TOWER_Z),
        new Vector3(TOWER_X[0], TOWER_H, TOWER_Z),
        new Vector3(24, 1.4, TOWER_Z),
      ]),
    [],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, 120, 0.05, 6, false]} />
      <meshStandardMaterial color="#3a1f6a" emissive="#ff6a3a" emissiveIntensity={0.25} />
    </mesh>
  );
}

/** A row of warm city lights along the far waterline; they twinkle and bloom. */
function CityLights() {
  const ref = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: LIGHT_COUNT }, (_, i) => ({ x: -34 + i * 1.0 + Math.sin(i * 12.9) * 0.3, z: -13 - (i % 3) * 1.4, phase: i * 1.7 })), []);
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    seeds.forEach((s, i) => {
      const flicker = 0.75 + Math.sin(clock.elapsedTime * 1.6 + s.phase) * 0.25;
      dummy.position.set(s.x, 0.12, s.z);
      dummy.scale.setScalar(flicker);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, LIGHT_COUNT]}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshBasicMaterial color={new Color("#ffb36b").multiplyScalar(4)} toneMapped={false} />
    </instancedMesh>
  );
}

function Hills() {
  return (
    <group>
      <mesh position={[-16, -2.2, -22]} scale={[14, 4.2, 4]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial color="#1d1048" roughness={1} />
      </mesh>
      <mesh position={[18, -2.6, -24]} scale={[16, 4, 4]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial color="#1a0e42" roughness={1} />
      </mesh>
    </group>
  );
}

/** Bridge towers, cables, hills and city lights, all far back in the purple fog. */
export function Skyline3D() {
  return (
    <group>
      <Hills />
      {TOWER_X.map((x) => (
        <Tower key={x} x={x} />
      ))}
      <Cable />
      <CityLights />
    </group>
  );
}
