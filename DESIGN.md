# Design

World: **Fog Hour.** San Francisco as weather and light, with glossy vinyl toys floating in it.

The site is one full-screen scene per section. Each scene is a lit space: a deep atmospheric gradient, fog in several depths, one silhouette of the city's shape (a bridge tower, a hill line, a skyline), and glossy objects that catch light. The mascot is the hero object in every scene.

**Rendering (since 2026-11-14): real 3D** with React Three Fiber, drei and postprocessing. The hero is a WebGL scene: gradient sky dome, purple fog, bridge towers and cables in silhouette, a row of blooming city lights on the waterline, a reflective floor with contact shadows, glossy clearcoat letters ("ryan chian", pink-white with slight iridescence) standing behind the chibi character, and refractive glass bubbles. Lighting is a coral key low behind the subject, a purple rim from the left and a soft front fill, plus an environment generated locally from light panels (no HDR download). Bloom affects only real light sources (threshold 1.1). Text (subtitle, logo, scroll cue, the name heading for screen readers) stays HTML. Phones: no transmission, no reflector, DPR capped at 1.5, four bubbles, and the name stacks above the character's head. The 2D material recipes below described the earlier build and remain the colour and mood reference.

The reference for feel and finish is the Kora template (two screenshots in the project root). We match its finish: lit materials, one huge hero object, objects cropped by the frame, a strict palette per scene, tiny quiet interface. We do not copy its layout, letter treatment, mascot, grid floor, or assets.

## Rules

- Every section is a full-viewport scene. No cards on a page, no boxed sections, no illustrated vignettes.
- San Francisco is atmosphere. Fog, city glow, bridge and hill silhouettes, warm-to-cool light. No drawn landmarks with outlines and details, nothing flat or storybook.
- Every object is lit. Flat fills are not allowed on anything the eye lands on. Each object gets a body gradient, a specular highlight, a rim light from the scene's key glow, and a soft contact shadow or reflection.
- The interface is small and quiet so the scene can be loud.
- Text that people read is real HTML text. Drawings are `aria-hidden`.

## Scene palettes

Each scene sets the same tokens. The page blends between scenes as you scroll. Only `fog-hour` is built so far; the others are planned and may change when built.

| Token | fog-hour (hero) | golden-hour (bio) | bay-electric (projects) | mission-dusk (skills) | neon-fog (interests) | night (contact) |
|---|---|---|---|---|---|---|
| `--void-top` | `#0E0A26` | `#3A0F2E` | `#050B3D` | `#22062F` | `#041A22` | `#05040C` |
| `--void-bottom` | `#2A1A5E` | `#B8323C` | `#1631D6` | `#7A1A8C` | `#0B4A55` | `#120E2A` |
| `--glow` (key light) | `#FF7A4F` | `#FFB547` | `#3EE6E0` | `#FF3D9A` | `#7CFFCB` | `#FF8A3D` |
| `--glow-2` (fill light) | `#B98CFF` | `#FF5E7E` | `#9DB4FF` | `#8B5CFF` | `#B98CFF` | `#4FD8FF` |
| `--fog` | `#D9D2FF` | `#FFD9C2` | `#CFE6FF` | `#F2C9FF` | `#C9FFF0` | `#6F6A9E` |
| `--silhouette` | `#1A1240` | `#4A1530` | `#0A1466` | `#3A0B4A` | `#06303A` | `#0B0A1E` |
| `--ink` | `#FFF6EE` | `#FFF4E6` | `#F2F6FF` | `#FFF0FA` | `#ECFFF8` | `#FFF3E3` |

Constant across scenes:

| Token | Value | Use |
|---|---|---|
| `--bridge` | `#FF5A2C` | Bridge glow, aviation lights, the mascot's hoodie |
| `--skin` | `#FFD9BD` | Mascot skin base |
| `--skin-shade` | `#E9A884` | Mascot skin shadow |
| `--hair` | `#121019` | Mascot hair, glossy black vinyl |
| `--blush` | `#FF8FA3` | Cheeks |

## Materials

Each recipe is built from layered gradients and SVG filters.

- **Vinyl (mascot, toys).** Radial body gradient with its light point at the upper left and a shadow color pulled toward `--void-bottom`. A soft specular ellipse near the light (white, blurred, 60 to 85% opacity). A rim light on the side away from the key light, tinted `--glow`. Contact shadow is a blurred ellipse underneath.
- **Black vinyl (hair).** Near-black body with two sharp cool-white specular streaks and a faint `--glow-2` rim. Reads like a glossy figure, not a flat silhouette.
- **Puffy type.** Letters inflated with an SVG filter: the blurred alpha is the bump map, lavender-tinted diffuse light shades the curvature, a tight white specular (exponent 44) adds the shine, and a second coral specular light from low on the horizon rims the lower edges. A coral bloom drop-shadow sits under each letter. Rounded letterforms only. Each letter rests at a slight tilt and lift so the name never sits on one rigid line.
- **Pearl (floating orbs).** Several soft radial hue patches (lavender base, mint lower left, pink upper right, coral lower right) under a bright specular dot. Reads iridescent. No conic gradients; they show pie-slice seams.
- **Glass lens.** A circle with `backdrop-filter: blur saturate brightness`, a thin white border and an iridescent rim, so it refracts the fog behind it.
- **Depth of field.** At least one large foreground object is blurred (about 7px) and cropped by the frame; far objects get 2 to 3px of blur.
- **Fog.** Large blurred shapes in `--fog` at 8 to 35% opacity, in three depths that drift at different speeds.
- **Glow and bloom.** Key light is a huge blurred radial bloom of `--glow` near the horizon. Lights such as bridge aviation lamps get a small hot core plus a wide soft halo.
- **Water (reflective floor).** The lower part of the hero is the bay: a darker band where the mascot and lights reflect, flipped, blurred and faded, with thin horizontal sheen lines.
- **Grain.** A fixed full-screen noise layer (SVG `feTurbulence`) at about 6% opacity over everything, blended `overlay`. Removes the clean-vector look.
- **Vignette.** Radial darkening at the edges of every scene.

## Typography

| Role | Face | Setting |
|---|---|---|
| Display (puffy letters, name) | Fredoka 700 | Puffy letters at `min(16.5vw, 31svh)` on desktop, bleeding off both frame edges; two stacked lines at `min(33vw, 17svh)` on phones; lowercase |
| Interface labels | Figtree 600 | 11 to 13px, uppercase, letter-spacing `0.22em` |
| Body (later sections) | Figtree 400/500 | 16 to 18px, 1.55 line height, 60ch measure |

Both faces are self-hosted through `next/font`. Fredoka's round terminals are what make the inflation filter read as vinyl; a sharp face looks broken under it.

## Layout and chrome

- Scenes are `100svh` tall and full bleed. Objects may crop at the frame edges.
- The logo sits top left: a glossy orange vinyl coin with "rc".
- Top right: a 44px icon-only pause/play motion chip (accessible name "Pause motion", `aria-pressed`).
- Scene index dots are planned for the top right once a second scene exists.
- Hero: the subtitle sits on the horizon under "ryan" in tracked caps (14 to 19px). The mascot's reflection owns bottom centre, so the scroll cue sits bottom right. On phones the subtitle centres at the bottom and the scroll cue is dropped.
- The mascot's head overlaps only the inner edges of "n" and "c". Fully hiding them made the name read "ryar".
- Side gutter `clamp(16px, 4vw, 48px)`.

## Motion

- **Entrance (once per scene).** The fog lifts first, the key glow blooms in, then the puffy letters drop in one by one with a squash and bounce, then the mascot pops up with a stretch and settle. Exponential ease out, about 1.6s in total.
- **Idle.** Nothing in a scene is ever fully still. The mascot bobs and breathes, blinks every 2.5 to 5.5s at random, fog drifts, orbs float on slow loops, aviation lights pulse.
- **Scroll.** Layers move at different rates. The palette tokens blend toward the next scene. Hero letters lift and spread apart into the fog and blur out as you leave.
- **Cursor response.** The mascot's eyes and head follow the pointer. Puffy letters and orbs within range get pushed away and spring back. Everything uses springs, never linear tweens.
- **Click.** The mascot hops with a squash and stretch and gives off a few sparkles.

## Cursor

Pointer devices only (`(hover: hover) and (pointer: fine)`). Everyone else keeps the native cursor.

- Default: a small `--ink` dot plus a larger ring that trails behind on a spring.
- Interactive elements pull the ring toward their center (magnetic) and the ring grows to wrap them.
- Over the mascot the ring fills with `--blush` and shows a small heart.
- Pressing shrinks the ring briefly.

## Mascot

An original character of Ryan in the vinyl material: a big round head (about 60% of the figure's height), glossy black hair with a soft fringe and one cowlick, glossy black oval eyes with a white highlight, blush, a small smile, a rounded bean body in a `--bridge` orange hoodie, stubby arms and feet. Built as SVG so every part can animate on its own. It must look like a shiny toy, never flat clip art.

## Responsive and reduced motion

- Below 768px: fewer floating objects, two fog depths instead of three, no cursor follower, smaller bloom. Puffy letters stay huge and may crop.
- `prefers-reduced-motion: reduce`: no entrance animation, no parallax, no idle loops, no cursor effects. Scenes render at rest, fully visible, and palettes switch per scene.
- Text contrast is checked against every scene palette.
