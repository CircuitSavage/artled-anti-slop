# Tidewell (Painted example)

Tidewell is a fictional surf forecast for one bay, built twice on purpose:

- `before/` is the generic template an AI agent tends to produce from the same prompt: purple-to-blue gradient, "Revolutionize your surf sessions with AI-powered forecasts", sparkle and emoji icons, three identical feature cards, invented stats ("10,000+ surfers", "99.9% accuracy"), invented testimonials with initials avatars, and a dashboard of fake KPI tiles with a rainbow chart. Every number, name and quote there is invented on purpose to show the pattern. The page says so in a fixed banner at the top.
- `after/` is the same product under the artled Painted style: a full-bleed painted hero of a surfer watching swell lines roll into a bay at dawn, a glass live bar carrying the real current swell, a live 48-hour forecast drawn from a public API, asymmetric idea cards, an art band, an honest FAQ, and an app with real states, both themes and working units.

Tidewell itself is fictional. Both after pages say so near the hero and in the footer. The forecast data is real.

## What the live data is

- Open-Meteo Marine API, point 38.9631 N, 9.4214 W (Ericeira, Portugal): hourly `wave_height`, `wave_period`, `wave_direction`, `swell_wave_height`, `swell_wave_period`, plus `current` values. Fetched from the browser, no key, CORS enabled.
- Open-Meteo Forecast API (same point): hourly and current `wind_speed_10m`, `wind_direction_10m`.
- Every data view has loading, empty and error states with retry. Wind is optional: if it fails, heights still render and the wind cells go blank, never zero.

The best-hours rule (stated in the app): each daylight hour is scored 0 to 100, height near 1.4 to 2.5 m (30), period 10 s or more (25), wind under 20 km/h (25), offshore-ness against the bay's NW facing (20). Above 75 counts as best.

## Rules this example demonstrates

The after pages are built to pass the artled Gate. The rules that shape them most:

- H1, H3, H4, H15, H17: no em dashes, no invented stats or testimonials, every claim real or labelled.
- H2, H18, H19: designed mobile layouts at 390px, one h1, alt text on every image, measured hero art with `fetchpriority="high"`.
- H7: every text/background pair measured with `contrast-check.py` in both themes (ratios in DESIGN.md).
- H8, H11: mailto CTAs with subjects, skip link, Escape closes the menu and the settings dialog and returns focus.
- H9, H25: loading, empty and error states with retry on every data view; failure never renders as zero.
- H13, U9: a designed light theme in the app, verified against the same tokens.
- H20, H23: generated art shows no faces or text; the session log carries a visible "Sample data" label.
- P7: glass only where the style allows: header after scroll, hero bar, cards on art, app top bar.
- Q3, Q10: CTAs name the action; copy lengths per the locks.
- Q13, U1 to U12: the app shares the site's tokens, type and icons; tables are tabular with units in the header; the dialog traps focus.

The full contrast table, the palette derivation from the paintings and every design decision are recorded in `DESIGN.md`. The art set, model and job ids are listed in `media/CREDITS.md`.

## How to open it

Serve the repo root with any static server, for example:

```bash
npx serve .
```

Then open:

- `http://localhost:3000/examples/painted/after/` (the site)
- `http://localhost:3000/examples/painted/after/app.html` (the app)
- `http://localhost:3000/examples/painted/before/` (the generic template, for comparison)

Open over HTTP (not file://) so the browser lets the pages fetch the Open-Meteo APIs. The `?v=1` query strings on CSS, JS and image URLs are cache-busting versions (Q14).
