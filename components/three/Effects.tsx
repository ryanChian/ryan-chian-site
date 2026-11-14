"use client";

import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import type { QualityTier } from "@/lib/quality";

export function Effects({ quality }: Readonly<{ quality: QualityTier }>) {
  return (
    <EffectComposer multisampling={quality.tier === "high" ? 4 : 0}>
      <Bloom mipmapBlur luminanceThreshold={1.1} luminanceSmoothing={0.15} intensity={quality.bloomIntensity} radius={0.75} />
      <Vignette offset={0.25} darkness={0.75} />
    </EffectComposer>
  );
}
