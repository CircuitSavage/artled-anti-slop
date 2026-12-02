# Gouache example: Pip & Pot

A before and after pair built from one prompt, "plant care for families", in the artled Gouache style.

## What it shows

- `before/`: the generic template an unguided agent tends to produce (purple gradient hero, emoji icons, invented stats, initials-avatar testimonials, bento grid, fake KPI dashboard with a rainbow donut). Every number, name and quote there is invented on purpose, and the fixed banner says so.
- `after/`: the same product under the artled Gouache style: a full-bleed gouache painting of a sunlit glasshouse where a child in a yellow raincoat waters a shelf of pots, a light glass bar carrying the compact watering rule, the full calculator as the instrument card, asymmetric idea cards, a sill painting band with the app in a phone frame, an honest FAQ, a final art band, and a matching app with both themes.

Pip & Pot itself is fictional. Both after pages say so near the hero and in the footer. The optional temperature is real.

## How to open it

Run any static server from the repository root, for example:

```bash
npx serve .
```

Then open:

- `/examples/gouache/after/` (the site)
- `/examples/gouache/after/app.html` (the app; also embedded in the site's phone frame)
- `/examples/gouache/before/` (the generic template, for comparison)

Open over HTTP (not file://) so the browser lets the page fetch the Open-Meteo temperature when a city is chosen.

## The watering rule

Base days per plant type (fern 3, cactus 21, pothos 7, basil 2, peace lily 5, snake plant 14), multiplied by pot size (small 0.85, medium 1, large 1.25) and light (low 1.15, bright 1, direct 0.85), rounded to the nearest half day. Optionally shortened by today's live temperature: every 5 C above 20 C takes off one day, never more than half the base interval. The rule is stated on the page next to the calculator, reused by the app's add-plant dialog, and labelled a rule of thumb, not botanical advice.

## Rules demonstrated

The after pages are built to pass the artled Gate. The rules that shape them most:

- GO1: light scrims measured on the worst pixel under the glyphs, in every text-over-art zone, both themes.
- GO2: a light site; the dark theme exists only in the app (U9).
- GO3: bright butter and terracotta fills always carry bark or dark text.
- GO4: specific copy ("One fern, one name, one Thursday.", not "Let's grow together").
- GO5, H20: the child in the painting is seen from behind; no generated person is presented as a user.
- GO6: one painting per screen; the hero returns only as the final band.
- H1, H3, H4, H15, H17: no em dashes, no invented stats or testimonials, every claim real or labelled.
- H2, H18, H19: designed layouts at 390, 820 and 1440px; one h1; alt text on every image; hero art with `fetchpriority="high"`; portrait screens load the 9:16 painting (PA2).
- H7, H13, U9: every text and background pair measured with `contrast-check.py` in both themes (ratios in DESIGN.md).
- H8, H11: mailto CTAs with subjects; skip link; Escape closes the menu and the add-plant dialog and returns focus.
- H9, H25: loading, error and retry states on the weather fetch; failure never renders as "no data".
- H23: the app and the sample panel carry visible "Sample data" labels.
- P7: glass only where the style allows: header after scroll, hero bar, panels on the art band, app top bar.
- Q3, Q10: CTAs name the action; copy lengths within the locks.
- Q13, Q14, U1 to U12: the app shares the site's tokens, type and icon set; the current tab is marked; 56px Watered buttons; undo; teaching empty state; the dialog traps focus; drop progress with a stated interval.

The measured contrast table, the palette derivation from the paintings, the scrim measurements and every design decision are recorded in `DESIGN.md`. The art set, model and job ids are listed in `media/CREDITS.md`.
