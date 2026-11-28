import { describe, expect, test } from "vitest";
import { CONTACT, POSTS, PROJECTS, safeHref } from "@/lib/content";

describe("content", () => {
  test("every project has the fields the panel shows", () => {
    for (const p of PROJECTS) {
      for (const field of [p.title, p.meta, p.oneLiner, p.description]) expect(field.trim()).not.toBe("");
      expect(p.tags.length).toBeGreaterThan(0);
    }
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
