/**
 * Everything the panels show. Projects are real; the other sections are still placeholders.
 */

export type ProjectLink = Readonly<{ label: string; href: string }>;

/** What sits beside a project's text: a picture, or a GitHub card for projects with no screenshot. */
export type ProjectVisual =
  | Readonly<{ kind: "image"; src: string; alt: string; width: number; height: number; /** contain for logos, cover for screenshots */ fit: "cover" | "contain" }>
  | Readonly<{ kind: "github"; repo: string; href: string }>;

export type Project = Readonly<{
  title: string;
  /** Line above the title: "01 · Type · Year". */
  meta: string;
  oneLiner: string;
  description: string;
  tags: readonly string[];
  links: readonly ProjectLink[];
  visual: ProjectVisual;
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
    title: "AlphaWave",
    meta: "01 · Quant research · 2026",
    oneLiner: "A two-stage research framework that tests whether a trading signal has real predictive power before any capital goes behind it.",
    description:
      "Stage 1 measures the signal's Spearman information coefficient against beta-adjusted forward returns across 1- to 20-day horizons, using Newey-West t-stats and block-bootstrap confidence intervals so overlapping returns don't inflate significance. A regression of the signal's long-short returns on the market then separates genuine alpha from market exposure. Signals that pass move to Stage 2: a one-day execution delay, transaction costs, walk-forward testing, and a final holdout that stays untouched until the end. Applied to my original strategy, AlphaWave reproduced its 2.02 Sharpe ratio, then decomposed it.",
    tags: ["Python", "pandas", "NumPy", "Statistics", "pytest", "GitHub Actions"],
    links: [{ label: "GitHub", href: "https://github.com/ryanChian/AlphaWave" }],
    visual: { kind: "github", repo: "ryanChian/AlphaWave", href: "https://github.com/ryanChian/AlphaWave" },
  },
  {
    title: "Bloop",
    meta: "02 · Desktop app · 2026",
    oneLiner: "A small pet that sits in the corner of your screen and nudges you when you stop studying.",
    description:
      "Every two seconds Bloop checks which app and website you have open and sorts it as study, distraction, or neutral, using lists you can edit. That feeds a focus score that starts at 100 each day, drops while you drift, and climbs back when you return. If you stay on a distraction, the pet looks worried, then sends a reminder after a minute and again every two minutes. Tracking stays on your computer, and an optional AI, in the cloud or running locally through Ollama, can write a weekly study plan from your Brightspace deadlines.",
    tags: ["Electron", "React", "TypeScript", "Tailwind CSS"],
    links: [
      { label: "Website", href: "https://bndrwe.github.io/Bloop/" },
      { label: "GitHub", href: "https://github.com/Bndrwe/Bloop" },
    ],
    visual: {
      kind: "image",
      src: "/projects/bloop.webp",
      alt: "Bloop on a Mac desktop, looking worried while a YouTube video plays, with a reminder notification in the corner.",
      width: 1074,
      height: 688,
      fit: "cover",
    },
  },
  {
    title: "Folio",
    meta: "03 · Hackathon · 2026",
    oneLiner: "A place where small teams build, host, and share simple software tools without writing code.",
    description:
      "You describe the tool you want by typing or talking, Folio asks follow-up questions, and then it writes a working web app at its own link. Sharing works like a Google Doc: you add people, and sign-in and permissions come with it. We built it in one weekend at Origin Weekend x Replit, and by Sunday it had 2,201 passing automated tests. I made the pitch deck and built the backend: the API, sign-in, build jobs, and app hosting, on Node, Hono, and SQLite.",
    tags: ["TypeScript", "Node", "Hono", "SQLite", "Better Auth", "React"],
    links: [{ label: "GitHub", href: "https://github.com/ryanChian/Folio" }],
    visual: { kind: "image", src: "/projects/folio.webp", alt: "The Folio logo: a white F on a green page with a folded yellow corner.", width: 800, height: 800, fit: "contain" },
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
