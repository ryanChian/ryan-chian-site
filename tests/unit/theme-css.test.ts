import { describe, expect, test } from "vitest";
import { THEME_VARS, sceneThemeCss } from "@/lib/theme-css";
import { SCENES } from "@/lib/scenes";
import { skylineBox } from "@/lib/stage";

describe("sceneThemeCss", () => {
  const css = sceneThemeCss();
  test("has one block per time of day keyed on data-time", () => {
    for (const s of SCENES) expect(css).toContain(`html[data-time="${s.id}"]`);
  });
  test("registers every color variable so it can crossfade", () => {
    for (const v of THEME_VARS.filter((t) => t.syntax === "<color>")) {
      expect(css).toContain(`@property ${v.name}{syntax:"<color>";inherits:true;initial-value:`);
    }
  });
  test("carries each scene's colors and skyline position", () => {
    for (const s of SCENES) {
      const block = css.slice(css.indexOf(`html[data-time="${s.id}"]`));
      expect(block).toContain(`--zenith:${s.zenith}`);
      expect(block).toContain(`--sparkle-3:${s.sparkle[3]}`);
      expect(block).toContain(`--strip-top:${skylineBox(s).top.toFixed(5)}`);
    }
  });
  test("builds a foreground filter with the same functions every time", () => {
    for (const s of SCENES) {
      const block = css.slice(css.indexOf(`html[data-time="${s.id}"]`));
      expect(block).toMatch(/--grade:brightness\([\d.]+\) saturate\([\d.]+\) hue-rotate\(-?[\d.]+deg\) sepia\([\d.]+\)/);
    }
  });
  test("emits no characters that could break out of a style tag", () => {
    expect(css.includes("</")).toBe(false);
  });
});
