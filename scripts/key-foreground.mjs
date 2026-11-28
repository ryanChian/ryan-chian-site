// foreground2.png arrived with its transparent area painted in as a grey checkerboard instead of real alpha.
// keyForeground() keys the checkerboard out: connected regions of light neutral grey become transparent, and
// the anti-aliased pixels along the art's outlines get partial alpha. scripts/build-scene.mjs calls it.
import sharp from "sharp";

/** Checkerboard squares are pure greys between about 198 and 255. */
const MIN_LIGHT = 190;
const MAX_CHROMA = 6;
/** Smaller grey patches are part of the art (the logo on the headphones, the cup rim); the railing gaps behind the desk are 260 px and up. */
const MIN_REGION = 200;
/** Outline colour the edge pixels are a blend of, and the grey they blend toward. */
const OUTLINE = Object.freeze([30, 26, 58]);
const CHECKER_LUMA = 232;
const EDGE_RADIUS = 2;

/** Returns { data, width, height } of RGBA pixels with the checkerboard removed. */
export async function keyForeground(src) {
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const n = w * h;
const rgb = (p) => [data[p * 3], data[p * 3 + 1], data[p * 3 + 2]];
const isChecker = (p) => {
  const [r, g, b] = rgb(p);
  return Math.min(r, g, b) >= MIN_LIGHT && Math.max(r, g, b) - Math.min(r, g, b) <= MAX_CHROMA;
};

// connected components of checker pixels (4-neighbour flood fill)
const label = new Int32Array(n).fill(-1);
const keep = new Uint8Array(n); // 1 = transparent
const stack = new Int32Array(n);
for (let start = 0; start < n; start++) {
  if (label[start] !== -1 || !isChecker(start)) continue;
  let top = 0;
  const members = [];
  stack[top++] = start;
  label[start] = start;
  while (top > 0) {
    const p = stack[--top];
    members.push(p);
    const x = p % w;
    for (const q of [p - 1, p + 1, p - w, p + w]) {
      if (q < 0 || q >= n || (q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue;
      if (label[q] === -1 && isChecker(q)) {
        label[q] = start;
        stack[top++] = q;
      }
    }
  }
  if (members.length >= MIN_REGION) for (const p of members) keep[p] = 1;
}

// distance (in px, up to EDGE_RADIUS) from the keyed region, for the edge feather
const near = new Uint8Array(n);
for (let p = 0; p < n; p++) {
  if (keep[p]) continue;
  const x = p % w;
  const y = Math.floor(p / w);
  for (let dy = -EDGE_RADIUS; dy <= EDGE_RADIUS && !near[p]; dy++)
    for (let dx = -EDGE_RADIUS; dx <= EDGE_RADIUS; dx++) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && keep[yy * w + xx]) {
        near[p] = 1;
        break;
      }
    }
}

const out = Buffer.alloc(n * 4);
let keyed = 0;
for (let p = 0; p < n; p++) {
  const [r, g, b] = rgb(p);
  if (keep[p]) {
    keyed++;
    continue; // fully transparent
  }
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);
  const luma = 0.3 * r + 0.59 * g + 0.11 * b;
  if (near[p] && chroma <= 24 && luma > 120 && luma < CHECKER_LUMA - 8) {
    // a blend of dark outline and checker grey: recover how much outline is in it
    const outlineLuma = 0.3 * OUTLINE[0] + 0.59 * OUTLINE[1] + 0.11 * OUTLINE[2];
    const alpha = Math.max(0, Math.min(1, (CHECKER_LUMA - luma) / (CHECKER_LUMA - outlineLuma)));
    out.set([...OUTLINE, Math.round(alpha * 255)], p * 4);
    continue;
  }
  out.set([r, g, b, 255], p * 4);
}
return { data: out, width: w, height: h, keyedShare: keyed / n };
}
