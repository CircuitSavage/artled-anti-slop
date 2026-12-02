# DESIGN.md: Ampline

> Direction: rewritten for the artled Poster example, 2026-12-01, by the agent from the repo's style file. Agent-picked details are open to the owner's veto. Ampline is a fictional product made to demonstrate artled; the grid data is real, from the Carbon Intensity API.

## 1. Product

- **What it is:** A site and app that tell GB households when grid electricity is cleanest, so big appliance runs can be moved into those windows.
- **For:** People in Great Britain who run a dishwasher, washing machine or EV charge and want to cut their carbon without thinking.
- **The moment:** "It is 143 gCO2/kWh right now and the cleanest window is 03:00 to 05:00" is on screen in ten seconds, under a gold-rayed sunrise. Hero headline: "The cleanest hours, tonight."
- **Primary action:** Open the app and check tonight's cleaner window.
- **Avoid looking like:** The green-energy category default (leaf sprigs, sage-and-cream, guilt copy) and the plain dashboard the owner rejected.

## 2. Concept

**One line:** An Art Deco travel lithograph of the product's world: gold rays from a sunrise behind wind turbines fan across a midnight sky while pylons carry the clean power inland to a town with lit windows.
**Name of the direction:** "Power lines at sunrise"
**Three adjectives:** confident, graphic, public-spirited
**Voice:** Plain and numerical, like a good timetable. Never: "revolutionary", "unlock", "journey", "smart" (as a filler word), "revolutionise", "seamless".

Style: **Poster** (`skills/artled/styles/poster/`), chosen by the example owner. Dials ENERGY 3 / RHYTHM 3 / MOTION 1.

## 3. Axes (1 to 3)

| Axis | Position | Because |
|---|---|---|
| Density | 1.5 | Consumer page reads in ten seconds; the app carries the density |
| Warmth | 1.5 | Gold rays warm the midnight, the copy stays plain |
| Formality | 2 | A confident timetable, not a bank |
| Energy | 3 | One huge headline in the calm sky, one strong gold |
| Ornament | 1 | The poster is the ornament; the UI stays hairline and geometric |
| Contrast | 2 | Midnight ground, cream text, gold accent measured on both surfaces |
| Rhythm | 3 | Asymmetric Deco cards (7+5, 5+7), art bands between sections |
| Motion | 1 | Rays rotate once, live values flash, sections rise 12px; nothing loops |

## 4. Type

- Display: **Josefin Sans** (variable, 300 to 700), used at 600 to 700 for headlines, a geometric Deco face with tall forms that stays legible at weight 600 (STYLE.md: Poiret One is too thin). Hero h1 `clamp(2.9rem, 6.8vw, 6.2rem)`, weight 700, tracking -0.035em, line height 0.98.
- Body and UI: **Public Sans** (variable, 300 to 800), a clean grotesk; body 1.0625rem / 1.6; app density text 0.8125 to 0.875rem.
- Data: **IBM Plex Mono** 400/500, tabular figures, for every number, axis and timestamp on both pages.
- Headlines in sentence case; the only letterspaced all-caps are the tiny mono kickers (0.68 to 0.74rem, 0.1em), which P3 allows for Deco lettering.

## 5. Colour (Poster tokens, measured with `scripts/contrast-check.py`)

| Role | Dark | On dark bg `#13161C` | Light (app) | On light bg `#F4E9D0` |
|---|---|---|---|---|
| Background (midnight / cream paper) | `#13161C` | - | `#F4E9D0` | - |
| Surface | `#1B1F27` | text 13.69:1 | `#FBF5E8` | text 16.67:1 |
| Raised | `#232935` | text 12.09:1 | `#EFE3C6` | text 14.21:1 |
| Text (cream / ink) | `#F4E9D0` | 15.02:1 | `#13161C` | 15.02:1 |
| Muted | `#B9B2A2` | 8.59:1 (7.83:1 surface, 6.91:1 raised) | `#4E4A42` | 7.31:1 (8.11:1 surface, 6.92:1 raised) |
| Gold (primary + live number) | `#E8B84A` | 9.82:1 (8.95:1 surface, 7.91:1 raised) | `#8A5F0A` | 4.68:1 (5.19:1 surface, 4.43:1 raised) |
| On-gold | `#13161C` | 9.82:1 on gold | `#FBF5E8` | 5.19:1 on gold |
| Signal red (one accent, errors, now marker) | `#F07055` | 6.17:1 bg, 5.62:1 surface | `#B3361F` | 5.03:1 bg, 5.58:1 surface |
| Direction up (data role) | `#6FBB8F` | 7.92:1 bg | `#1F6B48` | 5.35:1 bg, 5.94:1 surface |

**PO3 Gold is earned:** gold marks the primary buttons, the live gCO2/kWh number, the chart series, the current nav item and the focus ring. Body text is cream. Red is the error/now-marker accent only.

**Data roles: intensity index bands** (used only where the API's index is plotted; every band carries its word in the legend, tooltip and table, so colour is never the only channel). Bands are an ordered severity scale the API defines, so a multi-hue semantic ramp is correct here, not a categorical palette. Measured at 3:1 minimum against every surface they sit on (chart ground is `--surface`):

| Band | Dark `--band-*` | On `#1B1F27` | Light `--band-*` | On `#FBF5E8` | On `#F4E9D0` | On `#EFE3C6` |
|---|---|---|---|---|---|---|
| very low | `#3DD6B0` | 9.00:1 | `#0E7C66` | 4.72:1 | 4.25:1 | 4.02:1 |
| low | `#5BC9E8` | 8.62:1 | `#0B5C6E` | 6.98:1 | 6.29:1 | 5.95:1 |
| moderate | `#EFC24B` | 9.82:1 | `#7A6100` | 5.46:1 | 4.92:1 | 4.66:1 |
| high | `#FFA961` | 8.73:1 | `#A84B0C` | 5.26:1 | 4.74:1 | 4.48:1 |
| very high | `#FF8266` | 6.79:1 | `#B3361F` | 5.58:1 | 5.03:1 | 4.76:1 |

Rule: a band colour is a swatch or a chart mark, never body text; the index word prints beside it in text tokens.

**Text over art (H7, PO1, PA1):** the lightest pixel under each glyph block was measured on the actual WebP files with a per-pixel scrim simulation. Hero (desktop, 21:9): the headline block (x 15 to 60%, y 26 to 40%) sits left of the rays under a base linear scrim (midnight at 45% to 56%, rising to 88% by 90%) plus a radial ellipse (74% core at 38% x, 40% y, falling to 42%); worst pixel 6.49:1, sub-line 6.59:1, note 5.95:1. Mobile (9:16): linear midnight 78% to 62% by 42%, holding 66% to 78%, then solid; headline worst 7.33:1, sub 5.01:1, glass-bar zone 4.92:1, note 4.95:1; the glass bar also carries its own 86% midnight fill (10.02:1 over the brightest ray pixel). Estate band and final band: 90deg midnight 94% to 66% at 52%, to 30%; worst pixel 4.78:1 in the final-band text zone, 5.40:1 in the band list. App banner (estate crop, 190/160/150px): bottom fade midnight 50% to 94%; gold kicker worst 4.59:1, cream title 7.02:1, muted status 4.81:1. All pass 4.5:1.

## 6. Shape and glass (PO4)

One corner radius family: 6px on cards, buttons, inputs, chips, dialogs, the toast, table wrappers and swatches (swatch radius 2px reads as the same family at 12px size). One line weight: 1px borders; the Deco gold line sits at 25% opacity (STYLE.md Structure), a stronger 45% for interactive edges. No pills anywhere. Deco stepped dividers (three stacked 1px lines) separate sections. Glass (blur 14px): the site header after scroll, the hero live bar, and the two panels that sit on the estate art; on the app, the top bar only (P7). Ghost buttons over art carry their own 72% midnight fill.

## 7. Layout

Site max width 1200px (header 1360px). Hero: full-bleed poster, headline, sub, glass bar (live gCO2/kWh, index word, next cleaner window, primary CTA) and the fictional-product note, all left-aligned in the calm sky left of the rays. Then, each a different composition: the live forecast instrument (chart card 1.6:1 with a side panel), ideas as asymmetric Deco cards (7+5, 5+7), an art band (estate) with a glass frame holding the embedded dashboard (`app.html?embed=1`, "Sample household data" label) beside a glass feature list, a real specs table, real FAQ details, and a final art band with one primary CTA. Footer: logo, fictional note, two link columns.

App: glass top bar (theme toggle, account placeholder labelled), poster banner cut from the estate art (190px, 160px mobile, 150px embed), then the U-rule dashboard: sidenav with current item (Today, Forecast, Appliances, Settings), page head with the working 24h/48h period control and live dot, 12-column grid: metric tile (unit, period, comparison, window), forecast chart with tooltips and bands, generation mix ranked bars, appliance planner with "Sample data" (H23), sortable next-hours table; Forecast view keeps its own 48h chart with the window marked and the top-five windows table; Appliances view reuses the planner; Settings holds labelled placeholders. Dialog with focus trap, undo toast, embed mode. Under 1000px tiles stack; under 820px the nav becomes a labelled top menu bar with a bottom border marking the current item; under 480px labels collapse to icons where aria-labels keep names.

## 8. Motion (MOTION 1; every entry has a purpose; all off under reduced motion)

| Animation | Purpose | Reduced motion |
|---|---|---|
| Rays rotate 2 degrees once on load (900ms) | A sunrise, then stillness (PO6: the one ray moment) | Off; art static |
| Live values flash 600ms in the direction colour | Says "this changed" and which way | Value updates without the flash |
| Chart line draws once (400ms) | Orientation on first load | Drawn instantly |
| Sections rise 12px on entry | Pace on a long page | Static |
| Skeleton sweep while loading | Says what is loading and where it lands | Static skeletons |
| Header glass after 40px scroll | Readability once you leave the hero | Instant |

Nothing loops. No parallax (the poster is flat and graphic; parallax would fight the lithograph).

## 9. Media

Media Lock (used for the whole set):
```text
Style: Art Deco travel poster, 1930s lithograph: flat bold shapes, crisp geometric edges, print grain, radiating rays, stepped stylised clouds
Palette: deep midnight #13161C dominant; cream #F4E9D0; gold #E8B84A rays as the strong colour; one signal red accent (lighthouse)
Figures: none, or tiny silhouettes in the lit town
Keep clear: a calm dark area of sky left of centre for the headline, away from the brightest rays
Never: lettering, title bands, border text, readable letters or numbers, logos
Slot: hero 21:9 | hero 9:16 | band 21:9
```
Set: hero 21:9 (sunrise over turbines, pylons, town, lighthouse), hero 9:16 (same scene portrait for PA2), estate band 21:9 (terraced houses at dusk with glowing windows, EV at a charging post) used for the art band, the final CTA and the app banner. Icons: Phosphor regular (shared vendor copy, classes verified). Fonts: Josefin Sans, Public Sans, IBM Plex Mono from `examples/_shared/fonts/`. Files, model and job ids in `media/CREDITS.md`.

## 10. Never

- Neon synthwave grids; chrome gradients; all-caps paragraphs; thin hairline Deco fonts for body text; gold text on cream at small sizes (Poster never list).
- Rays behind every card (PO6); gold on anything that is not the primary action or the live number (PO3).
- Lettering baked into the art (PO2).
- Leaf sprigs, globe-as-decoration, "eco" greenwash styling.
- Invented users, savings percentages, testimonials or "trusted by" bars (the product is fictional and says so on every page).
- KPI tiles with fake trends, gauges, rainbow pies, icon-only nav.
- Em dashes, buzzwords, "Get Started", "Learn More".
- Colour-only meaning anywhere; the index always carries its word.
- Two visual styles on one page; the plain Instrument dashboard the owner rejected.

## 11. Claims

- gCO2/kWh, index, forecast, generation mix: live from api.carbonintensity.org.uk (National Energy System Operator), CC BY 4.0, linked and credited on every data view.
- Cleaner-window rule, 48h average, grams-saved figures: computed in-page from that live data, with the calculation stated where shown.
- Appliances, household, account: labelled sample data (H23).
- No other numbers appear.

## 12. Decisions

| Decision | Reason | Date |
|---|---|---|
| Poster style, estate band present | Owner directive: art-led like the painted example, in the Poster medium; all three artworks arrived | 2026-12-01 |
| Headline left of the rays with measured scrims | PO1: the thinnest-ray zone is x 20 to 72%, and only the base+radial scrim passes 4.5:1 at the worst pixel (6.49:1) | 2026-12-01 |
| Gold as the only accent, red for errors and the now marker | PO3 plus Q7: gold earns the primary action and the live number; red is the one signal | 2026-12-01 |
| Dark default, cream-paper light theme in the app | The poster is a midnight lithograph (Q6); U9 requires both themes, measured | 2026-12-01 |
| Light bands darkened one step (0B5C6E, 7A6100, A84B0C) | The Painted-era light band colours missed 3:1 on cream paper; each was tuned until every surface passed | 2026-12-01 |
| Rays rotate once, no parallax | STYLE.md motion list; a flat lithograph should not gain depth | 2026-12-01 |
| Keep the tested JS logic (amp.js, site.js, app.js) | The API plumbing, window rule, planner, sort, dialog and undo all passed their states; only the surface changed | 2026-12-01 |
| 2-hour lowest-average window, next 24h | Unchanged from the tested build; stable, explainable, stated next to the number | 2026-12-01 |
