import { describe, expect, test } from "vitest";
import { CONTACT, POSTS, PROJECTS, safeHref } from "@/lib/content";

describe("content", () => {
  test("every project has the fields the panel shows", () => {
    for (const p of PROJECTS) {
      for (const field of [p.title, p.meta, p.oneLiner, p.description]) expect(field.trim()).not.toBe("");
      expect(p.tags.length).toBeGreaterThan(0);
    }
  });
  test("lists AlphaWave, Bloop and Folio in that order, numbered in the meta line", () => {
    expect(PROJECTS.map((p) => p.title)).toEqual(["AlphaWave", "Bloop", "Folio"]);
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
  test("post ids are unique, since the shelf links to them", () => {
    expect(new Set(POSTS.map((p) => p.id)).size).toBe(POSTS.length);
  });
  test("contact links are either empty placeholders or safe", () => {
    for (const c of CONTACT) expect(c.href === "" || safeHref(c.href) !== null).toBe(true);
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
