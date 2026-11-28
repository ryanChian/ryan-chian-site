// Draws the site icon: the cursor's four-point star, glowing warm gold on the deep navy of the night sky.
// Writes app/icon.png (512), app/apple-icon.png (180, full-bleed for the iPhone home screen) and
// app/favicon.ico (16, 32 and 48 px PNGs in one file).
// Usage: node scripts/make-icons.mjs
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const NAVY = "#1B2865";
const NAVY_DEEP = "#121a4a";
const GOLD = "#FFE2A6";
/** The cursor's star path (components/cursor/Cursor.tsx), on a 20 x 20 grid. */
const STAR = "M10 0.5 C10.9 7 13 9.1 19.5 10 C13 10.9 10.9 13 10 19.5 C9.1 13 7 10.9 0.5 10 C7 9.1 9.1 7 10 0.5 Z";

/** rounded: a tile for browser tabs; square: full bleed (iOS rounds the corners itself). */
function svg(size, { rounded, glow }) {
  const r = rounded ? size * 0.22 : 0;
  // the star fills ~64% of the tile; small sizes get a slightly larger star so it reads at 16 px
  const scale = (size * (size <= 32 ? 0.76 : 0.64)) / 20;
  const offset = (size - 20 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${NAVY_DEEP}"/></radialGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.55"/><stop offset="0.55" stop-color="${GOLD}" stop-opacity="0.12"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>
  ${glow ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.36}" fill="url(#halo)"/>` : ""}
  <path d="${STAR}" fill="${GOLD}" transform="translate(${offset} ${offset}) scale(${scale})"/>
</svg>`;
}

const png = (size, opts) => sharp(Buffer.from(svg(size, opts))).png().toBuffer();

/** An .ico holding PNG images (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

await writeFile("app/icon.png", await png(512, { rounded: true, glow: true }));
await writeFile("app/apple-icon.png", await png(180, { rounded: false, glow: true }));
const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size, { rounded: true, glow: size >= 32 }) })));
await writeFile("app/favicon.ico", ico(small));
console.log("wrote app/icon.png, app/apple-icon.png, app/favicon.ico");
