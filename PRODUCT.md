# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router, TypeScript) and Tailwind, deployed on Vercel, with Framer Motion for springs and entrances and plain CSS keyframes for the idle loops. Since 2026-11-14 the site is 2D, built around Ryan's own illustrations. Three.js and the code-built character were removed.

## Users

- **Recruiters**: deciding in seconds whether Ryan is worth a conversation.
- **Founders**: sizing Ryan up as a possible hire, intern, or collaborator.
- **People Ryan networks with**: following up after meeting him and wanting to remember who he is.

All three arrive with little time and usually come from a link Ryan shared directly.

## Product Purpose

A personal portfolio for Ryan Chian, an Artificial Intelligence for Business student at USC. It succeeds when a visitor remembers Ryan after one visit and knows how to reach him. The site itself is the evidence: it should be far more engaging than a normal portfolio.

## Positioning

Most student portfolios are a resume laid out as a web page. This one is an interactive, playful place to explore, so how the site is built shows Ryan's taste and range before any copy does.

## Capabilities and Constraints

- Minimal text. Copy stays short. Interaction and visuals carry the experience.
- Constant gentle movement. Motion is core to the product. Phones get fewer moving parts, and reduced motion gives a still, fully usable page.
- Sections: Hero, Bio, Projects, Skills, Interests, Contact (email, LinkedIn, GitHub). They are built one at a time, hero first.

## Brand Commitments

These are binding and come from the user's brief of 2026-11-14, which replaced the earlier 3D "Fog Hour" direction:

- **Assets:** Ryan's illustrations in `/assets` are the visual source. Three skylines of the same San Francisco view (Bay Bridge, Salesforce Tower, Transamerica, the bay) at sunrise, sunset and night, plus his chibi character (black hair, navy suit). Use them as they are. Do not redraw or restyle them; only compress and convert them for the web.
- **Scenes:** every section is full screen. The background crossfades from sunrise to sunset to night as you scroll, and contact sits at night.
- **Overlays:** anything drawn on top matches the paintings: soft flat fills and thin indigo outlines. That covers drifting clouds, birds, water shimmer, windows lighting up at night, stars, bridge lights, and small sparkles and clouds that react to the cursor.
- **Type:** "Ryan Chian" and "Artificial Intelligence for Business" stagger in letter by letter, then keep floating in a slow wave, shift slightly with the cursor and react on hover. Section headings get the same treatment.
- **Cursor:** fully custom on mouse devices: a glowing dot, a lagging ring, a star trail in colors from the paintings, magnetic links, a "view" label over project cards, and a sparkle burst on click. Touch devices keep the normal behavior.
- **Character:** idle bob, squash and stretch breathing, slight sway, a blink every few seconds (drawn eyelids, since there is no blink image), a lean toward the cursor, and a new spot or pose in every section.
- **Vibe:** playful, cute and interactive.

## Evidence on Hand

None in the project yet. There is no resume, project list, photos, links, or testimonials. Future work must not invent projects, employers, metrics, quotes, or contact details. Use clearly marked placeholders until Ryan provides the real content.

## Product Principles

1. **Memorable over exhaustive.** One delightful visit beats a complete record.
2. **Show, don't tell.** The craft of the site is the main proof. Text stays minimal.
3. **Play never blocks the point.** A visitor in a hurry must still find who Ryan is and how to reach him within seconds.
4. **Real content only.** Every claim about Ryan comes from Ryan.

## Accessibility & Inclusion

Constant motion and a custom cursor are central to the site, so `prefers-reduced-motion` must give a calm, fully usable version, and the native cursor and keyboard navigation must keep working. Target WCAG 2.2 AA.
