---
name: Ryan Chian
description: One illustrated room, a balcony workspace over the San Francisco bay, that changes with the visitor's time of day.
colors:
  sunrise-zenith: "#563E8E"
  sunrise-sky-mid: "#6A4F9E"
  sunrise-horizon: "#AD76B9"
  sunrise-bay: "#9460A7"
  sunset-zenith: "#4A5FC0"
  sunset-sky-mid: "#5268C8"
  sunset-horizon: "#89A6F3"
  sunset-bay: "#A48BC9"
  night-zenith: "#0E1645"
  night-sky-mid: "#152058"
  night-horizon: "#192764"
  night-bay: "#353984"
  cream: "#FFF6EC"
  night-ink: "#141038"
  panel-ink: "#F4EFFF"
  panel-surface: "#1C164C"
  panel-edge: "#9687F0"
  label-paper: "#FBF7FF"
  spine-amber: "#E9A55C"
  spine-rose: "#E98DB5"
  spine-sage: "#80CBA4"
  spine-lilac: "#A99BE8"
typography:
  display:
    fontFamily: "Instrument Serif, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(4rem, 9.6vw, 8.5rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Instrument Serif, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(3rem, 7vw, 5.6rem)"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Instrument Serif, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.2rem, 4.4vw, 3.4rem)"
    fontWeight: 400
    lineHeight: 1.02
  subtitle:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "clamp(0.82rem, 1.15vw, 1.08rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0.01em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
rounded:
  tag: "999px"
  label: "12px"
  frame: "14px"
  panel: "28px"
spacing:
  gutter: "clamp(16px, 4vw, 48px)"
  panel-pad: "clamp(24px, 5vw, 56px)"
components:
  pill-nav:
    backgroundColor: "rgb(26 22 72 / 0.42)"
    textColor: "{colors.cream}"
    rounded: "{rounded.tag}"
    padding: "5px"
  nav-button:
    textColor: "{colors.cream}"
    rounded: "{rounded.tag}"
    height: "36px"
    padding: "0 14px"
  toggle-pressed:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.tag}"
    height: "36px"
  hover-label:
    backgroundColor: "{colors.label-paper}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.label}"
    padding: "6px 14px 7px"
  panel:
    backgroundColor: "{colors.panel-surface}"
    textColor: "{colors.panel-ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-pad}"
  back-button:
    backgroundColor: "rgb(20 16 60 / 0.8)"
    textColor: "{colors.panel-ink}"
    rounded: "{rounded.tag}"
    height: "40px"
    padding: "0 8px 0 16px"
  tag:
    textColor: "rgb(222 214 255 / 0.72)"
    rounded: "{rounded.tag}"
    padding: "5px 11px"
---

# Design System: Ryan Chian

## Overview

**Creative North Star: "Evening on the Balcony"**

The whole site is one room: a workspace with a desk, a laptop, a cup of matcha and a phone, a framed Curry jersey and a golf bag on the wall, a book stack on the cabinet, looking out through a wide window over the bay at the San Francisco skyline. Ryan's illustrations are the room. The code's job is to make it feel lived in: the water moves, the light changes, and the objects on the desk are how you find your way around. There is no page to scroll. Visitors explore the room, or use the small pill nav if they're in a hurry.

The room follows the visitor's clock. Mornings show the sunrise painting, afternoons and early evenings the sunset, and after 6pm the night, with the pendant lamp switched on over the desk. Everything that changes with the time (sky, water, cursor colors, the color wash on the balcony) crossfades over 1.6s. Nothing cuts.

Interface pieces stay small and quiet so the painting leads: a glass pill for the nav, cream paper labels with a little tail, and indigo panels that open over a dimmed, blurred room. The type pairs an elegant italic serif for names and titles with a mono for the one line of subject matter, and a plain sans for everything people read.

**Key Characteristics:**
- One full-screen illustrated scene, no scrolling layout
- Time of day drives the palette, the light and the motion
- The objects on the desk are the navigation
- Calm, constant motion: waves, drifting clouds, a swaying plant, a slow wave through the letters
- Quiet chrome: glass pill, paper labels, indigo panels

## Colors

The palette is sampled from the paintings and changes as a set with the time of day. `lib/scenes.ts` holds every per-scene value; `lib/theme-css.ts` turns them into CSS custom properties keyed on `html[data-time]` and registers the colors with `@property` so they interpolate.

### Primary (per time of day)
- **Sunrise sky** (#563E8E through #6A4F9E to #AD76B9) and **Sunrise bay** (#9460A7): lavender into rose, with a peach sun.
- **Sunset sky** (#4A5FC0 through #5268C8 to #89A6F3) and **Sunset bay** (#A48BC9): periwinkle into gold.
- **Night sky** (#0E1645 through #152058 to #192764) and **Night bay** (#353984): deep indigo, with a cream moon and warm window light.

Each scene also carries its own `glint` (sun or moon reflection), `ripple` (wave crests), `line` (outline color for drawn shapes), cloud colors, four `sparkle` colors for the cursor trail and petals, and a foreground `grade` and `tint`.

### Neutral
- **Cream** (#FFF6EC): the hero name, nav text, cursor dot. Always on the sky, never on white.
- **Night ink** (#141038): text on cream (pressed toggles, labels).
- **Panel surface** (#1C164C at 95%, gradient to #120E34) with **Panel ink** (#F4EFFF), muted text at 72% and faint at 45%, and a lavender **Panel edge** (#9687F0 at 50%).
- **Label paper** (#FBF7FF): hover labels.

### Accent
- **Spine colors** amber #E9A55C, rose #E98DB5, sage #80CBA4, lilac #A99BE8: book spines on the Writing shelf, nowhere else.

### Named Rules
**The Clock Rule.** Anything tied to the time of day reads its color from the theme variables (`--zenith`, `--sparkle-0`...). Never hardcode a sunrise color into a component that also shows at night.

**The Deep Sky Rule.** The sky painted above the skyline is deep at the top and holds `--sky-mid` behind the hero, then glows into the painting's own top-row color over the last stretch. Zenith and sky-mid must keep cream at 4.5:1 or better (a unit test checks this), which is what lets the name and subtitle stay cream at every time of day. Drawn clouds keep to lanes above the hero on wide screens and below it on phones.

**The Painting First Rule.** The illustrations are never recolored at the source. Grading happens with a CSS filter and a masked soft-light wash on top, both removable.

## Typography

**Display Font:** Instrument Serif (Georgia fallback), italic for the name and panel titles, upright for project and post titles
**Subtitle Font:** IBM Plex Mono
**Body Font:** Figtree

**Character:** a bookish italic serif that feels written by hand next to a typewriter-ish mono line. It suits a desk at dusk.

### Hierarchy
- **Display** (400 italic, clamp(4rem, 9.6vw, 8.5rem), 0.92): "Ryan Chian" only.
- **Headline** (400 italic, clamp(3rem, 7vw, 5.6rem), 1): panel titles.
- **Title** (400, clamp(2.2rem, 4.4vw, 3.4rem), 1.02): project names; post titles one step smaller.
- **Subtitle** (Plex Mono 400, clamp(0.82rem, 1.15vw, 1.08rem), 1.6): the line under the name.
- **Body** (Figtree 400, 1.1rem, 1.65, 46 to 62ch): panel copy.
- **Label** (Figtree 500, 12px, 0.14em, uppercase): panel eyebrows ("ON THE LAPTOP"), contact labels.

### Named Rules
**The Kinetic Name Rule.** On load the name flips in letter by letter on the X axis, sharpening from a blur, then the subtitle types in behind a caret that fades once it's done. Panel titles rise in. After any entrance a slow sine wave runs through the letters, letters within 140px of the pointer lift slightly, and a hovered letter lifts further. A visually hidden copy carries the text for screen readers.

## Layout

The scene is laid out on a **stage** with the foreground painting's proportions (1672 × 941). Every layer is placed in percent of the stage, so the skyline, water, lamp and clickable objects stay registered at any size. `--sw` (stage width) and `--sh` live on `.scene`.

- **Landscape:** the stage is 101vw wide and centred, never cropped sideways, because clickable objects sit at both edges (jersey and golf bag left, phone right). Extra height shows more room above: `roof.webp` continues the wall straight up and the ceiling along its slope. `--sw`, `--sh` and `--stage-top` live on `:root`.
- **Portrait:** the stage fills the height and is anchored right, so the screen crops around the desk, laptop, matcha and phone. The books are off screen, and the bottom nav covers Writing.
- **Skyline:** drawn 110% of stage width; every painting's waterline lands on the same line, 67.2% down the stage.
- **Hero:** inside the window, clear of the jersey: left `clamp(20px, 12.5vw, 260px)`, top `max(80px, 11vh, stage top + 3.5% of the room)`, so on tall screens it drops with the window. Phones: 20px / 72px, at most 52vw wide, clear of the lamp.
- **Room hint:** "Click around the room to explore" (Tap on touch screens), bottom centre over the wall below the window; on phones it follows the subtitle because the bottom holds the nav bar and the phone's label.
- **Chrome:** nav top right with an 18px top offset. On phones under 760px the section links become a full-width bar at the bottom.
- **Panels:** centered, max 1000px, `clamp(16px, 6vh, 72px)` from the top; 12px from the edges on phones.

## Elevation & Depth

Depth comes from layering and parallax, not shadows. Back to front: sky (static), then skyline with water (moves up to 16px with the pointer), then the balcony (5px). The hero moves 10px and 6px. Shadows are used only on floating chrome.

### Shadow Vocabulary
- **Label lift** (`0 8px 22px rgb(20 16 56 / 0.3)`): hover labels.
- **Panel float** (`0 30px 80px rgb(8 6 30 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.06)`): content panels.
- **Back ring** (`0 0 0 3px rgb(120 100 240 / 0.22)`): the back button's outer ring.

## Shapes

Round and soft. Pills (999px) for nav, toggles, tags and the back button; 12px for labels, with a 10px rotated-square tail that always points at its object; 14px image frames; 28px panels (22px on phones). Borders are 1 to 1.5px lavender lines, never heavy.

## Components

### Pill nav
Glass: `rgb(26 22 72 / 0.42)`, 1px cream border at 22%, `backdrop-filter: blur(14px) saturate(1.2)`, 6px padding. Section names (Projects, Writing, Interests, About, Contact) are set in the hero's Instrument Serif italic at 22px in 46px pills (17px and 44px on phones). The time toggle uses 46px buttons with 22px icons; "Auto" is IBM Plex Mono 12px uppercase with 0.12em tracking, like the subtitle. Toggles use `aria-pressed`. A pressed toggle turns cream with night-ink text. In Auto, the painting the clock picked shows a small dot. The nav fades out while a panel is open.

### Clickable objects
Real `<button>`s over the jersey and golf clubs (Interests, opening at basketball or golf), books (Writing), laptop (Projects), matcha (About) and phone (Contact), measured on `foreground2.png` and cut so they never overlap and are at least 44px on the smallest stage. Hover or focus brightens a feathered crop of the painting (`brightness(1.32) saturate(1.12)`, radial mask) over a soft halo in `--sparkle-0`. On touch screens the labels stay up. On a first visit with a mouse, all labels show for 3.6s after a 3.2s delay.

### Hover labels
Cream paper, "Laptop · Projects" with the object name in serif italic. `lib/hotspots.ts` `placeLabels` keeps them on screen and apart: centered first, nudged sideways while each still sits over its object, otherwise stepped further from it.

### Zoom and panels
Clicking an object (or a nav link) scales the room 1.45× toward that object over 0.85s and drifts it toward the center, clamped so the room's edge never shows. The panel is a native modal `<dialog>` over a scrim (`rgb(12 10 40 / 0.5)`, blur 10px). It rises in after 0.34s. Esc, the back button or a click outside goes back, and focus returns to the opener. Each panel has an uppercase eyebrow, a kinetic italic title and "← Back to the room [Esc]".
- **Projects:** alternating two-column entries: meta line, title, one-liner, description, tags, 16:10 image frame.
- **Writing:** colored spines on a shelf with a 10px ledge (#40368F, 3px radius), one blank spine for the next post, then a list of title, date and summary.
- **Interests:** basketball and golf entries; the object that opened it scrolls its entry into view and tints its title.
- **About / Contact:** a short prose column (About has no eyebrow), and label/value rows.

### Cursor
A small glowing four-point star in `--sparkle-*` colours that turns slowly and sits exactly on the pointer, trailing tiny soft sparkles. Over a clickable object a 108px ring opens with the object's name inside in serif italic; over buttons and links the ring snaps to them magnetically (up to 150px); a click throws a small burst. The system cursor is hidden on every element as soon as the cursor mounts, on mouse and trackpad only. Reduced motion keeps the star and ring but drops the trail and burst. The layer is a `popover="manual"` so it stays above the open dialog.

## Do's and Don'ts

### Do:
- **Do** place anything on the balcony in foreground pixels and convert with `toStagePercent`.
- **Do** read time-of-day colors from the theme variables, and add new ones to `THEME_VARS`.
- **Do** keep every new animation pausable: add the `anim` class to CSS loops, check `isMotionOn` in script loops, and redraw a still frame when motion is off.
- **Do** keep panel copy in `lib/content.ts`, and pass links through `safeHref`.

### Don't:
- **Don't** redraw, recolor or crop the illustrations at the source. Regenerate derived layers with `node scripts/build-scene.mjs`.
- **Don't** let hover zones overlap or labels cover each other. Extend the unit tests when adding an object.
- **Don't** add copy about Ryan that he hasn't provided. Placeholders stay clearly marked.
- **Don't** cut between times of day. Everything crossfades.
