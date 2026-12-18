---
name: رائد التميز للسيارات
description: Night forecourt of a Riyadh used-car lot; prices written in white marker on dark glass.
colors:
  night: "#0b0b0a"
  asphalt: "#141412"
  lift: "#1c1c19"
  chalk: "#f2eee6"
  mute: "#a7a194"
  marker-white: "#fbf8f1"
  gold: "#d4b06a"
  gold-hover: "#e2c27f"
  gold-deep: "#b88f45"
  ink: "#17120a"
  paint: "rgba(242,238,230,.16)"
  paint-faint: "rgba(242,238,230,.08)"
  canopy-light: "rgba(255,226,170,.16)"
  glass: "rgba(10,14,16,.58)"
typography:
  display:
    fontFamily: "Alexandria, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 1.36
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Alexandria, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 3.6vw, 2.8rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Alexandria, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.45
  body:
    fontFamily: "Alexandria, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Alexandria, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 600
  marker-numeral:
    fontFamily: "Marker, Marhey, cursive"
    fontSize: "clamp(2.6rem, 6.5vw, 5.2rem)"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  marker-words:
    fontFamily: "Marhey, cursive"
    fontSize: "clamp(0.9rem, 1.6vw, 1.1rem)"
    fontWeight: 600
rounded:
  glass: "10px"
  card: "12px"
  container: "14px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 4vw, 48px)"
  container: "1240px"
  section: "clamp(64px, 9vw, 120px)"
  stack: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "48px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.gold-hover}"
  button-line:
    backgroundColor: "rgba(11,11,10,.4)"
    textColor: "{colors.chalk}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "48px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.mute}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
  glass-strip:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.marker-white}"
    rounded: "{rounded.glass}"
    padding: ".4rem 1.4rem .6rem"
  car-photo:
    backgroundColor: "{colors.lift}"
    rounded: "{rounded.card}"
  round-control:
    backgroundColor: "transparent"
    textColor: "{colors.chalk}"
    size: "48px"
---

# Design System: رائد التميز للسيارات

## Overview

**Creative North Star: "The Night Forecourt"**

The page is a used-car lot after dark in حي القادسية: asphalt-black ground, warm canopy light falling in pools onto real car photos, and every price scrawled by hand in white marker on a dark strip of windscreen glass, slightly tilted. Set text is calm Alexandria; the hand belongs only to prices, savings and short notes. Gold, taken from the logo, is canopy warmth and the single action colour, nothing more.

Sections are divided like parking bays by dashed lot-paint hairlines. The page is Arabic, `dir="rtl"`, and all layout uses logical properties. Content renders fully without JavaScript; JS only adds depth, filtering and scroll fill.

**Key Characteristics:**
- Near-black warm ground with tonal steps, no light theme.
- Marker numerals (Permanent Marker) and Arabic hand words (Marhey) on tilted dark glass.
- Canopy light as radial warm gradients from the top of a surface.
- Dashed lot-paint lines as the divider language.
- Gold pills for the one primary action; everything else is outline or text.

## Colors

A warm-black night palette with one gold, used sparingly.

### Primary
- **Canopy Gold** (gold): primary buttons, focus ring, selection, savings in hand lettering, maker names, stars. `gold-hover` on primary hover; `gold-deep` is the logo's darker gold.

### Neutral
- **Forecourt Night** (night): page ground, header glass base, gradient fades at photo bottoms.
- **Asphalt** (asphalt): alternating bands (how-to-buy, finance) and resting budget lanes.
- **Lift** (lift): image placeholders behind car photos.
- **Chalk** (chalk): body text, outline-button hover border, selected chip.
- **Mute** (mute): secondary text, nav links at rest, meta lines.
- **Marker White** (marker-white): hand-written prices and numerals only; slightly warmer and brighter than chalk.
- **Ink** (ink): text on gold or chalk fills.
- **Lot Paint** (paint, paint-faint): hairline borders, dashed dividers, outline buttons.
- **Canopy Light** (canopy-light) and **Glass** (glass): the light pool and the windscreen strip.

### Named Rules
**The One Gold Rule.** Gold is canopy warmth and the single action colour. One gold button per cluster; never gold fills on cards, badges or section backgrounds.

**The Marker White Rule.** Marker White belongs to handwritten prices and numerals. Set text stays Chalk or Mute.

## Typography

**Display / Body Font:** Alexandria (400, 600, 800), self-hosted, Arabic and Latin subsets, fallback system-ui.
**Hand Fonts:** Permanent Marker as "Marker" for digits; Marhey 600 for Arabic hand words. Marker falls back to Marhey for any Arabic glyph.

**Character:** A clean geometric Arabic sans carries everything readable; the two marker faces are the salesman's pen on the glass.

### Hierarchy
- **Display** (800, clamp(2.6rem, 8vw, 6rem), 1.36): the sell band headline; finance headline uses clamp(2.4rem, 6vw, 4.6rem). Tall line-height keeps Arabic ascenders clear.
- **Headline** (800, clamp(1.7rem, 3.6vw, 2.8rem), 1.15, -0.01em): section titles; hero brand line clamp(2rem, 5vw, 3.6rem).
- **Title** (600, 1.05rem, 1.45): card titles, lane names, offer names.
- **Body** (400, 16px, 1.7): paragraphs at 40 to 52ch.
- **Label** (600, 0.9 to 0.95rem): buttons, nav, chips. No uppercase, no tracking (Arabic).
- **Marker Numeral** (400, up to 5.2rem, 1): prices, budget figures, step numbers; tabular numerals.
- **Marker Words** (Marhey 600): "شامل كل شي", savings, inspection notes, currency.

### Named Rules
**The Hand Only For Numbers Rule.** Marker and Marhey are for prices, numerals, savings and short notes. Headlines, body and buttons are always Alexandria.

## Layout

Single 1240px container with a fluid gutter (16 to 48px). Sections breathe at 56 to 120px vertical padding. The hero is a full-width stage `clamp(460px, 100svh - 210px, 760px)` tall where cars sit in depth. Stock is a 4 / 3 / 2 column grid (breaks at 1000px and 700px); offers 4 then 2 columns; finance and visit go two columns to one at 820px. Budget lanes are a flex row that widens the hovered lane (flex-grow 2.6) and becomes a horizontal snap scroller (62% columns) under 820px. Header is sticky at 64px; nav wraps to its own row under 640px. All controls are at least 40px, primary ones 48px.

## Elevation & Depth

Depth comes from light and distance, not shadow. Surfaces are flat tonal steps; warm radial gradients act as overhead light; photos fade into Night at their bottoms. In the hero, cars further back are translated, scaled down, dimmed and blurred (d1: 84% scale, 45% opacity, 2px blur; d2: 70%, 18%, 5px).

### Shadow Vocabulary
- **Glass edge** (`box-shadow: inset 0 0 0 1px rgba(255,255,255,.08)`): the inner rim on glass strips and price tags.
- **Tag drop** (`box-shadow: 0 20px 40px -24px #000`): soft fall under tilted price tags.
- **Marker glow** (`text-shadow: 0 0 1px rgba(255,255,255,.7), 0 2px 14px rgba(0,0,0,.5)`): ink bleed on marker prices over photos.

### Named Rules
**The Canopy Rule.** Light comes from above: radial warm gradients anchored at the top edge of the surface, never glows behind cards.

## Shapes

Pills (999px) for every button and chip; circles for icon controls (40 to 48px). Gently rounded rectangles for photos and tags (12px), glass strips 10px. Glass strips and price tags are tilted between -3deg and +1.2deg and straighten on hover. Borders are hairlines; dividers between list rows, lanes and sections are dashed, like painted bay lines. Section tops in Asphalt bands carry a dashed 2px paint stripe (56px dash, 16px gap).

## Components

### Buttons
- **Shape:** full pill (999px), 48px tall (40px small), 600 weight.
- **Primary:** Canopy Gold fill, Ink text; hover lightens to gold-hover; press scales to 0.97.
- **Line:** 1px Lot Paint border on translucent Night; hover border to Chalk.
- **Ghost:** text only, gold underline offset .4em.
- **Icons:** inline stroked SVG at 1.15em, 1.6 stroke.

### Chips
- **Style:** pill, 40px, 1px Lot Paint border, Mute text, horizontally scrolling row.
- **State:** selected fills Chalk with Ink text.

### Car Card
- **Photo:** 4:3, 12px radius, Lift placeholder, top darkening gradient; image scales 1.04 on hover.
- **Price:** marker numerals tilted -3deg at the photo's top start corner, Marhey currency.
- **Meta:** gold maker name, 600 title, mute tabular year and mileage, Marhey inspection note.
- **WhatsApp:** 40px circle at the top end corner on translucent Night; hover fills gold.
- **New flag:** small gold pill at the bottom end corner.

### Price Tag (offers)
Dark blue-black gradient card (#1b2023 to #101315), 12px, glass edge plus tag drop, alternately tilted; old price in Mute, new price in marker, saving in gold Marhey.

### Navigation
Sticky translucent Night bar with 12px backdrop blur and faint paint bottom border. Links Mute 600, hover Chalk; small gold WhatsApp pill at the end.

### Forecourt (signature)
Full-bleed car photo per bay, canopy light and a start-side dark gradient behind the copy, a tilted glass strip carrying the marker price that wipes in (clip-path, 1s) when the bay comes forward. Bays advance by round controls, swipe or a 6.5s timer that stops on hover, focus or reduced motion.

### Budget Lanes (signature)
Parking bays split by 2px dashed paint lines, each with a perspective-tilted marker figure; the active lane widens, lights its canopy pool and brings its photo to full colour.

## Do's and Don'ts

### Do:
- **Do** write prices and numerals in Marker on dark glass, tilted a few degrees, in Marker White.
- **Do** light surfaces from above with warm radial gradients (canopy-light).
- **Do** divide with dashed Lot Paint lines rather than boxes.
- **Do** use logical properties (inline-start/end) so the RTL layout holds.
- **Do** honour `prefers-reduced-motion`: no timer, no scroll fill, transitions near zero.
- **Do** keep all content readable with JavaScript off.

### Don't:
- **Don't** use gold as a fill for cards, badges or section bands (The One Gold Rule).
- **Don't** set headlines, body or buttons in Marker or Marhey.
- **Don't** add a light theme or white surfaces; the forecourt is always night.
- **Don't** use emoji or text glyphs as icons; icons are stroked inline SVG.
- **Don't** use gold badge tiles or glossy gradients for prices; a price is handwriting on glass.
