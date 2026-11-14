"use client";

import { ContactShadows, MeshReflectorMaterial } from "@react-three/drei";
import type { QualityTier } from "@/lib/quality";

/** Dark glossy bay floor. Desktop reflects the scene; phones get a cheaper glossy plane. */
export function Floor({ quality }: Readonly<{ quality: QualityTier }>) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        {quality.useReflector ? (
          <MeshReflectorMaterial
            resolution={1024}
            blur={[320, 90]}
            mixBlur={1.2}
            mixStrength={3.2}
            mirror={0.6}
            roughness={0.55}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#140a30"
            metalness={0.4}
          />
        ) : (
          <meshStandardMaterial color="#140a30" roughness={0.35} metalness={0.5} />
        )}
      </mesh>
      <ContactShadows position={[0, 0.005, 0.6]} scale={9} blur={2.6} opacity={0.75} far={3} resolution={quality.shadowResolution} color="#05010f" />
    </group>
  );
}
