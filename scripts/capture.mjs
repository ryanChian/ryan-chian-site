// Captures hero screenshots for visual review. Usage: node scripts/capture.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const out = ".impeccable/review";
const SETTLE_MS = Number(process.env.SETTLE_MS ?? 7000);

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const shots = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
];
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 1, isMobile: s.isMobile, hasTouch: s.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base, { waitUntil: "networkidle" });
  if (!s.isMobile) await page.mouse.move(s.width * 0.72, s.height * 0.3);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: `${out}/${s.name}.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(s.name, "overflowX:", overflow, "errors:", errors.length ? errors : "none");
  await ctx.close();
}
// reduced motion
const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const rp = await rctx.newPage();
await rp.goto(base, { waitUntil: "networkidle" });
await rp.waitForTimeout(800);
await rp.screenshot({ path: `${out}/desktop-reduced.png` });
await rctx.close();
await browser.close();
