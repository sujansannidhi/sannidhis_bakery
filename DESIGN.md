# Design — "royal homemade" (2026 remodel)

This replaces the earlier "display case" plan. Read PRODUCT.md first.

## The read

A home bakery's inquiry site for Frisco families, in the visual language of a
celebration invitation: a crest, a deep currant ground, thin gold keylines and
cream paper. Regal in its dress, plain and warm in its words.

## Color

Tokens are in `src/app/globals.css`.

| Token | Value | Role |
| --- | --- | --- |
| `--currant` | `#6E1F32` | Primary. Bands, buttons, prices, headings on paper |
| `--currant-deep` | darker currant | Hero ground, footer, top strip |
| `--gold` | `#C08A2E` | Hairlines, keylines, the ornament. **Never text** |
| `--paper` | `#FCFAF6` | Page background |
| `--shelf` | `#F2EDE6` | Alternate section background, quiet panels |
| `--ink` | `#2A211D` | Body text |
| `--stone` | muted ink | Secondary text |

Gold fails contrast as text on both paper and currant, which is why it is only
ever a line.

## Type

- **Fraunces** (variable, self-hosted) for headings, prices and names. Soft
  axis up, wonk off.
- **Schibsted Grotesk** (variable, self-hosted) for everything else.
- No monospace and no tracked uppercase labels on the public site. Labels are
  sentence case in the body face at medium weight.
- Body text is never below 15px. Measure stays under about 70 characters.

## The parts

- **Top strip.** The promise line, on deep currant, on every page.
- **Crest.** An "S" under a three-point crown in a gold ring
  (`src/components/Crest.tsx`). The `mark` is the header logo. The `seal`
  adds lettering around the ring and sits in the footer and closing bands.
- **Ornament.** A gold rule broken by a small lozenge. Opens a section.
- **Bands.** `.band` (currant) and `.band--deep`. Page heads and closing
  bands carry an inset gold keyline.
- **Keyline frames.** Important photos sit inside a 1px gold line offset from
  the image: the hero arch, the kitchen photo.
- **Buttons.** Square-ish, currant, with an inner gold keyline. On currant the
  button turns paper. One primary action per screen: Request a cake.
- **Sticky bar.** On phones, a Request a cake bar is fixed to the bottom of
  every page except the form itself. It hides while a page's own main button
  is on screen.
- **Cake glyphs.** Line drawings of each size, drawn to scale with each other
  (`CakeGlyph.tsx`). Used where sizes are compared.

## The hero

A currant ground with the headline, one button, and the cake in a gold arch.
The arch holds a photo. If `public/models/cake.glb` exists, a 3D cake fades
in over the photo, the hero becomes about 1.5 screens tall, and the cake turns,
lifts and comes closer as the page scrolls. The photo is the largest paint and
loads first. three.js and the model are downloaded on the visitor's first
touch, scroll or pointer move, and never for visitors who ask for reduced
motion or have no WebGL. The model itself is built by
`scripts/build-cake-model.mjs` (about 460 KB, Meshopt compressed).

## Motion

Short and quiet. A one-time rise on the hero text, scroll reveals on sections,
150–200ms state changes on controls. Everything is off under
`prefers-reduced-motion`. The LCP image is never animated.

## Photos

Only the bakery's own. They are phone photos in many shapes, so the gallery is
a column layout that keeps each photo's own proportions, and home page crops
use a per-photo focal point.

## Never

- Gold as text. A third accent color. Gradients as decoration.
- Stock or AI images. Invented reviews, logos or numbers.
- Monospace labels, tracked uppercase eyebrows, emoji as icons.
- Cards inside cards. Shadows for depth (lines do that job here).
- A second competing call to action beside Request a cake.
- Prices or policy typed into a page. They come from `site.json`.

## Measured (Lighthouse mobile, production build, local)

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 91 | 100 | 100 | 100 |
| Gallery | 90 | 100 | 100 | 100 |
| Pricing | 94 | 100 | 100 | 100 |
| Request a cake | 94 | 100 | 100 | 100 |
| Our story | 95 | 100 | 100 | 100 |
| Contact & FAQ | 96 | 100 | 100 | 100 |

Home and gallery sit close to the 90 line. Adding heavy things above the fold
on either will push them under it.
