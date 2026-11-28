// Captures the social share image (app/opengraph-image.png, 1200 x 630) from the running site: the night
// scene with the name and subtitle, with the nav, hint, labels and cursor hidden.
// Usage: start the site (npx next start -p 3100), then node scripts/capture-og.mjs [baseUrl]
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
await page.addInitScript(() => sessionStorage.setItem("rc-hinted", "1"));
await page.goto(`${BASE}/`);
await page.addStyleTag({ content: ".site-header, header, .room-hint, .hotspot-label, .cursor-layer, nextjs-portal { display: none !important; }" });
// let the name flip in and the subtitle finish typing
await page.waitForTimeout(6000);
await page.screenshot({ path: "app/opengraph-image.png" });
await browser.close();
console.log("wrote app/opengraph-image.png");
