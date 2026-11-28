import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { formatDate, parsePost, readPost, readPosts, toMeta } from "@/lib/writing";

const POST = `---
title: On deal risk
date: 2026-11-22
summary: Why the headline price is the least interesting number.
spine: rose
lead: A short lead line.
---

Intro paragraph with a note.[^a]

## First section

Body with another note.[^b] And the first again.[^a]

[^b]: The second note.
[^a]: The first note, with a [link](https://example.com).
`;

describe("parsePost", () => {
  test("reads the frontmatter and formats the date", () => {
    const p = parsePost("deal-risk", POST);
    expect(toMeta(p)).toEqual({
      slug: "deal-risk",
      title: "On deal risk",
      date: "2026-11-22",
      displayDate: "Nov 22, 2026",
      summary: "Why the headline price is the least interesting number.",
      spine: "rose",
      lead: "A short lead line.",
    });
  });
  test("numbers footnotes by first reference, not by where they are defined", () => {
    const p = parsePost("deal-risk", POST);
    expect(p.footnotes.map((f) => [f.id, f.n])).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
  });
  test("keeps footnote definitions out of the body", () => {
    const p = parsePost("deal-risk", POST);
    expect(p.tree.children.some((c) => c.type === "footnoteDefinition")).toBe(false);
  });
  test("refuses a post without a title, date or summary, or with a bad date", () => {
    expect(() => parsePost("x", "---\ndate: 2026-01-01\nsummary: s\n---\nhi")).toThrow(/title/);
    expect(() => parsePost("x", "---\ntitle: t\nsummary: s\n---\nhi")).toThrow(/date/);
    expect(() => parsePost("x", "---\ntitle: t\ndate: 2026-01-01\n---\nhi")).toThrow(/summary/);
    expect(() => parsePost("x", "---\ntitle: t\ndate: someday\nsummary: s\n---\nhi")).toThrow(/date/);
  });
  test("ignores an unknown spine color", () => {
    expect(parsePost("x", "---\ntitle: t\ndate: 2026-01-01\nsummary: s\nspine: neon\n---\nhi").spine).toBeUndefined();
  });
});

describe("readPosts", () => {
  test("returns nothing for a missing or empty folder", () => {
    expect(readPosts(join(tmpdir(), "no-such-writing-dir"))).toEqual([]);
    expect(readPosts(mkdtempSync(join(tmpdir(), "writing-")))).toEqual([]);
  });
  test("lists markdown posts newest first, giving each a spine color", () => {
    const dir = mkdtempSync(join(tmpdir(), "writing-"));
    writeFileSync(join(dir, "older.md"), "---\ntitle: Older\ndate: 2026-01-05\nsummary: s\n---\nhi");
    writeFileSync(join(dir, "newer.md"), "---\ntitle: Newer\ndate: 2026-03-01\nsummary: s\n---\nhi");
    writeFileSync(join(dir, "notes.txt"), "not a post");
    writeFileSync(join(dir, "Bad Name.md"), "---\ntitle: Bad\ndate: 2026-03-01\nsummary: s\n---\nhi");
    const posts = readPosts(dir);
    expect(posts.map((p) => p.slug)).toEqual(["newer", "older"]);
    for (const p of posts) expect(["amber", "rose", "sage", "lilac"]).toContain(p.spine);
  });
  test("readPost finds one post by slug and refuses unsafe slugs", () => {
    const dir = mkdtempSync(join(tmpdir(), "writing-"));
    writeFileSync(join(dir, "hello.md"), "---\ntitle: Hello\ndate: 2026-01-05\nsummary: s\n---\nhi");
    expect(readPost("hello", dir)?.title).toBe("Hello");
    expect(readPost("missing", dir)).toBeNull();
    expect(readPost("../etc/passwd", dir)).toBeNull();
  });
});

describe("formatDate", () => {
  test("formats an ISO day without shifting it by timezone", () => {
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
  });
});
