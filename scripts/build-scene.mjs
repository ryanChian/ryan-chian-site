// Turns the illustrations in assets/ into the optimized layers the site loads from public/scene/.
// Usage: node scripts/build-scene.mjs
//
// The foreground is used as delivered, except that the upper half of the left plant is lifted into its
// own layer so it can sway. Behind those leaves is transparent sky, so the cut leaves no hole.
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const OUT = "public/scene";
const QUALITY = 86;

/** Region of foreground.png (px) holding only leaves over transparent sky. Must match lib/scene-geometry.ts. */
const PLANT_LEFT = Object.freeze({ left: 0, top: 340, width: 200, height: 338 });

async function webp(input, output) {
  const info = await sharp(input).webp({ quality: QUALITY, alphaQuality: 100, effort: 6 }).toFile(output);
  return { file: output, width: info.width, height: info.height, kb: Math.round(info.size / 1024) };
}

async function splitForeground() {
  const src = "assets/foreground.png";
  const { width, height } = await sharp(src).metadata();
  const plant = await sharp(src).extract(PLANT_LEFT).png().toBuffer();
  const hole = await sharp({
    create: { width: PLANT_LEFT.width, height: PLANT_LEFT.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } },
  })
    .png()
    .toBuffer();
  // dest-out erases the region from the base, leaving the rest of the painting untouched
  const base = await sharp(src)
    .composite([{ input: hole, left: PLANT_LEFT.left, top: PLANT_LEFT.top, blend: "dest-out" }])
    .png()
    .toBuffer();
  return [
    { ...(await webp(base, `${OUT}/foreground.webp`)), source: { width, height } },
    await webp(plant, `${OUT}/plant-left.webp`),
  ];
}

/** Night lights: warm, bright pixels on the skyline (windows, bridge lamps), skipping the moon and the water. */
const LIGHTS = Object.freeze({
  groups: 4,
  cell: 18,
  minLuma: 118,
  minWarmth: 18,
  maxY: 338,
  moon: Object.freeze({ x: 483, y: 81, r: 42 }),
  /** Unlit windows keep a little of their color so the buildings don't go flat. */
  offKeep: 0.32,
  offTint: Object.freeze([38, 40, 96]),
});

function isLight(data, w, x, y) {
  const i = (y * w + x) * 3;
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const luma = 0.3 * r + 0.59 * g + 0.11 * b;
  const { moon } = LIGHTS;
  return y < LIGHTS.maxY && luma > LIGHTS.minLuma && r - b > LIGHTS.minWarmth && Math.hypot(x - moon.x, y - moon.y) > moon.r;
}

/** Stable pseudo-random group per cell, so neighbouring windows switch on at different moments. */
function groupOf(x, y) {
  const cx = Math.floor(x / LIGHTS.cell);
  const cy = Math.floor(y / LIGHTS.cell);
  const hash = Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663);
  return Math.abs(hash) % LIGHTS.groups;
}

/** Splits night.png into a base with the lights off and one layer per group of lights. */
async function splitNightLights() {
  const { data, info } = await sharp("assets/night.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const lit = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isLight(data, w, x, y)) lit[y * w + x] = 1;
  // grow by one pixel so the soft edge of each window goes with it
  const mask = new Uint8Array(lit);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) if (!lit[y * w + x] && (lit[y * w + x - 1] || lit[y * w + x + 1] || lit[(y - 1) * w + x] || lit[(y + 1) * w + x])) mask[y * w + x] = 1;

  const base = Buffer.from(data);
  const layers = Array.from({ length: LIGHTS.groups }, () => Buffer.alloc(w * h * 4));
  const { offKeep, offTint } = LIGHTS;
  for (let p = 0; p < w * h; p++) {
    if (!mask[p]) continue;
    const i = p * 3;
    const layer = layers[groupOf(p % w, Math.floor(p / w))];
    layer.set([data[i], data[i + 1], data[i + 2], 255], p * 4);
    for (let c = 0; c < 3; c++) base[i + c] = Math.round(data[i + c] * offKeep + offTint[c] * (1 - offKeep));
  }
  const raw3 = { raw: { width: w, height: h, channels: 3 } };
  const raw4 = { raw: { width: w, height: h, channels: 4 } };
  const out = [await webp(await sharp(base, raw3).png().toBuffer(), `${OUT}/night.webp`)];
  for (let g = 0; g < LIGHTS.groups; g++) out.push(await webp(await sharp(layers[g], raw4).png().toBuffer(), `${OUT}/night-lights-${g}.webp`));
  return out;
}

/**
 * The roof overhang is cut by the top edge of foreground.png. When the screen is taller than the painting,
 * this continues it upward: the top row is carried up along the roof beam's slope, and the lamp cord runs
 * straight up through it. Must match ROOF_EXTENSION in lib/stage.ts.
 */
const ROOF = Object.freeze({
  height: 520,
  /** Horizontal px per px of height along the beam, measured from the painting (x 1324 at y 0, 1564 at y 100). */
  slope: 2.4,
  cord: Object.freeze({ from: 1563, to: 1576, sampleRow: 5 }),
});

async function extendRoof() {
  const { data, info } = await sharp("assets/foreground.png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const { height: h, slope, cord } = ROOF;
  const at = (x, y) => data.subarray((y * w + x) * 4, (y * w + x) * 4 + 4);
  // row 0 with the cord painted out: each side takes its nearest neighbour, so the beam edge it hides continues
  const mid = (cord.from + cord.to) / 2;
  const source = Array.from({ length: w }, (_, x) => {
    if (x < cord.from || x > cord.to) return at(x, 0);
    return x < mid ? at(cord.from - 1, 0) : at(cord.to + 1, 0);
  });
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const rise = h - y; // distance above the painting's top edge
    for (let x = 0; x < w; x++) out.set(source[Math.min(w - 1, Math.round(x + rise * slope))], (y * w + x) * 4);
    for (let x = cord.from + 1; x < cord.to; x++) out.set(at(x, cord.sampleRow), (y * w + x) * 4);
  }
  const png = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  return webp(png, `${OUT}/roof.webp`);
}

await mkdir(OUT, { recursive: true });
const results = [
  ...(await splitForeground()),
  await extendRoof(),
  await webp("assets/sunrise.png", `${OUT}/sunrise.webp`),
  await webp("assets/sunset.png", `${OUT}/sunset.webp`),
  ...(await splitNightLights()),
];
await writeFile(`${OUT}/manifest.json`, `${JSON.stringify(results, null, 2)}\n`);
for (const r of results) console.log(`${r.file}  ${r.width}x${r.height}  ${r.kb} KB`);
