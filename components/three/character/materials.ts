"use client";

import { useMemo } from "react";
import { Color, MeshBasicMaterial, MeshPhysicalMaterial } from "three";

export type CharacterMaterials = Readonly<{
  skin: MeshPhysicalMaterial;
  hair: MeshPhysicalMaterial;
  hoodie: MeshPhysicalMaterial;
  hoodieDeep: MeshPhysicalMaterial;
  pants: MeshPhysicalMaterial;
  shoe: MeshPhysicalMaterial;
  eye: MeshPhysicalMaterial;
  mouth: MeshPhysicalMaterial;
  tongue: MeshPhysicalMaterial;
  string: MeshPhysicalMaterial;
  highlight: MeshBasicMaterial;
  blush: MeshBasicMaterial;
}>;

/** Vinyl-toy materials: clearcoat on everything, sheen for the soft rim, purple sheen on the hair. */
export function useCharacterMaterials(): CharacterMaterials {
  return useMemo(() => {
    const vinyl = (color: string, extra: ConstructorParameters<typeof MeshPhysicalMaterial>[0] = {}) =>
      new MeshPhysicalMaterial({ color: new Color(color), roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 1.1, ...extra });
    return {
      skin: vinyl("#ffd8c2", { roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.5, sheenColor: new Color("#ffb3a3"), sheenRoughness: 0.5 }),
      hair: vinyl("#1a1524", { roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.22, envMapIntensity: 0.8, sheen: 1, sheenColor: new Color("#8f5cff"), sheenRoughness: 0.3 }),
      hoodie: vinyl("#1f2658", { roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35, sheen: 0.8, sheenColor: new Color("#6476e0"), sheenRoughness: 0.5 }),
      hoodieDeep: vinyl("#161c44", { roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
      pants: vinyl("#262438", { roughness: 0.5 }),
      shoe: vinyl("#efeaff", { roughness: 0.3, clearcoat: 1 }),
      eye: vinyl("#08060d", { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 }),
      mouth: vinyl("#6e2438", { roughness: 0.3 }),
      tongue: vinyl("#ff7d93", { roughness: 0.35 }),
      string: vinyl("#f4efff", { roughness: 0.3 }),
      highlight: new MeshBasicMaterial({ color: new Color("#ffffff").multiplyScalar(1.6), toneMapped: false }),
      blush: new MeshBasicMaterial({ color: new Color("#ff8aa6"), transparent: true, opacity: 0.5, depthWrite: false }),
    };
  }, []);
}
