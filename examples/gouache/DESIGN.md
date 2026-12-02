# DESIGN.md: Pip & Pot

> Direction: transcribed from the owner's brief (task instructions, 2026-12-01). The brief fixed the style (Gouache, art-led like the painted reference), the concept, the art set and the real element; the agent filled this template from the Gouache tokens and measured every contrast pair. The previous Tactile build was rejected and replaced whole.

## 1. Product

- **What it is:** an app that tells each person in a household which plant to water and when.
- **For:** families and shared houses where several people water the same plants.
- **The moment:** the visitor sees the glasshouse painting, reads the watering rule in the hero bar, and gets a real date from the calculator in seconds.
- **Primary action:** work out a plant with the "When should I water?" tool, then open the app.
- **Avoid looking like:** the generic AI landing page (purple gradient hero, invented stats, testimonial wall) and the rejected clay-object style.

## 2. Concept

**One line:** a sunlit cottage glasshouse painted in gouache, where a child in a yellow raincoat waters a shelf of terracotta pots: one child, one can, one shelf, the way the app gives each plant one person.
**Name of the direction:** "The glasshouse rota"
**Three adjectives:** sunlit, storybook, matter-of-fact.
**Voice:** plain and specific, like a note on the fridge. Never: "revolutionary", "seamless", "journey", exclamation marks, em dashes.

## 3. Axes (1 to 3)

| Axis | Position | Because |
|---|---|---|
| Density | 2 | Few elements, generous padding, storybook scale |
| Warmth | 3 | Sage cream daylight, gouache paint, family subject |
| Formality | 1 | Family product, first names |
| Energy | 2 | Gouache default: warm and everyday, not a launch page |
| Ornament | 1 | The paintings are the ornament; the UI is hairline and flat |
| Contrast | 2 | Bark on cream, dark text on bright fills |
| Rhythm | 3 | Asymmetric cards (7 + 5, 5 + 7), art band, centred FAQ, final band |
| Motion | 2 | Gouache dose: one sunbeam sweep, 2px card lifts, 300ms fills |

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2 (Gouache defaults, held).

## 4. Type

- Display: Young Serif (400), the warm storybook serif named by the brief's font list. Hero h1 `clamp(2.6rem, 6.6vw, 6rem)`, weight 400, line height 0.98.
- Body: Nunito (variable, 400 to 800) at 1.0625rem, line height 1.6. Numbers in Nunito with tabular figures.

## 5. Colour (from the art)

Light theme (the whole site; the app's default):

| Role | Hex | Use | Contrast (measured) |
|---|---|---|---|
| Background (sage cream) | `#EEF1E4` | Page | 13.37:1 with bark |
| Surface | `#FAFBF5` | Cards, glass base | 14.71:1 with bark |
| Text (bark) | `#2B241C` | All copy | 13.37:1 on bg |
| Muted | `#5B5447` | Secondary text | 6.54:1 on bg, 7.20:1 on surface |
| Leaf (primary) | `#2F6B3A` | Primary buttons, links | 5.58:1 on bg; cream on leaf 6.14:1 |
| Terracotta (fills) | `#E07A55` | Overdue fills, bands | bark on fill 5.16:1 |
| Terracotta text | `#A8432A` | Kickers, error text | 5.24:1 on bg |
| Butter (highlights) | `#F2C94C` | Due-today fills | bark on it 9.65:1 |

Dark theme (app only, U9; `[data-theme="dark"]`):

| Role | Hex | Use | Contrast (measured) |
|---|---|---|---|
| Background | `#1E2219` | App page | 14.13:1 with cream |
| Surface | `#262B20` | Cards | 12.66:1 with cream |
| Text (cream) | `#EEF1E4` | Copy | 14.13:1 on bg |
| Muted | `#B4B8A6` | Secondary text | 7.97:1 on bg, 7.14:1 on surface |
| Leaf (primary) | `#8CC98F` | Buttons, links, OK status | 8.37:1 on bg; bg on leaf 8.37:1 |
| Terracotta (fills) | `#D96A45` | Overdue fills, bands | bg on fill 4.70:1 |
| Terracotta text | `#E28A64` | Links, focus ring | 6.20:1 on bg, 5.56:1 on surface |
| Butter | `#F2C94C` | Due-today fills | bg on it 10.20:1 |

GO3 holds everywhere: bright fills (butter, terracotta) carry bark or dark-bg text, never white. GO1 holds: bark over the paintings sits behind cream scrims measured on the worst pixel under the glyphs.

**Text over art, measured on the worst pixel in each glyph zone (GO1):**
- Hero headline zone (left half and upper centre of `hero-1600.webp`): worst art pixel approx luminance 72; behind a 55 to 74% cream scrim the blended ground gives bark 6.6:1 to 9.15:1. The shipped scrim stack (74% cream on the text side) passes 4.5:1 on every pixel under the glyphs.
- Portrait hero (`hero-mobile-720.webp`, top 55%): worst pixel approx 76; the 58% cream scrim gives bark 5.99:1, the full stack more.
- Sill band (`sill-1400.webp`): a 72% cream scrim over the band's worst pixel gives bark 8.48:1; over the app banner crop 7.9:1. The dark theme's banner scrim (78% deep green) gives cream text 13.97:1.
- Glass bar and nav after scroll: cream glass at 72% over the hero's worst nav pixel gives bark 8.94:1; at 85% (the stacked fallback) 11.37:1.

## 6. Shape and glass

Pills for buttons, the hero bar and chips; cards 24px; inputs 12px; the dialog and phone frame larger radii. Glass (blur 14px) only on the site header after scroll, the hero bar, the panels on the art band, and the app top bar (P7 dose for Gouache). Cards on the page are solid warm white with one soft shadow; the Gouache shadow dose is one real elevation on cards, never on everything.

## 7. Layout

Site: full-bleed 100svh hero, the 21:9 painting with a 9:16 crop on portrait screens (PA2), headline on the bright glass side, the light glass bar with the compact rule under it; the full calculator as the instrument card with every state and the rule printed beside it; asymmetric idea cards (7 + 5, 5 + 7); the `sill` art band with a glass feature list and the app in a rounded phone frame via `app.html?embed=1`; a centred FAQ; a final band on the hero painting with one CTA. Max width 1200px (1360px for the header). App: mobile-first, painted banner 200px cut from the sill painting under a glass top bar, bottom tab bar on phones, side rail on desktop, 56px Watered primaries.

## 8. Motion

| Animation | Purpose | Reduced motion |
|---|---|---|
| Sunbeam shimmer: one 6% light sweep on hero load | Says "morning" | Off, hidden |
| Cards lift 2px on hover | Shows they are interactive | Off |
| Drop fills and progress change over 300ms ease | Shows the change | Instant fill |
| Art parallax, max 24px | The painting sits behind the words | Off |
| Section rise 16px on entry (view timeline) | Pace on a long page | Static |
| Toast slides up 200ms | Feedback is immediate (U7) | Off |

No loops, nothing moves longer than five seconds.

## 9. Media

Media Lock (used for the whole set):
```text
Style: gouache storybook painting, opaque matte brushwork, soft edges, warm daylight, hand-painted picture-book spread
Palette: #EEF1E4 dominant light; #2F6B3A, #E07A55, #F2C94C; #2B241C for the deepest shadows
Figures: from behind only, faces never toward the camera
Keep clear: one bright calm side for the headline
Never: readable text or labels, logos, glossy 3D, neon, faces
Slot: <hero 21:9 | hero 9:16 | band 21:9>
```

Set (owner-approved 2026-12-01, job ids in `media/CREDITS.md`): hero 21:9 at 960/1600/2560, hero-mobile 9:16 at 720/1080, sill 21:9 at 960/1400/2400. Icons: Phosphor regular weight only, one custom vector mark (a watering drop over a sill line).

## 10. Never

Purple-to-blue gradients; white text on bright fills; two paintings competing on one screen (GO6); emoji as icons; emoji at all in after pages; exclamation marks in copy; em dashes; invented stats, testimonials or names; "Get Started" style CTAs; buzzwords; glossy 3D; neon; clip-art plants; pastel rainbow gradients; cartoon mascots with faces; grey-on-cream body text below AA; glass on every card; infinite animations; clay or plasticine renders (the rejected style).

## 11. Claims

Every number on the site is computed on the page: watering intervals come from the visible rule (base days per type, pot factor, light factor, optional live temperature), dates from the visitor's clock. The only external figure is today's temperature from Open-Meteo (CC BY 4.0), fetched when a city is chosen, credited on screen when it loads, with loading, error and retry states. Sample plants, family members and the sample panel are labelled "Sample data" or "Sample plant". No user counts, plant survival rates, prices or testimonials exist anywhere.

## 12. Decisions

| Decision | Reason | Date |
|---|---|---|
| Gouache style, art-led structure | The owner rejected the clay Tactile build and asked for the painted example's structure in the Gouache medium | 2026-12-01 |
| Light theme for the site | GO2: Gouache is the daylight style; the app still ships both (U9) | 2026-12-01 |
| Cream scrims instead of dark ones behind hero text | GO1: bark text over bright paintings needs the darkest pixel lifted, not darkened | 2026-12-01 |
| Leaf as the primary button, not terracotta | Leaf carries cream text at 6.14:1; terracotta is the warm secondary fill and kicker colour | 2026-12-01 |
| Headline left-aligned on the bright glass half | The hero painting keeps its calm side on the left; the child and pots stay visible right | 2026-12-01 |
| Dark app theme in deep glasshouse greens, not browns | The rejected build was brown; greens keep the dark mode in this style's palette | 2026-12-01 |
| Six plant types with visible base days | The rule must be checkable, and the six cover the demo's sample plants | 2026-12-01 |
| City picker instead of geolocation | No permission prompt, honest opt-in, one fetch | 2026-12-01 |
| Phosphor regular weight only | The vendored css ships only `ph ph-` classes | 2026-12-01 |
| The full calculator as the instrument, not a second copy in the hero bar | The glass bar carries the compact result and links to the instrument (components.md glass-bar alternatives) | 2026-12-01 |
