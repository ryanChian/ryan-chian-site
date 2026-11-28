// Screenshots each panel mid-zoom and fully open. Usage: node scripts/capture-panels.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const out = ".impeccable/review";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const v of [{ name: "desktop", width: 1440, height: 900 }, { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, isMobile: v.isMobile, hasTouch: v.hasTouch });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("rc-hinted", "1");
    sessionStorage.setItem("rc-time", "night");
  });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  for (const [object, section] of [["Laptop", "Projects"], ["Books", "Writing"], ["Matcha", "About"], ["Phone", "Contact"]]) {
    const zone = page.getByRole("button", { name: `${object}: open ${section}` });
    if (v.isMobile && object === "Books") await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: section }).click();
    else await zone.click();
    if (section === "Projects") {
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${out}/panel-zoom-${v.name}.png` });
    }
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}/panel-${section.toLowerCase()}-${v.name}.png` });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1200);
  }
  await ctx.close();
}
await browser.close();
