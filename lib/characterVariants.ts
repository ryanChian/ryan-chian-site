export type HairStyle = "layered-bangs" | "curtain-part" | "messy-tufts";
export type Expression = "smile" | "happy" | "calm";

export type CharacterVariant = Readonly<{ id: string; label: string; hair: HairStyle; expression: Expression }>;

export const CHARACTER_VARIANTS: readonly CharacterVariant[] = Object.freeze([
  { id: "a", label: "Layered bangs, soft smile", hair: "layered-bangs", expression: "smile" },
  { id: "b", label: "Curtain part, happy", hair: "curtain-part", expression: "happy" },
  { id: "c", label: "Messy tufts, calm", hair: "messy-tufts", expression: "calm" },
]);

export function getVariant(id: string): CharacterVariant {
  return CHARACTER_VARIANTS.find((v) => v.id === id) ?? CHARACTER_VARIANTS[0];
}
