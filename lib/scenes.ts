export type ScenePalette = Readonly<{
  voidTop: string;
  voidBottom: string;
  glow: string;
  glow2: string;
  fog: string;
  silhouette: string;
  ink: string;
}>;

export type SceneId = "fog-hour";

export type Scene = Readonly<{ id: SceneId; label: string; palette: ScenePalette }>;

export const SCENES: readonly Scene[] = Object.freeze([
  Object.freeze({
    id: "fog-hour",
    label: "Hello",
    palette: Object.freeze({
      voidTop: "#0E0A26",
      voidBottom: "#2A1A5E",
      glow: "#FF7A4F",
      glow2: "#B98CFF",
      fog: "#D9D2FF",
      silhouette: "#1A1240",
      ink: "#FFF6EE",
    }),
  }),
]);

export function getScene(id: SceneId): Scene {
  const scene = SCENES.find((s) => s.id === id);
  if (!scene) throw new Error(`Unknown scene: ${id}`);
  return scene;
}

const CSS_VAR_NAMES: Readonly<Record<keyof ScenePalette, string>> = {
  voidTop: "--void-top",
  voidBottom: "--void-bottom",
  glow: "--glow",
  glow2: "--glow-2",
  fog: "--fog",
  silhouette: "--silhouette",
  ink: "--ink",
};

export function sceneToCssVars(scene: Scene): Record<string, string> {
  return Object.fromEntries(
    (Object.keys(scene.palette) as (keyof ScenePalette)[]).map((key) => [CSS_VAR_NAMES[key], scene.palette[key]]),
  );
}
