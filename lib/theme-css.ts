import { SCENES, type Scene } from "./scenes";
import { skylineBox } from "./stage";

type ThemeVar = Readonly<{ name: string; syntax: "<color>" | "<number>" | "*"; value: (s: Scene) => string }>;

/** Everything in the page that changes with the time of day, as CSS custom properties on <html>. */
export const THEME_VARS: readonly ThemeVar[] = Object.freeze([
  { name: "--zenith", syntax: "<color>", value: (s) => s.zenith },
  { name: "--image-top", syntax: "<color>", value: (s) => s.imageTop },
  { name: "--water", syntax: "<color>", value: (s) => s.water },
  { name: "--water-deep", syntax: "<color>", value: (s) => s.waterDeep },
  { name: "--line", syntax: "<color>", value: (s) => s.line },
  { name: "--sky-mid", syntax: "<color>", value: (s) => s.skyMid },
  { name: "--cloud-top", syntax: "<color>", value: (s) => s.cloudTop },
  { name: "--cloud-bottom", syntax: "<color>", value: (s) => s.cloudBottom },
  { name: "--tint", syntax: "<color>", value: (s) => s.tint },
  ...[0, 1, 2, 3].map((i): ThemeVar => ({ name: `--sparkle-${i}`, syntax: "<color>", value: (s) => s.sparkle[i] })),
  { name: "--tint-strength", syntax: "<number>", value: (s) => String(s.tintStrength) },
  { name: "--strip-top", syntax: "<number>", value: (s) => skylineBox(s).top.toFixed(5) },
  {
    name: "--grade",
    syntax: "*",
    value: ({ grade: g }) => `brightness(${g.brightness}) saturate(${g.saturate}) hue-rotate(${g.hue}deg) sepia(${g.sepia})`,
  },
]);

/** CSS for a <style> tag in <head>: typed properties (so colors interpolate) and one block per time of day. */
export function sceneThemeCss(): string {
  // before data-time is set (or with scripts off), the default night scene
  const first = SCENES.find((s) => s.id === "night") ?? SCENES[0];
  const registered = THEME_VARS.filter((v) => v.syntax !== "*")
    .map((v) => `@property ${v.name}{syntax:"${v.syntax}";inherits:true;initial-value:${v.value(first)}}`)
    .join("");
  const blocks = SCENES.map((s) => `html[data-time="${s.id}"]{${THEME_VARS.map((v) => `${v.name}:${v.value(s)}`).join(";")}}`).join("");
  return registered + blocks;
}
