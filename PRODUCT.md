# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router, TypeScript) deployed on Vercel. Chosen because the site is mostly client-side interaction and continuous motion (custom cursor, scroll-driven color, floating objects), and React has the strongest animation tooling for that. The 2D city scene is built as inline SVG so it stays sharp, themeable, and animatable without a 3D engine.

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
- Highly interactive with constant gentle movement. Motion is core to the product, not an add-on.
- Real 3D (WebGL via React Three Fiber), like the Kora template. Changed from 2D-only on 2026-11-14. The renderer pauses off-screen, phones get a lighter scene, and reduced motion is respected.
- Open: section list (about, projects, experience, contact), domain, and the contact method.

## Brand Commitments

These are binding and come from the user's brief:

- **Vibe:** playful, cute, and highly interactive.
- **Theme:** San Francisco as atmosphere, not illustration: fog, glowing city lights, a hint of the bridge or hills in silhouette, warm-to-cool color shifts. No storybook drawings of landmarks. (A flat, pastel, card-based plan was rejected on 2026-11-14.)
- **Look:** full-screen immersive 3D scenes, one per section. Glossy, toy-like vinyl materials: soft gradients, specular highlights, glow and bloom, blur and depth, iridescent and refractive surfaces, subtle grain. Huge bold kinetic type. Rich saturated colors that shift between scenes, ending on a dark, glowing scene.
- **Mascot:** an original kawaii chibi of Ryan (Asian, black layered hair with pointed bangs and side locks, big low-set eyes, tiny mouth, blush, navy oversized hoodie with sleeves over the hands) as a glossy vinyl figure. Head about half the height. Built as its own component so a .glb model can replace it. preview.webp (an anime chibi illustration) is the style reference for its proportions and hair; do not copy it.
- **Reference:** the Kora template screenshots in the project root, for finish and feel: lit materials, scale, palette discipline, quiet chrome, constant motion. Kora is a paid template; do not copy its code, assets, or layout.

## Evidence on Hand

None in the project yet. There is no resume, project list, photos, links, or testimonials. Future work must not invent projects, employers, metrics, quotes, or contact details. Use clearly marked placeholders until Ryan provides the real content.

## Product Principles

1. **Memorable over exhaustive.** One delightful visit beats a complete record.
2. **Show, don't tell.** The craft of the site is the main proof. Text stays minimal.
3. **Play never blocks the point.** A visitor in a hurry must still find who Ryan is and how to reach him within seconds.
4. **Real content only.** Every claim about Ryan comes from Ryan.

## Accessibility & Inclusion

Constant motion and a custom cursor are central to the site, so `prefers-reduced-motion` must give a calm, fully usable version, and the native cursor and keyboard navigation must keep working. Target WCAG 2.2 AA.
