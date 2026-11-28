// Cleans the cut-out edges of the foreground layers, where removing the painted checkerboard left light
// specks and a faint light fringe. Every object in this art has a dark outline, so a light pixel on an edge
// is leftover, never part of the drawing. Three passes:
//   1. drop tiny clusters floating in the open window (specks between the railing posts, by the books)
//   2. recolor light pixels on an edge to the darkest outline color next to them
//   3. darken semi-transparent edge pixels the same way, so their blend can't glow against any sky
// Originals are kept; cleaned copies are written next to them with a -clean suffix.
// Usage: node scripts/clean-foreground.mjs
import sharp from "sharp";

const FILES = Object.freeze(["foreground", "foreground-full", "plant"]);
/** Detached clusters this small (pixels) are specks, not drawing. */
const MAX_SPECK = 24;
/** An edge pixel this much lighter than the darkest outline beside it is fringe. */
const FRINGE_LIFT = 55;
const MIN_FRINGE_LUMA = 120;
const RADIUS = 2;

const luma = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];

/** Labels every 8-connected piece of the drawing, then clears the pieces no bigger than MAX_SPECK. */
function dropSpecks(d, W, H) {
  const label = new Int32Array(W * H).fill(-1);
  let dropped = 0;
  for (let start = 0; start < W * H; start++) {
    if (label[start] !== -1 || d[start * 4 + 3] === 0) continue;
    const comp = [start];
    label[start] = start;
    // comp doubles as the queue: walk it until the whole piece is found
    for (let k = 0; k < comp.length; k++) {
      const p = comp[k];
      const x = p % W;
      const y = (p - x) / W;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (label[q] === -1 && d[q * 4 + 3] > 0) {
            label[q] = start;
            comp.push(q);
          }
        }
    }
    if (comp.length <= MAX_SPECK) {
      for (const p of comp) d[p * 4 + 3] = 0;
      dropped += comp.length;
    }
  }
  return dropped;
}

function isEdge(d, W, H, x, y) {
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[(ny * W + nx) * 4 + 3] === 0) return true;
  }
  return false;
}

/** Darkest fully opaque pixel within RADIUS, or null. */
function darkestNear(d, W, H, x, y) {
  let best = null;
  let bestL = Infinity;
  for (let dy = -RADIUS; dy <= RADIUS; dy++)
    for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx === 0 && dy === 0) || nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = (ny * W + nx) * 4;
      if (d[j + 3] < 255) continue;
      const l = luma(d, j);
      if (l < bestL) {
        bestL = l;
        best = j;
      }
    }
  return best === null ? null : { j: best, l: bestL };
}

function defringe(src, W, H) {
  const out = Buffer.from(src);
  let recolored = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (src[i + 3] === 0 || !isEdge(src, W, H, x, y)) continue;
      const l = luma(src, i);
      const isSoft = src[i + 3] < 255;
      const dark = darkestNear(src, W, H, x, y);
      if (!dark) continue;
      const isFringe = l > MIN_FRINGE_LUMA && l - dark.l > FRINGE_LIFT;
      if (!isFringe && !(isSoft && l > dark.l + 12)) continue;
      out[i] = src[dark.j];
      out[i + 1] = src[dark.j + 1];
      out[i + 2] = src[dark.j + 2];
      recolored++;
    }
  return { out, recolored };
}

for (const name of FILES) {
  const { data, info } = await sharp(`public/scene/${name}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const d = Buffer.from(data);
  const dropped = dropSpecks(d, info.width, info.height);
  // two passes: the first can expose a second light pixel behind the one it fixed
  const first = defringe(d, info.width, info.height);
  const second = defringe(first.out, info.width, info.height);
  await sharp(second.out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 100, effort: 6 })
    .toFile(`public/scene/${name}-clean.webp`);
  console.log(`${name}: dropped ${dropped} speck pixels, recolored ${first.recolored + second.recolored} edge pixels`);
}
