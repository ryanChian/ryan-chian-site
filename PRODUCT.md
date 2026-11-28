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
- One screen, no scrolling sections: a single illustrated scene. Projects, Writing, About and Contact open as panels from objects in the scene or from the nav.

## Brand Commitments

These are binding and come from the user's brief of 2026-11-27, which replaced the 2026-11-14 scrolling-sections and mascot direction:

- **Assets:** Ryan's illustrations in `/assets` are the visual source: the balcony foreground and the three skylines (sunrise, sunset, night). Use them as they are; only compress, convert and split them into layers. `template.png`, `clickable.png`, `projectview.png` and `writingview.png` are design references only and belong to someone else: never copy their text, names or content.
- **Scene:** full screen, skyline behind the balcony. The time of day follows the visitor's local clock, with a manual toggle in the nav, and switches with a crossfade.
- **Animation:** waves and light reflections on the bay are the key effect. Also drifting clouds, birds, window and bridge lights at night, stars, swaying plants, petals or dust, a foreground color grade per time of day with the lamp on at night, and pointer parallax.
- **Navigation:** laptop opens Projects, books open Writing, matcha opens About, phone opens Contact, and the Curry jersey and golf clubs open Interests at basketball and golf (brief of 2026-11-27, second round, which also switched to `foreground2.png`). Hover shows a glow and a label. Click zooms toward the object, then a panel opens. A pill nav covers people who don't explore.
- **Type:** "Ryan Chian" in a large italic serif, and "Artificial Intelligence for Business @ USC Marshall & Viterbi" in mono. Both stagger in, keep a slow wave, react to the cursor and lift on hover.
- **Cursor:** fully custom on mouse devices (glowing dot, trailing ring, sparkle trail, magnetic on objects and links, click burst) in colors that follow the time of day.
- **No mascot.**

## Evidence on Hand

None in the project yet. There is no resume, project list, photos, links, or testimonials. Future work must not invent projects, employers, metrics, quotes, or contact details. Use clearly marked placeholders until Ryan provides the real content.

## Product Principles

1. **Memorable over exhaustive.** One delightful visit beats a complete record.
2. **Show, don't tell.** The craft of the site is the main proof. Text stays minimal.
3. **Play never blocks the point.** A visitor in a hurry must still find who Ryan is and how to reach him within seconds.
4. **Real content only.** Every claim about Ryan comes from Ryan.

## Accessibility & Inclusion

Constant motion and a custom cursor are central to the site, so `prefers-reduced-motion` must give a calm, fully usable version, and the native cursor and keyboard navigation must keep working. Target WCAG 2.2 AA.
