export type QualityTier = Readonly<{
  tier: "high" | "low";
  maxDpr: number;
  bubbleCount: number;
  useTransmission: boolean;
  useReflector: boolean;
  shadowResolution: number;
  bloomIntensity: number;
}>;

/** Scene detail by device class. Phones get a lighter scene; desktops get refraction and reflections. */
export function getQualityTier({ isMobile }: Readonly<{ isMobile: boolean }>): QualityTier {
  if (isMobile) {
    return { tier: "low", maxDpr: 1.5, bubbleCount: 4, useTransmission: false, useReflector: false, shadowResolution: 256, bloomIntensity: 0.9 };
  }
  return { tier: "high", maxDpr: 2, bubbleCount: 7, useTransmission: true, useReflector: true, shadowResolution: 1024, bloomIntensity: 1.2 };
}
