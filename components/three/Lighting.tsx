"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Night lighting: a warm coral key low on the horizon behind the subject, a purple rim from the left,
 * a soft cool fill from the front. The environment is generated locally from light panels (no HDR download).
 */
export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.25} color="#6a4cc4" />
      <directionalLight position={[3, 6, 6]} intensity={1.1} color="#e8dcff" castShadow={false} />
      <directionalLight position={[0, 2.2, 9]} intensity={1.6} color="#fff0e8" />
      <pointLight position={[0, 1.4, -4.5]} intensity={16} distance={12} color="#ff7a4f" />
      <pointLight position={[-4, 3.5, -1.5]} intensity={22} distance={12} color="#9b6bff" />
      <spotLight position={[0, 10, 7]} angle={0.45} penumbra={1} intensity={14} color="#fff1ea" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ff8a5c" position={[0, 0.6, -8]} scale={[16, 1.6, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#9b6bff" position={[-7, 3, -2]} rotation-y={Math.PI / 2.5} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#ffffff" position={[3, 6, 5]} scale={[4, 2, 1]} />
        <Lightformer form="ring" intensity={0.6} color="#ffd6ea" position={[5, 2, 4]} scale={2} />
      </Environment>
    </>
  );
}
