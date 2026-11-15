import { expect, test, type Page } from "@playwright/test";

const lidScaleY = (page: Page) =>
  page.evaluate(() => {
    const rect = document.querySelector(".eyelids rect");
    if (!rect) return 0;
    const m = getComputedStyle(rect).transform.match(/matrix\(([^)]+)\)/);
    return m ? parseFloat(m[1].split(",")[3]) : 0;
  });

test.describe("hero", () => {
  test("shows the name and subtitle as real text", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Ryan Chian" })).toBeVisible();
    await expect(page.locator(".hero-subtitle .sr-only")).toHaveText("Artificial Intelligence for Business");
    await expect(page.getByText("Artificial Intelligence for Business", { exact: true })).toBeAttached();
  });

  test("paints the sunrise skyline and the character", async ({ page }) => {
    await page.goto("/");
    const skyline = page.locator('[data-backdrop="sunrise"] .skyline-img');
    await expect(skyline).toBeVisible();
    await expect.poll(() => skyline.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    const mascot = page.getByRole("img", { name: /chibi/ });
    await expect(mascot).toBeVisible();
    await expect.poll(async () => (await mascot.boundingBox())?.height ?? 0).toBeGreaterThan(200);
  });

  test("has no horizontal overflow and no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|off/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("the character blinks", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => lidScaleY(page), { timeout: 12_000, intervals: [16] }).toBeGreaterThan(0.5);
  });

  test("motion can be paused and resumed from the keyboard", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    const toggle = page.getByRole("button", { name: "Pause motion" });
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  });
});

test.describe("custom cursor", () => {
  test("replaces the mouse cursor on desktop and stays off on touch", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|off/);
    const html = page.locator("html");
    if (isMobile) {
      await expect(html).not.toHaveClass(/has-custom-cursor/);
      await expect(page.locator(".cursor-layer")).toHaveCount(0);
      return;
    }
    await page.mouse.move(400, 300);
    await page.mouse.move(460, 320, { steps: 5 });
    await expect(html).toHaveClass(/has-custom-cursor/);
    await expect(page.locator(".cursor-layer")).toHaveAttribute("data-visible", "true");
  });

  test("snaps to links and grows", async ({ page, isMobile }) => {
    test.skip(isMobile, "no custom cursor on touch");
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    const logo = page.getByRole("link", { name: /back to top/ });
    const box = await logo.boundingBox();
    if (!box) throw new Error("logo not laid out");
    await page.mouse.move(box.x + 30, box.y + 80);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
    await expect(page.locator(".cursor-layer")).toHaveAttribute("data-mode", "link");
    await expect.poll(async () => (await page.locator(".cursor-ring").boundingBox())?.width ?? 0).toBeGreaterThan(50);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("renders calmly: no pause control, native cursor, still mascot", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.getByRole("button", { name: /motion/i })).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/has-custom-cursor/);
    await expect.poll(() => page.locator(".mascot-bob").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    await expect(page.getByRole("heading", { level: 1, name: "Ryan Chian" })).toBeVisible();
  });
});
