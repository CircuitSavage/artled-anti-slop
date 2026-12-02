# DESIGN.md: Tidewell

> Direction: authored by the artled example build for the Painted style, 2026-12-01. The brief (product, audience, bay, data source and palette anchors) came from the example owner; every other decision below is agent-picked and open to the owner's veto.

## 1. Product

- **What it is:** a surf forecast for one bay, Ericeira in Portugal, built on live Open-Meteo marine and wind data
- **For:** surfers who surf this one bay and want the day's windows, not a continent of numbers
- **The moment:** the visitor sees the live swell in the hero bar and believes the rest of the page is also real
- **Primary action:** open the app and read today's windows
- **Avoid looking like:** the generic surf-app template: purple gradient, sparkle icons, invented "10,000+ surfers" stats

## 2. Concept

**One line:** a surfer seen from behind on a cliff at dawn, watching long swell lines roll into a bay; the crests catch coral light so they read like lines on a chart
**Name of the direction:** "Dawn over the bay"
**Three adjectives:** calm, watchful, warm-cold
**Voice:** plain and specific, like a local describing the water. Never: "revolutionize", "seamless", "elevate", "unlock", "AI-powered", "game-changer".

## 3. Axes (1 to 3)

| Axis | Position | Because |
|---|---|---|
| Density | 1 | A consumer page that wants to be read in ten seconds |
| Warmth | 3 | Dawn light and coral carry the feeling; the copy stays plain |
| Formality | 1 | Surfers at dawn, not a boardroom |
| Energy | 3 | Launch page: one huge headline, one strong accent |
| Ornament | 1 | The painting is the ornament; the UI stays hairline and flat |
| Contrast | 2 | Deep ink ground, cream text, one coral accent |
| Rhythm | 3 | Asymmetric concept cards (7+5, 5+7), bands between sections |
| Motion | 2 | Parallax, section rise, one signature draw of the live swell |

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## 4. Type

- Display and UI: Plus Jakarta Sans, geometric display sans with tight tracking, because its round terminals sit calmly under a painterly sky. Hero h1 `clamp(2.9rem, 7.2vw, 6.8rem)`, weight 700, tracking -0.045em, line height 0.98.
- Numbers: JetBrains Mono, tabular figures, for every measurement on both pages.
- Body 1.0625rem, line height 1.6.

## 5. Colour (from the art)

Palette sampled from `media/hero-2560.webp`: deep sea ink, calm teal sky, coral crest light, pale gold horizon.

| Role | Hex | Use | Contrast on background |
|---|---|---|---|
| Background (dark) | `#0B1A22` | Page, dark theme | 14.78:1 with text |
| Surface | `#10242E` | Cards | 13.33:1 with text |
| Raised | `#163240` | Insets, chart ground | 11.20:1 with text |
| Text | `#FCE8C8` | Copy, dark theme | 14.78:1 on bg |
| Muted | `#A9BDC2` | Secondary text | 9.07:1 on bg, 6.87:1 on raised |
| Accent (fill and text) | `#FF8A65` | Buttons, chart line, kickers, focus ring | 7.66:1 on bg, 7.66:1 as fill with on-accent text |
| On-accent | `#0B1A22` | Text on accent fills | 7.66:1 |
| Teal (data role) | `#9ED9CF` | Live dot, logo tide line, sample-data label | 11.21:1 on bg |

Light theme (`[data-theme="light"]`, app only, U9): background `#F6EFE2`, surface `#FCF8EF`, raised `#EFE6D5`, text `#0B1A22` (15.50:1), muted `#52626B` (5.53:1), accent `#A63C15` (5.60:1 on bg, 6.04:1 on surface), link and focus `#1F6F78` (5.10:1). Every pair measured with `scripts/contrast-check.py`; all pass WCAG AA at normal size. Text over the paintings always sits on cream `#FCE8C8` over scrims of at least `rgba(11, 26, 34, .6)` behind the glyphs.

## 6. Shape and glass

Pills for buttons, the hero bar and the score chips; cards 20px; the dialog 20px. Glass (blur 14px) only on the site header after scroll, the hero bar and the cards and panels that sit on art; on the app, the top bar only. Ghost buttons over art carry their own 60% dark fill (PA6).

## 7. Layout

Max width 1200px (1360px for the header). Centred hero; live instrument as a 1.55:1 split; asymmetric concept cards; an art band with a glass feature list and a reading panel; centred FAQ; final art band with one call to action. App: painted banner 200px under a glass top bar, then windows grid, hourly table with chart, and the session log, following the U rules. Navigation: logo left, four links centre, one pill right; "Menu" disclosure under 900px.

## 8. Motion

| Animation | Purpose | Reduced motion |
|---|---|---|
| Art parallax, max 24px | Depth: the painting sits behind the words | Off |
| Sections rise 16px on entry | Pace on a long page | Static |
| Signature draw of the 48h swell line | Ties the painting to something true | Drawn instantly |
| Live values flash 600ms on change | Says "this just changed" | Value updates without the flash |
| Skeleton shimmer while loading | Says what is loading and where it will land | Static skeletons |

## 9. Media

Media Lock (used for the whole set):
```text
Style: painterly anime matte painting, cel-shaded clouds, soft brush texture, hand-painted film background
Palette: #0B1A22 dominant; #FF8A65 as the one strong colour (crest light); #FCE8C8 light source
Light: low dawn sun behind thin clouds, rim light on the water
People: only from behind or in silhouette
Keep clear: centre and upper centre calm open sky for the headline; bottom fifth darker
Never: neon, glowing particles, bokeh, lens flare, holograms, readable letters or text, logos, purple-blue gradients
Slot: hero 21:9 | hero 9:16 | band 21:9
```
Set: hero 21:9, hero 9:16, one band (the tide pool) at 21:9. Icons: Phosphor regular, one custom vector mark (tide line under a dawn sun). Files and job ids in `media/CREDITS.md`.

## 10. Never

Purple-to-blue gradients; sparkle, robot and lightning icons; Inter or system UI as the identity face; em dashes; invented stats, testimonials or "10,000+ surfers"; generic CTAs ("Get Started", "Learn More"); buzzwords; a second visual style on the page; faces turned to the camera; stock photos; glass on every card; fake accuracy percentages.

## 11. Claims

Every number on both pages is one of three things: live from the Open-Meteo Marine and Forecast APIs (height, period, direction, wind, the chart, the windows), a fixed parameter of the stated scoring rule (bands, threshold), or a clearly labelled sample (the three session-log rows). The only non-data numbers in copy are the rule's own parameters, which are product decisions, not measurements. No other claim is made.

## 12. Decisions

| Decision | Reason | Date |
|---|---|---|
| Painted style, not Instrument, for the site | The product's story is a place and a moment; the app borrows the palette and follows the U rules instead (SKILL.md step 2) | 2026-12-01 |
| Coral #FF8A65 as the only accent | The one strong colour in the painting's sky; PA4 | 2026-12-01 |
| Text #FCE8C8 instead of pure white | The painting's brightest light is warm; keeps the page inside the art's gamut | 2026-12-01 |
| Teal reserved for live-dot, logo and sample label | Data role only, so "live" and "sample" read as states, not decoration (Q7) | 2026-12-01 |
| Light theme exists only in the app | Q6: the site's identity is a dawn painting on a deep ground; U9 requires both themes in the app people work in | 2026-12-01 |
| Score rule fixed and stated in the UI | The best-hours claim must be checkable; a stated rule is a claim you can disagree with (C5) | 2026-12-01 |
| Session log ships as labelled fixed samples | No backend exists; honesty.md allows healthy showcase data with a visible label (H23) | 2026-12-01 |
