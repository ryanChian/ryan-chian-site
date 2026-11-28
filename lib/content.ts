/**
 * Everything the panels show. All placeholders for now: swap in the real entries here and the panels
 * pick them up. Nothing in this file describes Ryan yet.
 */

export type Project = Readonly<{
  title: string;
  /** Short line above the title, e.g. "Web app · 2026". */
  meta: string;
  oneLiner: string;
  description: string;
  tags: readonly string[];
  /** Path under /public. Leave empty to show the placeholder frame. */
  image: string;
  imageAlt: string;
}>;

export type Post = Readonly<{
  id: string;
  title: string;
  /** Human-readable date, e.g. "Nov 22, 2026". Empty while the post is a placeholder. */
  date: string;
  summary: string;
  /** Spine color on the shelf. */
  spine: "amber" | "rose" | "sage" | "lilac";
}>;

export type ContactLink = Readonly<{ label: string; value: string; href: string }>;

export const PROJECTS: readonly Project[] = Object.freeze([
  {
    title: "Project one",
    meta: "Category · Year",
    oneLiner: "One line on what it is.",
    description: "A short paragraph on the problem, what got built and what came of it. Placeholder until the real write-up is in.",
    tags: ["Tag one", "Tag two", "Tag three"],
    image: "",
    imageAlt: "",
  },
  {
    title: "Project two",
    meta: "Category · Year",
    oneLiner: "One line on what it is.",
    description: "A short paragraph on the problem, what got built and what came of it. Placeholder until the real write-up is in.",
    tags: ["Tag one", "Tag two"],
    image: "",
    imageAlt: "",
  },
  {
    title: "Project three",
    meta: "Category · Year",
    oneLiner: "One line on what it is.",
    description: "A short paragraph on the problem, what got built and what came of it. Placeholder until the real write-up is in.",
    tags: ["Tag one", "Tag two"],
    image: "",
    imageAlt: "",
  },
]);

export const POSTS: readonly Post[] = Object.freeze([
  { id: "post-1", title: "First post", date: "", summary: "One sentence on what the post is about.", spine: "amber" },
  { id: "post-2", title: "Second post", date: "", summary: "One sentence on what the post is about.", spine: "rose" },
  { id: "post-3", title: "Third post", date: "", summary: "One sentence on what the post is about.", spine: "sage" },
]);

export const ABOUT: Readonly<{ paragraphs: readonly string[] }> = Object.freeze({
  paragraphs: [
    "A few sentences in your own words about who you are and what you care about.",
    "A second paragraph on what you are working on now and what you would like to hear about.",
  ],
});

/** Leave href empty while a link is still a placeholder; it shows as plain text, not a dead link. */
export const CONTACT: readonly ContactLink[] = Object.freeze([
  { label: "Email", value: "Address goes here", href: "" },
  { label: "LinkedIn", value: "Profile link goes here", href: "" },
  { label: "GitHub", value: "Profile link goes here", href: "" },
]);

const SAFE_SCHEMES = Object.freeze(["https:", "mailto:"]);

/** Returns the href only if it is an https or mailto link, so content edits can't add javascript: URLs. */
export function safeHref(href: string): string | null {
  if (href.trim() === "") return null;
  try {
    return SAFE_SCHEMES.includes(new URL(href).protocol) ? href : null;
  } catch {
    return null;
  }
}

export type Interest = Readonly<{ id: "basketball" | "golf"; title: string; summary: string }>;

/** The jersey opens basketball and the golf clubs open golf. Text is placeholder. */
export const INTERESTS: readonly Interest[] = Object.freeze([
  { id: "basketball", title: "Basketball", summary: "A few lines on what basketball means to you: who you watch, how you play." },
  { id: "golf", title: "Golf", summary: "A few lines on golf: how you got into it, where you like to play." },
]);
