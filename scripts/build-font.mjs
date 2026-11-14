// Converts Fredoka Bold (SIL OFL) into a three.js typeface JSON for the 3D name.
// Same conversion as three's TTFLoader, run at build time with a pinned local opentype.js.
// Usage: node scripts/build-font.mjs
import { readFile, writeFile } from "node:fs/promises";
import opentype from "opentype.js";

const SRC = "node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff";
const OUT = "public/fonts/fredoka-bold.typeface.json";
const KEEP = new Set("abcdefghijklmnopqrstuvwxyz ");

function toToken(glyph, scale) {
  const r = Math.round;
  const parts = glyph.path.commands.map((c) => {
    const type = c.type.toLowerCase() === "c" ? "b" : c.type.toLowerCase();
    const coords = [];
    if (c.x !== undefined) coords.push(r(c.x * scale), r(c.y * scale));
    if (c.x1 !== undefined) coords.push(r(c.x1 * scale), r(c.y1 * scale));
    if (c.x2 !== undefined) coords.push(r(c.x2 * scale), r(c.y2 * scale));
    return [type, ...coords].join(" ");
  });
  return { ha: r(glyph.advanceWidth * scale), x_min: r((glyph.xMin ?? 0) * scale), x_max: r((glyph.xMax ?? 0) * scale), o: `${parts.join(" ")} ` };
}

const buf = await readFile(SRC);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const scale = 100000 / ((font.unitsPerEm || 2048) * 72);
const glyphs = {};
for (const ch of KEEP) {
  const glyph = font.charToGlyph(ch);
  if (!glyph) throw new Error(`Missing glyph "${ch}"`);
  glyph.getMetrics();
  glyphs[ch] = toToken(glyph, scale);
}
const out = {
  glyphs,
  familyName: "Fredoka Bold",
  ascender: Math.round(font.ascender * scale),
  descender: Math.round(font.descender * scale),
  underlinePosition: font.tables.post.underlinePosition,
  underlineThickness: font.tables.post.underlineThickness,
  boundingBox: { xMin: font.tables.head.xMin, xMax: font.tables.head.xMax, yMin: font.tables.head.yMin, yMax: font.tables.head.yMax },
  resolution: 1000,
};
await writeFile(OUT, JSON.stringify(out));
console.log(`wrote ${OUT}: ${Object.keys(glyphs).length} glyphs`);
