import { expect, test } from "@playwright/test";

test.describe("hero", () => {
  test("shows the name and subtitle as real text", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Ryan Chian" })).toBeAttached();
    await expect(page.getByText("Artificial Intelligence for Business")).toBeVisible();
  });

  test("has no horizontal overflow and no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|off/);
    await expect(page.locator(".hero-canvas canvas")).toBeAttached({ timeout: 15_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("the mascot is a keyboard-operable button", async ({ page }) => {
    await page.goto("/");
    const mascot = page.getByRole("button", { name: /Mini Ryan/ });
    await mascot.focus();
    await expect(mascot).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(mascot).toBeVisible();
  });

  test("motion can be paused and resumed", async ({ page }) => {
    await page.goto("/");
    // data-motion is set by an effect, so it also signals the page has hydrated
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    const toggle = page.getByRole("button", { name: "Pause motion" });
    // keyboard activation: also proves the control works without a mouse
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  });

  test("custom cursor appears only for mouse users", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /on|off/);
    await page.mouse.move(400, 300);
    const html = page.locator("html");
    if (isMobile) await expect(html).not.toHaveClass(/has-custom-cursor/);
    else await expect(html).toHaveClass(/has-custom-cursor/);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("renders at rest with motion off and no pause control", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.getByRole("button", { name: /motion/i })).toHaveCount(0);
    await expect(page.getByText("Artificial Intelligence for Business")).toBeVisible();
  });
});
