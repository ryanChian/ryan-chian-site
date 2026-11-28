import { expect, test, type Page } from "@playwright/test";

const html = (page: Page) => page.locator("html");

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

const opacityOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => Number(getComputedStyle(el).opacity));

test.describe("scene", () => {
  test("loads with no errors, no overflow and no Next error overlay", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-time", /sunrise|sunset|night/);
    await expect(page.locator("nextjs-portal")).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("shows the name and subtitle as real text", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Ryan Chian" })).toBeVisible();
    await expect(page.locator(".hero-subtitle .sr-only")).toHaveText("AI for Business @ USC Marshall & Viterbi | Class of 2030");
  });

  test("paints the skyline behind the balcony", async ({ page, isMobile }) => {
    await page.goto("/");
    // on phones the extended roof sits above the screen, so the browser rightly leaves it lazy
    for (const src of isMobile ? ["/scene/foreground-clean.webp"] : ["/scene/foreground-clean.webp", "/scene/roof.webp"]) {
      const img = page.locator(`img[src="${src}"]`);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
    const time = await html(page).getAttribute("data-time");
    await expect.poll(() => opacityOf(page, `.skyline[data-scene="${time}"]`)).toBeGreaterThan(0.99);
    const painting = page.locator(`.skyline[data-scene="${time}"] .skyline-img`);
    await expect.poll(() => painting.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });
});

test.describe("time of day", () => {
  test("opens on night even in the morning, with Night selected in the toggle", async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 5, 1, 8, 15) });
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-time", "night");
    await expect(page.getByRole("button", { name: "Night" })).toHaveAttribute("aria-pressed", "true");
  });

  test("the toggle offers only sunrise, sunset and night, and a choice survives a reload", async ({ page }) => {
    await page.goto("/");
    const group = page.getByRole("group", { name: "Time of day" });
    await expect(group.getByRole("button")).toHaveCount(3);
    await expect(group.getByRole("button", { name: "Auto" })).toHaveCount(0);
    const sunset = group.getByRole("button", { name: "Sunset" });
    await sunset.click();
    await expect(html(page)).toHaveAttribute("data-time", "sunset");
    await expect(sunset).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(html(page)).toHaveAttribute("data-time", "sunset");
    await group.getByRole("button", { name: "Night" }).click();
    await expect(html(page)).toHaveAttribute("data-time", "night");
  });

  test("night stars twinkle, each on its own timing", async ({ page }) => {
    await page.goto("/");
    const stars = page.locator(".star");
    await expect.poll(() => stars.count()).toBeGreaterThan(20);
    const timings = await stars.evaluateAll((els) => els.map((el) => `${getComputedStyle(el).animationDuration}/${getComputedStyle(el).animationDelay}`));
    expect(new Set(timings).size).toBeGreaterThan(20);
    const s = stars.first();
    const a = await s.evaluate((el) => getComputedStyle(el).opacity);
    await expect.poll(() => s.evaluate((el) => getComputedStyle(el).opacity), { timeout: 4000 }).not.toBe(a);
  });

  test("crossfades rather than cutting", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Sunrise" }).click();
    const sunrise = '.skyline[data-scene="sunrise"]';
    await expect.poll(() => opacityOf(page, sunrise)).toBe(1);
    // click and sample inside the page in one go, so a busy test machine can't skip past the middle of the fade
    const seen = await page.evaluate(
      (sel) =>
        new Promise<number[]>((resolve) => {
          const el = document.querySelector(sel);
          const button = document.querySelector<HTMLButtonElement>('button[aria-label="Sunset"]');
          const values: number[] = [];
          const start = performance.now();
          const tick = () => {
            if (el) values.push(Number(getComputedStyle(el).opacity));
            if (performance.now() - start < 2500) requestAnimationFrame(tick);
            else resolve(values);
          };
          if (!button) throw new Error("Sunset toggle not found");
          button.click();
          requestAnimationFrame(tick);
        }),
      sunrise,
    );
    expect(seen.some((o) => o > 0.05 && o < 0.95)).toBe(true);
    await expect.poll(() => opacityOf(page, sunrise), { timeout: 8000 }).toBe(0);
  });
});

test.describe("motion", () => {
  test("has no drifting clouds and nothing drawn over the painted water", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".sky-cloud, .window-cloud, .window-cloud-drift")).toHaveCount(0);
    await expect(page.locator(".water-canvas, .water-box")).toHaveCount(0);
  });


  test("the subtitle reads as interactive: letters lift and brighten under the pointer", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hover on touch");
    await page.goto("/");
    const glyph = page.locator(".hero-subtitle .kinetic-glyph").nth(4);
    await expect(glyph).toBeVisible();
    await page.waitForTimeout(3500);
    const before = await glyph.evaluate((el) => getComputedStyle(el).color);
    const box = await glyph.boundingBox();
    if (!box) throw new Error("glyph not laid out");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    await expect.poll(() => glyph.evaluate((el) => getComputedStyle(el).color)).not.toBe(before);
    await expect.poll(() => glyph.evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(box.y - 3);
  });

  test("can be paused and resumed from the keyboard", async ({ page }) => {
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-motion", "on");
    const toggle = page.getByRole("button", { name: "Pause motion" });
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(html(page)).toHaveAttribute("data-motion", "off");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(html(page)).toHaveAttribute("data-motion", "on");
  });
});

test.describe("custom cursor", () => {
  test("replaces the mouse cursor on desktop and stays off on touch", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-motion", /on|off/);
    if (isMobile) {
      await expect(html(page)).not.toHaveClass(/has-custom-cursor/);
      await expect(page.locator(".cursor-layer")).toHaveCount(0);
      return;
    }
    await expect(html(page)).toHaveClass(/has-custom-cursor/);
    await page.mouse.move(400, 300);
    await page.mouse.move(460, 320, { steps: 5 });
    await expect(page.locator(".cursor-layer")).toHaveAttribute("data-visible", "true");
  });

  test("stays a star over clickable objects, with no ring or circle", async ({ page, isMobile }) => {
    test.skip(isMobile, "no custom cursor on touch");
    await page.addInitScript(() => sessionStorage.setItem("rc-hinted", "1"));
    await page.goto("/");
    const box = await page.getByRole("button", { name: "Laptop: open Projects" }).boundingBox();
    if (!box) throw new Error("laptop not laid out");
    await page.mouse.move(box.x - 60, box.y - 60);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
    const layer = page.locator(".cursor-layer");
    await expect(layer).toHaveAttribute("data-visible", "true");
    await expect(layer.locator(".cursor-ring")).toHaveCount(0);
    await expect.poll(() => layer.locator(".cursor-star").evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  });

  test("hides the system cursor everywhere on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "touch keeps the system cursor");
    await page.goto("/");
    await expect(html(page)).toHaveClass(/has-custom-cursor/);
    for (const sel of ["body", ".nav-btn", ".hotspot", ".time-btn"]) {
      await expect.poll(() => page.locator(sel).first().evaluate((el) => getComputedStyle(el).cursor)).toBe("none");
    }
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("renders calmly: no pause control, lights already on at night, custom cursor kept on desktop", async ({ page, isMobile }) => {
    await page.clock.install({ time: new Date(2026, 5, 1, 22, 0) });
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-motion", "off");
    await expect(page.getByRole("button", { name: /pause motion/i })).toHaveCount(0);
    if (isMobile) await expect(html(page)).not.toHaveClass(/has-custom-cursor/);
    else await expect(html(page)).toHaveClass(/has-custom-cursor/);
    await expect.poll(() => opacityOf(page, ".skyline-lights")).toBe(1);
    await expect.poll(() => page.locator(".fg-plant-img").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });

  test("the stars still twinkle: subtle enough to keep", async ({ page }) => {
    await page.goto("/");
    const star = page.locator(".stars--window .star").first();
    await expect.poll(() => star.evaluate((el) => getComputedStyle(el).animationName)).toBe("twinkle");
    const a = await star.evaluate((el) => getComputedStyle(el).opacity);
    await expect.poll(() => star.evaluate((el) => getComputedStyle(el).opacity), { timeout: 4000 }).not.toBe(a);
  });
});
