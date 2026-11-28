import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function shownLabels(page: Page): Promise<Box[]> {
  return page.$$eval(".hotspot-label", (els) =>
    els
      .filter((el) => (el as HTMLElement).style.left !== "")
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, width: r.width, height: r.height };
      }),
  );
}

test.beforeEach(async ({ page }) => {
  // skip the first-visit hint so tests control which labels show
  await page.addInitScript(() => sessionStorage.setItem("rc-hinted", "1"));
});

test.describe("clickable objects", () => {
  test("hovering the laptop lights it and shows its label", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover only");
    await page.goto("/");
    const laptop = page.getByRole("button", { name: "Laptop: open Projects" });
    await laptop.hover();
    await expect(page.locator('[data-label="laptop"]')).toHaveAttribute("data-shown", "true");
    await expect(page.locator('[data-label="laptop"]')).toContainText("Laptop");
    await expect.poll(() => laptop.locator(".hotspot-light").evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.9);
    await expect(page.locator('[data-label="matcha"]')).toHaveAttribute("data-shown", "false");
  });

  test("the desk zones don't overlap on screen", async ({ page }) => {
    await page.goto("/");
    const boxes = await Promise.all(["Laptop", "Matcha", "Phone"].map((n) => page.getByRole("button", { name: new RegExp(`^${n}:`) }).boundingBox()));
    const [laptop, matcha, phone] = boxes.map((b) => {
      if (!b) throw new Error("zone not laid out");
      return b;
    });
    expect(overlaps(laptop, matcha)).toBe(false);
    expect(overlaps(matcha, phone)).toBe(false);
    expect(overlaps(laptop, phone)).toBe(false);
  });

  for (const size of [
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
    { width: 2560, height: 1080 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    test(`all labels stay on screen and apart at ${size.width}x${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(async () => (await shownLabels(page)).length).toBeGreaterThanOrEqual(3);
      const labels = await shownLabels(page);
      for (const l of labels) {
        expect(l.x).toBeGreaterThanOrEqual(0);
        expect(l.x + l.width).toBeLessThanOrEqual(size.width);
      }
      for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) expect(overlaps(labels[i], labels[j])).toBe(false);
    });
  }
});

test.describe("interests and hint", () => {
  test("the jersey opens Interests at basketball, the golf clubs at golf", async ({ page, isMobile }) => {
    test.skip(isMobile, "the wall is cropped off on a phone; the nav covers Interests there");
    await page.goto("/");
    await page.getByRole("button", { name: "Warriors jersey: open Interests" }).click();
    const dialog = page.getByRole("dialog", { name: "Interests" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#interest-basketball")).toHaveAttribute("data-current", "true");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "Golf clubs: open Interests" }).click();
    await expect(dialog.locator("#interest-golf")).toHaveAttribute("data-current", "true");
    await expect.poll(() => dialog.locator("#interest-golf").evaluate((el) => el.getBoundingClientRect().top < window.innerHeight)).toBe(true);
  });

  test("panels show only the big title, with no eyebrow above it", async ({ page }) => {
    await page.goto("/");
    for (const name of ["Projects", "About"]) {
      await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name }).click();
      const dialog = page.getByRole("dialog", { name });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(".panel-eyebrow")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("the hint is large and sits on a soft backdrop", async ({ page }) => {
    await page.goto("/");
    const hint = page.locator(".room-hint");
    await expect(hint).toBeVisible();
    const style = await hint.evaluate((el) => ({ size: parseFloat(getComputedStyle(el).fontSize), bg: getComputedStyle(el).backgroundColor }));
    expect(style.size).toBeGreaterThanOrEqual(17);
    expect(style.bg).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("the hint stays up, and steps away while a panel is open", async ({ page }) => {
    await page.goto("/");
    const hint = page.locator(".room-hint");
    await expect(hint).toBeVisible();
    await expect(hint).toContainText("around the room to explore");
    const box = await hint.boundingBox();
    if (!box) throw new Error("hint not laid out");
    // never on top of a clickable object
    for (const zone of await page.locator(".hotspot").all()) {
      const z = await zone.boundingBox();
      if (z) expect(overlaps(box, z)).toBe(false);
    }
    await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Projects" }).click();
    await expect.poll(() => hint.evaluate((el) => Number(getComputedStyle(el.closest(".hero") as Element).opacity))).toBeLessThan(0.05);
  });
});

test.describe("panels", () => {
  test("clicking the laptop zooms in and opens Projects; Esc goes back and returns focus", async ({ page }) => {
    await page.goto("/");
    const laptop = page.getByRole("button", { name: "Laptop: open Projects" });
    await laptop.click();
    const dialog = page.getByRole("dialog", { name: "Projects" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 2, name: "Projects" })).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
    await expect.poll(() => page.locator(".scene").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(laptop).toBeFocused();
  });

  test("the back button closes the panel", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Phone: open Contact" }).click();
    const dialog = page.getByRole("dialog", { name: "Contact" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /Back to the room/ }).click();
    await expect(dialog).toBeHidden();
  });

  test("the nav opens each section", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Sections" });
    await expect(nav.getByRole("button")).toHaveText(["Projects", "Writing", "About", "Contact"]);
    for (const name of ["Writing", "About"]) {
      await nav.getByRole("button", { name }).click();
      const dialog = page.getByRole("dialog", { name });
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("Writing with no articles yet shows one 'soon' spine and the empty line, no placeholders", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Writing" }).click();
    const dialog = page.getByRole("dialog", { name: "Writing" });
    await expect(dialog.locator(".spine")).toHaveCount(1);
    await expect(dialog.locator(".spine")).toHaveText("soon");
    await expect(dialog.getByText("Articles coming soon.")).toBeVisible();
    await expect(dialog.getByText("First post")).toHaveCount(0);
  });

  test("hover labels show only the object's name", async ({ page, isMobile }) => {
    test.skip(isMobile, "labels stay up on touch; checked on desktop");
    await page.goto("/");
    const labels = page.locator(".hotspot-label");
    await expect(labels).toHaveText(["Warriors jersey", "Golf clubs", "Books", "Laptop", "Matcha", "Phone"]);
  });

  test("Interests is one list of six in order, each with its line, book titles in italics", async ({ page, isMobile }) => {
    test.skip(isMobile, "the wall is cropped off on a phone");
    await page.goto("/");
    await page.getByRole("button", { name: "Golf clubs: open Interests" }).click();
    const dialog = page.getByRole("dialog", { name: "Interests" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".interest-title")).toHaveText(["Basketball", "Golf", "Running", "Reading", "AI", "Entrepreneurship & Startups"]);
    await expect(dialog.locator(".interest-summary")).toHaveCount(6);
    await expect(dialog.locator("#interest-reading em")).toHaveText(["Shoe Dog", "Outliers", "Never Finished"]);
    expect(parseFloat(await dialog.locator(".interest-title").first().evaluate((el) => getComputedStyle(el).fontSize))).toBeLessThanOrEqual(30);
    const book = dialog.locator("#interest-reading em").first();
    const line = dialog.locator("#interest-reading .interest-summary");
    expect(await book.evaluate((el) => getComputedStyle(el).fontWeight)).toMatch(/^(6|7|8|9)00$/);
    expect(await book.evaluate((el) => getComputedStyle(el).fontStyle)).toBe("italic");
    expect(await book.evaluate((el) => getComputedStyle(el).color)).toBe(await line.evaluate((el) => getComputedStyle(el).color));
    expect(await line.evaluate((el) => getComputedStyle(el).maxWidth)).toBe("none");
    const sizes = await dialog.locator(".interest-title").evaluateAll((els) => els.map((el) => getComputedStyle(el).fontSize));
    expect(new Set(sizes).size).toBe(1);
    expect(await dialog.locator(".interest-summary").first().evaluate((el) => getComputedStyle(el).fontStyle)).toBe("italic");
  });

  test("Contact: email copies to the clipboard with a confirmation, and every link is real", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only here");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Contact" }).click();
    const dialog = page.getByRole("dialog", { name: "Contact" });
    await expect(dialog.getByRole("link", { name: "rchian@usc.edu" })).toHaveAttribute("href", "mailto:rchian@usc.edu");
    await expect(dialog.getByRole("link", { name: "linkedin.com/in/ryanchian" })).toHaveAttribute("href", "https://linkedin.com/in/ryanchian");
    await expect(dialog.getByRole("link", { name: "github.com/ryanChian" })).toHaveAttribute("href", "https://github.com/ryanChian");
    const copy = dialog.getByRole("button", { name: "Copy email address" });
    await copy.click();
    await expect(copy).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("rchian@usc.edu");
  });

  test("Contact rows: an icon and arrow on each, the whole row is the link, and hover/focus cues show", async ({ page, isMobile }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Contact" }).click();
    const dialog = page.getByRole("dialog", { name: "Contact" });
    const rows = dialog.locator(".contact-row");
    await expect(rows).toHaveCount(3);
    await expect(dialog.locator(".contact-icon")).toHaveCount(3);
    await expect(dialog.locator(".contact-arrow")).toHaveCount(3);
    // a point on the row's label, away from the text, still lands on the row's link
    for (let i = 0; i < 3; i++) {
      const label = await rows.nth(i).locator(".contact-label").boundingBox();
      if (!label) throw new Error("label not laid out");
      const href = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href") ?? null, [label.x + 4, label.y + label.height / 2]);
      expect(href).toBe(["mailto:rchian@usc.edu", "https://linkedin.com/in/ryanchian", "https://github.com/ryanChian"][i]);
    }
    const link = rows.nth(1).locator(".contact-link");
    const text = rows.nth(1).locator(".contact-text");
    const before = await text.evaluate((el) => getComputedStyle(el).color);
    if (!isMobile) {
      await rows.nth(1).hover();
      await expect.poll(() => text.evaluate((el) => getComputedStyle(el).color)).not.toBe(before);
      await expect.poll(() => rows.nth(1).evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
      await page.mouse.move(0, 0);
    }
    await link.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect.poll(() => rows.nth(1).evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    // the copy button still works on its own and isn't swallowed by the row link
    await expect(dialog.getByRole("button", { name: "Copy email address" })).toBeVisible();
  });

  test("Projects ends with The Trojan Horse, linking to its website", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("button", { name: "Projects" }).click();
    const dialog = page.getByRole("dialog", { name: "Projects" });
    await expect(dialog.locator(".project-title")).toHaveText(["AlphaWave", "Bloop", "Folio", "The Trojan Horse"]);
    const card = dialog.locator(".project").nth(3);
    await expect(card.getByText("04 · Newsletter · 2026")).toBeVisible();
    await expect(card.getByRole("link", { name: /Website/ })).toHaveAttribute("href", "https://trojanhorse.blog");
    await expect(card.locator("img")).toHaveAttribute("data-backdrop", "dark");
  });

  test("the room behind is inert while a panel is open", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Matcha: open About" }).click();
    await expect(page.getByRole("dialog", { name: "About" })).toBeVisible();
    // Tab can leave for the browser's own UI, but must never land on anything in the room
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      const outside = await page.evaluate(() => {
        const el = document.activeElement;
        return el !== null && el !== document.body && !el.closest("dialog");
      });
      expect(outside).toBe(false);
    }
  });
});
