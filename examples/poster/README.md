# Poster example: Ampline

Ampline is a fictional home energy product for Great Britain: it shows the live carbon
intensity of the GB grid (grams of CO2 per kWh) and finds the next cleaner window for
running big appliances. The product is fictional and labelled so near the hero and in
the footer of every page; the grid data is real and live, from the National Energy
System Operator's Carbon Intensity API (CC BY 4.0).

This example demonstrates the artled **Poster** style: an Art Deco travel lithograph,
dark midnight and gold. The site opens on a full-bleed poster of the product's meaning
(gold rays from a sunrise behind wind turbines, pylons carrying the power inland to a
town with lit windows), with the headline in the calm sky left of the rays, a glass bar
carrying the live number, asymmetric Deco cards, an art band with the embedded
dashboard, and a final band on art. The app follows the same tokens in both themes.

## What is in this folder

| Path | What it is |
|---|---|
| `after/` | The site (`index.html`) and app (`app.html`) built to the artled rulebook |
| `before/` | The same product built the way an unguided AI agent typically builds it (not artled, the anti-example) |
| `media/` | The three generated posters, with `CREDITS.md` listing model, quality and job ids |
| `DESIGN.md` | The direction record for Ampline, with measured contrast in both themes |

Start with `before/index.html`, read the fixed banner, then open `after/index.html`
and compare. The before pages carry the generic AI-agent look: Inter, a purple-to-blue
gradient hero, invented stats and testimonials, a neon dashboard with fake KPI tiles.
Everything on them is invented on purpose, and the banner says so.

## How to open it

Any static server from the repository root, so the shared fonts and icon font resolve:

```
npx serve .
```

Then open:

- `http://localhost:3000/examples/poster/after/` (the site)
- `http://localhost:3000/examples/poster/after/app.html` (the app)

Open over HTTP (not file://) so the browser lets the pages fetch the Carbon Intensity
API. The `?v=2` query strings on CSS, JS and image URLs are cache-busting versions (Q14).

The dashboard embeds itself on the site (`app.html?embed=1`) as a live preview with a
visible "Sample household data" label.

## Live data

All figures come from one public source, fetched in the browser, no key, CORS open:

- `https://api.carbonintensity.org.uk/intensity` - current half-hour: `forecast`,
  `actual`, `index` (one of: very low, low, moderate, high, very high).
- `https://api.carbonintensity.org.uk/intensity/{from}/fw48h` - half-hourly forecast
  for the next 48 hours (asked from 3 hours in the past so the current period is inside
  the series).
- `https://api.carbonintensity.org.uk/generation` - the current generation mix by fuel,
  `generationmix[].perc` in percent.

Every view has loading, error and retry states (H9, H25). A failed request never
renders as zero or empty. The pages poll every 10 minutes; the data itself changes
every 30 minutes. Polling pauses while the tab is hidden.

## The two calculations, stated on screen

**Cleaner window rule:** the lowest-average 2-hour window in the next 24 hours of the
forecast. Half-hour periods are grouped into consecutive runs of four and averaged.
Stated next to the number everywhere it appears.

**Grams saved:** (intensity at the usual start time − the window's average intensity) ×
kWh per run. Intensity is the actual where published, the forecast otherwise. If the
grid is already clean, the saving is zero and the planner says so. The appliance kWh
figures are sample data, labelled where they appear.

## Rules this example demonstrates

- Poster style rules PO1 to PO6: the headline measured on the lightest pixel under the
  glyphs (6.49:1 worst on desktop, 7.33:1 on mobile); no lettering in the art; gold only
  on the primary action and the live number; one 6px radius family and one 1px line
  weight; big numbers keep unit, period and comparison; one sunrise moment.
- Shared art-led structure (PA1, PA2): portrait screens load the 9:16 poster with the
  text in the dark sky; scrims measured per pixel, never lightened text shadows.
- Product UI rules U1 to U12: marked nav, tables over cards, sortable headers with
  direction shown, charts with units, bands and a now marker, immediate feedback with
  undo, teaching empty states, both themes measured, context on every number,
  focus-trapped dialog.
- Hard rules: honest copy (no invented stats, no testimonials), real FAQ, working
  controls (mailto CTAs with subjects), labelled sample data, keyboard paths with
  Escape handling and focus return, designed mobile layouts at 390, 820 and 1440px,
  reduced motion honoured (the rays rotate only once and not at all under the setting).
- Site sections each use a different composition (RHYTHM 3): poster hero, instrument
  split, asymmetric Deco cards, art band with embedded app, specs table, FAQ details,
  final art band.

The full contrast table (tokens and index bands on every surface, both themes), the
scrim measurements and every design decision are recorded in `DESIGN.md`. The art set,
model and job ids are in `media/CREDITS.md`.
