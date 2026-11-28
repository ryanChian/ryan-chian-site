// Captures the scene at each time of day and viewport for visual review.
// Usage: node scripts/capture.mjs [baseUrl]   (SETTLE_MS, ONLY=night etc. optional)
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const out = ".impeccable/review";
const SETTLE_MS = Number(process.env.SETTLE_MS ?? 5000);
const TIMES = (process.env.ONLY ?? "sunrise,sunset,night").split(",");
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "wide", width: 1920, height: 1080 },
  { name: "tablet", width: 1024, height: 768 },
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const time of TIMES) {
  for (const v of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1, isMobile: v.isMobile, hasTouch: v.hasTouch });
    await ctx.addInitScript((t) => sessionStorage.setItem("rc-time", t), time);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base, { waitUntil: "networkidle" });
    if (!v.isMobile) await page.mouse.move(v.width * 0.55, v.height * 0.4);
    await page.waitForTimeout(SETTLE_MS);
    await page.screenshot({ path: `${out}/${time}-${v.name}.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(time, v.name, "overflowX:", overflow, "errors:", errors.length ? errors : "none");
    await ctx.close();
  }
}
await browser.close();
