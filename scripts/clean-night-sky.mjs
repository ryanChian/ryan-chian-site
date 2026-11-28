// Paints out the leftover half-disc above the hills right of the bridge in the night skyline (a second
// "moon" left in the painting). Each pixel inside the box is un-mixed from the disc color back to that
// row's sky color, so soft edges blend and the darker hill outline is left as it was.
// Usage: node scripts/clean-night-sky.mjs   (reads public/scene/night.webp, writes public/scene/night-clean.webp)
import sharp from "sharp";

const SRC = "public/scene/night.webp";
const OUT = "public/scene/night-clean.webp";
const BOX = Object.freeze({ x0: 606, x1: 738, y0: 250, y1: 296 });
/** Rows at the top of the box that fade from the original into the repaint, so no seam shows. */
const FEATHER = 6;
const DISC = Object.freeze([89, 87, 188]);
/** Sky samples either side of the disc, averaged per row. */
const SKY_LEFT = Object.freeze([592, 604]);
const SKY_RIGHT = Object.freeze([742, 754]);

const { data, info } = await sharp(SRC).raw().toBuffer({ resolveWithObject: true });
const { width: W, channels: C } = info;
const out = Buffer.from(data);
const at = (x, y) => (y * W + x) * C;

const mean = (y, [x0, x1]) =>
  [0, 1, 2].map((k) => {
    let sum = 0;
    for (let x = x0; x <= x1; x++) sum += data[at(x, y) + k];
    return sum / (x1 - x0 + 1);
  });
const skyRow = (y) => mean(y, SKY_LEFT);

/** The sky at (x, y): blended across the box from the left sample to the right one, unless the right is already hill. */
function skyAt(x, y) {
  const left = mean(y, SKY_LEFT);
  const right = mean(y, SKY_RIGHT);
  if (right[2] < left[2] - 12) return left;
  const t = (x - SKY_LEFT[1]) / (SKY_RIGHT[0] - SKY_LEFT[1]);
  return left.map((v, k) => v + (right[k] - v) * t);
}

/** First row from the top of the box where the hill (darker than the sky) starts, per column. */
function ridgeAt(x) {
  for (let y = BOX.y0; y <= BOX.y1; y++) if (data[at(x, y) + 2] < skyRow(y)[2] - 22) return y;
  return BOX.y1 + 1;
}

let changed = 0;
for (let x = BOX.x0; x <= BOX.x1; x++) {
  // clear sky above the ridge: the disc and its faint rim become the plain sky of that row
  const ridge = ridgeAt(x);
  for (let y = BOX.y0; y < ridge - 1; y++) {
    const sky = skyAt(x, y);
    const w = Math.min(1, (y - BOX.y0 + 1) / FEATHER);
    const i = at(x, y);
    for (let k = 0; k < 3; k++) out[i + k] = Math.round(data[i + k] + (sky[k] - data[i + k]) * w);
    changed++;
  }
}
for (let y = BOX.y0; y <= BOX.y1; y++) {
  const sky = skyRow(y);
  for (let x = BOX.x0; x <= BOX.x1; x++) {
    const i = at(x, y);
    if (out[i] !== data[i] || out[i + 1] !== data[i + 1] || out[i + 2] !== data[i + 2]) continue;
    // how much of the disc is in this pixel, read from the blue channel where the two differ most
    const a = Math.max(0, Math.min(1, (data[i + 2] - sky[2]) / (DISC[2] - sky[2])));
    if (a < 0.04) continue;
    for (let k = 0; k < 3; k++) out[i + k] = Math.round(Math.max(0, Math.min(255, data[i + k] - a * (DISC[k] - sky[k]))));
    changed++;
  }
}
await sharp(out, { raw: { width: W, height: info.height, channels: C } }).webp({ quality: 90, effort: 6 }).toFile(OUT);
console.log(`night sky: repainted ${changed} pixels -> ${OUT}`);
