/**
 * Everything the panels show. Projects are real; the other sections are still placeholders.
 */

export type ProjectLink = Readonly<{ label: string; href: string }>;

/** What sits beside a project's text: a picture, or a GitHub card for projects with no screenshot. */
export type ProjectVisual =
  | Readonly<{
      kind: "image";
      src: string;
      alt: string;
      width: number;
      height: number;
      /** contain for logos, cover for screenshots */
      fit: "cover" | "contain";
      /** dark: a soft dark gradient behind a logo */
      backdrop?: "dark";
    }>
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

/** copy: text a click-to-copy button puts on the clipboard. */
export type ContactLink = Readonly<{ label: string; value: string; href: string; copy?: string }>;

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
  {
    title: "The Trojan Horse",
    meta: "04 · Newsletter · 2026",
    oneLiner: "A weekly breakdown of the hidden risks behind tech's biggest deals.",
    description: "The Trojan Horse is an M&A journal I started with a friend, with a weekly deal breakdown. We analyze the hidden risks behind the biggest deals in tech.",
    tags: ["M&A", "Tech", "Newsletter"],
    links: [{ label: "Website", href: "https://trojanhorse.blog" }],
    visual: {
      kind: "image",
      src: "/projects/trojanhorse.webp",
      alt: "The Trojan Horse logo: a sketched horse rearing, its body breaking apart into shards.",
      width: 600,
      height: 598,
      fit: "contain",
      backdrop: "dark",
    },
  },
]);

export const ABOUT: Readonly<{ paragraphs: readonly string[] }> = Object.freeze({
  paragraphs: [
    "Hi, I'm Ryan, a freshman at USC studying Artificial Intelligence for Business. I grew up in the Bay Area playing basketball and watching the Warriors.",
    "In my freshman year of high school, I went into sudden cardiac arrest during a basketball practice because of a rare heart condition. That sparked my interest in technology because I wanted to learn how AI could improve early detection and patient care. This led me to pursue cardiovascular research at Stanford and machine learning research at Oxford.",
    "I've also always loved numbers. After 12 years of abacus and math competitions, finance felt like a natural fit, and the summer before college I helped build trading algorithms at a small trading firm.",
    "Right now, I'm building a macroeconomic trend tool with a wealth management team at Wells Fargo Advisors, developing better M&A workflows with a law firm in LA, and working with a startup that makes ergonomic tools for surgeons.",
    "I want to keep exploring at the intersection of AI, finance, and biotech. If you're working on something in any of these spaces, I'd love to learn about it.",
  ],
});

export const CONTACT: readonly ContactLink[] = Object.freeze([
  { label: "Email", value: "rchian@usc.edu", href: "mailto:rchian@usc.edu", copy: "rchian@usc.edu" },
  { label: "LinkedIn", value: "linkedin.com/in/ryanchian", href: "https://linkedin.com/in/ryanchian" },
  { label: "GitHub", value: "github.com/ryanChian", href: "https://github.com/ryanChian" },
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

/** summary may mark titles as *italic*; see emphasisParts. */
export type Interest = Readonly<{ id: string; title: string; summary?: string }>;

/** One list. The jersey opens it at basketball and the golf clubs at golf. */
export const INTERESTS: readonly Interest[] = Object.freeze([
  { id: "basketball", title: "Basketball", summary: "Playing, watching, coaching, and talking about basketball." },
  { id: "golf", title: "Golf", summary: "Started playing after my cardiac arrest, played varsity for 2 years." },
  { id: "running", title: "Running", summary: "Currently training for a 10K." },
  {
    id: "reading",
    title: "Reading",
    summary: "Favorite books: *Shoe Dog* by Phil Knight, *Outliers* by Malcolm Gladwell, *Never Finished* by David Goggins.",
  },
  { id: "ai", title: "AI", summary: "Applications in Biotech, Fintech, and Healthcare." },
  { id: "startups", title: "Entrepreneurship & Startups", summary: '"Risk more than others think is safe. Dream more than others think is possible." (Howard Schultz)' },
]);

export type TextPart = Readonly<{ text: string; isItalic: boolean }>;

/** Splits "plain *italic* plain" into parts, so a line can italicize titles without HTML. */
export function emphasisParts(text: string): readonly TextPart[] {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, i) => ({ text: part, isItalic: i % 2 === 1 }))
    .filter((p) => p.text !== "");
}
