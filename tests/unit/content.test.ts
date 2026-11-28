import { describe, expect, test } from "vitest";
import { ABOUT, CONTACT, INTERESTS, PROJECTS, emphasisParts, safeHref } from "@/lib/content";

describe("content", () => {
  test("every project has the fields the panel shows", () => {
    for (const p of PROJECTS) {
      for (const field of [p.title, p.meta, p.oneLiner, p.description]) expect(field.trim()).not.toBe("");
      expect(p.tags.length).toBeGreaterThan(0);
    }
  });
  test("lists AlphaWave, Bloop, Folio and The Trojan Horse in that order, numbered in the meta line", () => {
    expect(PROJECTS.map((p) => p.title)).toEqual(["AlphaWave", "Bloop", "Folio", "The Trojan Horse"]);
    PROJECTS.forEach((p, i) => expect(p.meta).toMatch(new RegExp(`^0${i + 1} · .+ · 2026$`)));
  });
  test("every project links somewhere, and every link is a safe https URL", () => {
    for (const p of PROJECTS) {
      expect(p.links.length).toBeGreaterThan(0);
      for (const l of p.links) expect(safeHref(l.href)).toBe(l.href);
    }
  });
  test("every project shows either an image with alt text or a GitHub card", () => {
    for (const p of PROJECTS) {
      if (p.visual.kind === "image") expect(p.visual.alt.trim()).not.toBe("");
      else expect(p.visual.repo).toMatch(/^[\w-]+\/[\w.-]+$/);
    }
  });
  test("AlphaWave shows the GitHub card for its repo", () => {
    expect(PROJECTS[0].visual).toEqual({ kind: "github", repo: "ryanChian/AlphaWave", href: "https://github.com/ryanChian/AlphaWave" });
  });
  test("The Trojan Horse card uses the given copy, its website and the logo on a dark gradient", () => {
    const t = PROJECTS[3];
    expect(t.meta).toBe("04 · Newsletter · 2026");
    expect(t.oneLiner).toBe("A weekly breakdown of the hidden risks behind tech's biggest deals.");
    expect(t.description).toBe("The Trojan Horse is an M&A journal I started with a friend, with a weekly deal breakdown. We analyze the hidden risks behind the biggest deals in tech.");
    expect(t.tags).toEqual(["M&A", "Tech", "Newsletter"]);
    expect(t.links).toEqual([{ label: "Website", href: "https://trojanhorse.blog" }]);
    expect(t.visual).toMatchObject({ kind: "image", src: "/projects/trojanhorse.webp", fit: "contain", backdrop: "dark" });
  });
  test("contact: email (mailto, copyable), LinkedIn and GitHub, all safe", () => {
    expect(CONTACT.map((c) => [c.label, c.href])).toEqual([
      ["Email", "mailto:rchian@usc.edu"],
      ["LinkedIn", "https://linkedin.com/in/ryanchian"],
      ["GitHub", "https://github.com/ryanChian"],
    ]);
    expect(CONTACT[0].copy).toBe("rchian@usc.edu");
    for (const c of CONTACT) expect(safeHref(c.href)).toBe(c.href);
  });
  test("interests are the six given, in order, each with its line", () => {
    expect(INTERESTS.map((i) => i.title)).toEqual(["Basketball", "Golf", "Running", "Reading", "AI", "Entrepreneurship & Startups"]);
    expect(INTERESTS.map((i) => i.summary)).toEqual([
      "Playing, watching, coaching, and talking about basketball.",
      "Started playing after my cardiac arrest, played varsity for 2 years.",
      "Currently training for a 10K.",
      "Favorite books: *Shoe Dog* by Phil Knight, *Outliers* by Malcolm Gladwell, *Never Finished* by David Goggins.",
      "Applications in Biotech, Fintech, and Healthcare.",
      '"Risk more than others think is safe. Dream more than others think is possible." (Howard Schultz)',
    ]);
    expect(INTERESTS[0].id).toBe("basketball");
    expect(INTERESTS[1].id).toBe("golf");
    expect(new Set(INTERESTS.map((i) => i.id)).size).toBe(INTERESTS.length);
  });
  test("about has the five given paragraphs", () => {
    expect(ABOUT.paragraphs).toHaveLength(5);
    expect(ABOUT.paragraphs[0]).toBe("Hi, I'm Ryan, a freshman at USC studying Artificial Intelligence for Business. I grew up in the Bay Area playing basketball and watching the Warriors.");
    expect(ABOUT.paragraphs[4]).toBe("I want to keep exploring at the intersection of AI, finance, and biotech. If you're working on something in any of these spaces, I'd love to learn about it.");
  });
});

describe("emphasisParts", () => {
  test("splits *text* into italic parts and leaves the rest plain", () => {
    expect(emphasisParts("Books: *Shoe Dog* by Phil Knight")).toEqual([
      { text: "Books: ", isItalic: false },
      { text: "Shoe Dog", isItalic: true },
      { text: " by Phil Knight", isItalic: false },
    ]);
  });
  test("passes plain text through as one part", () => {
    expect(emphasisParts("No markup here.")).toEqual([{ text: "No markup here.", isItalic: false }]);
  });
});

describe("safeHref", () => {
  test("allows https and mailto", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
    expect(safeHref("mailto:someone@example.com")).toBe("mailto:someone@example.com");
  });
  test("refuses script and data URLs, plain http, junk and blanks", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,hi", "http://example.com", "not a url", "", "   "]) expect(safeHref(bad)).toBeNull();
  });
});
