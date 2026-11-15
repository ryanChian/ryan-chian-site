# Design

World: **Painted Bay.** Ryan's own illustrations: one San Francisco skyline (Bay Bridge, Salesforce Tower, Transamerica, the bay) painted at sunrise, sunset and night, and a kawaii chibi mascot in a navy suit. The site is these paintings brought to life. It is 2D. There is no WebGL.

## Rules

- The illustrations are the source of truth. Use them as delivered (compressed to WebP in `public/scenes/`, originals in `assets/`). Never redraw, recolor, filter or crop the character.
- Anything drawn in code has to look like it belongs in the paintings: soft pastel fills, round shapes, and a thin outline in the scene's `outline` color. No glossy 3D, no gradients-for-gradients'-sake, no hard shadows.
- Every section is a full-viewport scene over the painted skyline. The skyline is anchored to the bottom; the sky above it is a gradient from `zenith` down to the painting's own top-row color, so there is no seam.
- The interface is small, round and cream with a dark outline, like a sticker on the painting.
- Text that people read is real HTML. Decorative layers are `aria-hidden`.

## Scenes and palette

All colors are sampled from the paintings. Each section is bound to one backdrop, and the backdrops crossfade as you scroll: sunrise (hero, bio), sunset (projects, skills, interests), night (contact). The full values live in `lib/scenes.ts`.

| Token | sunrise | sunset | night | Use |
|---|---|---|---|---|
| `zenith` | `#9675C3` | `#6C8BE6` | `#111A4C` | Top of the sky |
| `imageTop` | `#AC77BB` | `#8AA5F3` | `#1B2865` | Where the sky meets the painting |
| `ink` | `#FFF4E6` | `#FFF6EA` | `#FBE7D8` | Display letters, chips |
| `outline` | `#352171` | `#362E6F` | `#08071A` | Letter outlines, drawn shapes, body text on light skies |
| `cloudTop` / `cloudBottom` | `#FFDCC0` / `#F9A2B3` | `#FFF1DC` / `#E8C2DE` | `#6E66BC` / `#47439A` | Drawn clouds |
| `sparkle` | sun, pink, peach, cream | gold, rose, cream, lilac | cream, gold, periwinkle, white | Floating bits, cursor trail, click bursts |

Constant: `--ink-deep #24145A` (subtitle and body text on sunrise), `--water #9761A2` (page background under the bay).

## Typography

| Role | Face | Setting |
|---|---|---|
| Display (name, section headings) | Fredoka 700 | Cream fill, thick `outline`-colored stroke and a soft drop, so the letters look like the painting's outlined shapes. Name is `clamp(3.6rem, 10.4vw, 10rem)` on desktop and stacks on two lines on phones. |
| Subtitle | Fredoka 600 | `--ink-deep`, `clamp(1.25rem, 2.1vw, 1.95rem)` |
| Interface and body | Figtree 400 to 600 | 16 to 18px body, 1.55 line height, 60ch measure |

Both are self-hosted with `next/font`.

## Motion

- **Kinetic type.** Letters are split by grapheme. On load they rise in with a stagger (name 60ms per letter, subtitle 18ms). After that a slow sine wave runs through them, the whole line shifts slightly with the cursor (name 18px, subtitle 9px), and a hovered letter pops up and tilts. Section headings use the same component.
- **Backdrop.** Opacity crossfade between paintings driven by scroll. Overlays sit on top at their own parallax rates: drifting outlined clouds, birds crossing, shimmer lines on the water, and at night windows switching on, twinkling stars and bridge lights.
- **Floating bits.** Small sparkles and clouds drift on loops and are pushed away from the cursor (170px radius) then ease back.
- **Mascot.** Idle bob, squash-and-stretch breathing and a slight sway, all at once and never in sync. Blinks every 2.5 to 5.5s (20% chance of a double blink) using drawn eyelids in his skin tone and outline. Leans up to 4.5° and shifts up to 14px toward the cursor on a spring. Each section has its own pose (position, scale, flip, tilt) in `lib/poses.ts`, and he springs between them as you scroll.
- Everything moves on springs or eased loops. Nothing is linear.

## Cursor

Fine pointers with hover only. Touch keeps the native cursor.

- A glowing cream dot plus a 34px ring that trails it on a spring.
- A sparkle trail in the current scene's `sparkle` colors, one particle every 16px of travel, capped at 140 particles.
- Links and buttons pull the ring toward their center and it grows to wrap them.
- Over project cards the ring expands to 92px with a small label ("view").
- Clicking throws a burst of 12 sparkles.

## Layout and chrome

- Top left: a cream "rc" chip. Top right: a 44px pause/play chip (accessible name "Pause motion", `aria-pressed`).
- Hero: name and subtitle top left on desktop, centered on phones; the mascot stands on the skyline at the right.
- Side gutter `clamp(16px, 4vw, 48px)`.

## Responsive and reduced motion

- Phones: fewer floating bits and overlays, no cursor, a smaller wave, the mascot a little smaller.
- `prefers-reduced-motion: reduce`, or the pause chip: no entrance, no wave, no parallax, no idle loops and no cursor effects. Scenes render at rest and backdrops switch without a long fade.
- Text contrast is checked against every backdrop.
