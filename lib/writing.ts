import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import type { FootnoteDefinition, Nodes, Root, RootContent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";

/**
 * Articles are markdown files in content/writing/, one per post, named <slug>.md. See docs/WRITING.md.
 * Read at build time only: the reading pages and the Writing panel are both static.
 */
export const WRITING_DIR = join(process.cwd(), "content", "writing");

export const SPINES = Object.freeze(["amber", "rose", "sage", "lilac"] as const);
export type Spine = (typeof SPINES)[number];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export type PostMeta = Readonly<{
  slug: string;
  title: string;
  /** ISO day, YYYY-MM-DD. */
  date: string;
  /** "Nov 22, 2026". */
  displayDate: string;
  summary: string;
  spine?: Spine;
  /** Optional italic line under the title. */
  lead?: string;
}>;

export type Footnote = Readonly<{ id: string; n: number; node: FootnoteDefinition }>;

export type Post = PostMeta &
  Readonly<{
    /** The body, without footnote definitions. */
    tree: Root;
    /** In order of first reference; n is the number shown. */
    footnotes: readonly Footnote[];
  }>;

const MONTHS = Object.freeze(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);

/** "2026-01-01" to "Jan 1, 2026", read as a calendar day so no timezone can shift it. */
export function formatDate(isoDay: string): string {
  const [y, m, d] = isoDay.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** YAML turns an unquoted date into a Date at UTC midnight; a quoted one stays a string. */
function toIsoDay(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value !== "string" || !ISO_DAY.test(value.trim())) return null;
  const day = value.trim();
  const parsed = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day ? day : null;
}

function requireText(data: Record<string, unknown>, key: string, slug: string): string {
  const value = data[key];
  if (typeof value !== "string" || value.trim() === "") throw new Error(`content/writing/${slug}.md: frontmatter needs a ${key}`);
  return value.trim();
}

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

/** Footnote ids in the order they are first referenced. */
function referenceOrder(node: Nodes, seen: string[] = []): string[] {
  if (node.type === "footnoteReference" && !seen.includes(node.identifier)) seen.push(node.identifier);
  if ("children" in node) for (const child of node.children) referenceOrder(child, seen);
  return seen;
}

export function parsePost(slug: string, raw: string): Post {
  const { data, content } = matter(raw);
  const title = requireText(data, "title", slug);
  const date = toIsoDay(data.date);
  if (!date) throw new Error(`content/writing/${slug}.md: frontmatter needs a date as YYYY-MM-DD`);
  const summary = requireText(data, "summary", slug);
  const spine = SPINES.find((s) => s === data.spine);

  const full = fromMarkdown(content, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
  const definitions = full.children.filter((c): c is FootnoteDefinition => c.type === "footnoteDefinition");
  const body: RootContent[] = full.children.filter((c) => c.type !== "footnoteDefinition");
  const tree: Root = { ...full, children: body };
  const footnotes = referenceOrder(tree).flatMap((id, i) => {
    const node = definitions.find((d) => d.identifier === id);
    return node ? [{ id, n: i + 1, node }] : [];
  });

  return { slug, title, date, displayDate: formatDate(date), summary, spine, lead: optionalText(data.lead), tree, footnotes };
}

export function toMeta(post: Post): PostMeta {
  const { slug, title, date, displayDate, summary, spine, lead } = post;
  return { slug, title, date, displayDate, summary, spine, lead };
}

function slugsIn(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .filter((s) => SLUG.test(s));
}

/** Every post, newest first. Posts without a spine color get one in turn, so neighbors differ. */
export function readPosts(dir: string = WRITING_DIR): readonly Post[] {
  return slugsIn(dir)
    .map((slug) => parsePost(slug, readFileSync(join(dir, `${slug}.md`), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    .map((p, i) => ({ ...p, spine: p.spine ?? SPINES[i % SPINES.length] }));
}

export function readPost(slug: string, dir: string = WRITING_DIR): Post | null {
  if (!SLUG.test(slug)) return null;
  return readPosts(dir).find((p) => p.slug === slug) ?? null;
}
