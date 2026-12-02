# DESIGN.md: Quire

> Direction: authored by the artled examples build for the fictional Quire product, 2026-12-01.
> Quire is fictional; every page says so. Agent-picked details are open to the owner's veto.

## 1. Product

- **What it is:** a quiet writing app for essays and newsletters, named for a gathering of sheets.
- **For:** people who write long and publish by email.
- **The moment:** the visitor pastes a paragraph into the draft reader, sees honest numbers, and believes the app understands writing.
- **Primary action:** read your draft in the working tool, then open the app.
- **Avoid looking like:** the AI writing-tool default: purple gradient, "50,000+ writers", feature cards.

## 2. Concept

**Style: woodblock.** One line: rain falls on an indigo river at evening while a writer's loose pages turn into white cranes and cross the bridge; the print is the moment a pile of notes becomes an essay. The companion print is the writing room itself: paper mist on one half, the desk through an open screen on the other.
**Name of the direction:** "Pages take flight"
**Three adjectives:** set, quiet, trustworthy.
**Voice:** a well-set magazine that happens to ship software. Never: unlock, seamless, elevate, leverage, delve, "In today's fast-paced world", "It's not just X, it's Y", em dashes.

## 3. Axes (1 to 3)

| Axis | Position | Because |
|---|---|---|
| Density | 2 | Reading measure, generous margins |
| Warmth | 3 | Warm paper, indigo print, vermilion cord |
| Formality | 2 | Trust through clarity, not stiffness |
| Energy | 2 | Woodblock default (style file) |
| Ornament | 1 | Keylines and the print; nothing decorative added |
| Contrast | 1 | Ink on paper only |
| Rhythm | 3 | Every section a different composition (style file) |
| Motion | 1 | Rain drifts, sections rise, links draw a keyline |

Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

## 4. Type

- Display: Shippori Mincho (600 for headings, 800 for the wordmark), a Mincho face with the ink weight of a print's title block. Hero h1 clamp(2.6rem, 6.4vw, 6rem), tracking -0.02em; headlines are paper coloured over the indigo sky (style file).
- Text: Source Serif 4 (opsz 8 to 60, wght 300 to 700) for reading. Body 1.0625rem, line height 1.65.
- Numbers: JetBrains Mono, tabular figures, for every count, date and reading time; nothing else runs in mono (P3).

## 5. Colour (from the art)

Light (the site):

| Role | Hex | Use | Contrast on paper |
|---|---|---|---|
| Paper | #EDE3CF | Page body, matched to the print's paper (WB3) | |
| Surface | #F6EFE0 | Paper panels, cards, dialogs | sumi 14.84:1 |
| Sumi | #1E1C1A | Text | 13.34:1 on paper |
| Muted | #5A5246 | Captions, notes | 6.04:1 on paper |
| Indigo | #24406B | Primary, links, keylines, buttons | 8.16:1 on paper; paper on indigo 9.08:1 |
| Vermilion | #A8361F | One accent per screen: the primary CTA or the live value | 5.13:1 on paper |

Dark (the app, U9):

| Role | Hex | Use | Contrast on paper |
|---|---|---|---|
| Paper | #151A26 | App background | |
| Surface | #1C2232 | Panels, dialogs | sumi 12.45:1 |
| Sumi | #EDE3CF | Text | 13.65:1 on paper |
| Muted | #B3AA98 | Captions | 6.89:1 on paper |
| Indigo | #8FB0E0 | Primary, links, keylines | 7.83:1 on paper |
| Vermilion | #F08A6E | One accent | 6.47:1 on paper |

Measured with `scripts/contrast-check.py` and pixel sampling of the art (PA1); every pair passes 4.5:1 for normal text, 3:1 for the display headline (H7). Text over the hero print: the lightest point under the glyphs is the paper-white crane wing at (252, 245, 234); the scrim gives the headline 4.61:1, the sub 5.12:1 and the hero note 4.61:1. On portrait screens the print fades in from the page paper, so the headline runs in ink over paper (13.34:1), the sub sits on its own dark plate (8.15:1) and the note sits on the scrim (6.04:1), each measured against the lightest art pixel (236, 230, 211).

## 6. Shape and surface

Rectangles at 4px radius. Cards are paper panels with a 1px indigo keyline and the 4px offset registration shadow at indigo 15% (WB4, the only shadow). Separation below the hero comes from 1px keylines and thin double rules between sections; no glass below the hero. Glass appears exactly twice: the hero bar and nothing else (P7 dose; the app top bar is solid paper with a keyline, matching the style file's "no glass below the hero").

## 7. Layout

Hero: the print full bleed, headline in the calm indigo sky, one sentence under it, the glass bar holding the live word count, a pause control for the rain (WB5), and the fictional-product line. Then: the working draft reader as the instrument card with loading (empty), filled and flagged states beside two paper panels; four ideas in asymmetric 7/5 + 5/7 keyline panels; the room print returns as an art band with a feature list on a paper panel and a sample of the editor settings; a real FAQ; the final art band with one vermilion CTA. App: solid top bar, the room print cut as a 200px banner, rail with the current section, documents table with tabular figures and a visible "Sample data" label (H23), editor at a 66ch measure with live counts, delete with undo, export dialog.

## 8. Motion

| Animation | Purpose | Reduced motion |
|---|---|---|
| Rain lines drift on the hero, 7s, 1.5px, skew | The print is alive without moving its subject (WB5) | Off, and a pause control stops it |
| Sections rise 12px on entry | Pace (style file) | Off, content static |
| Keyline draws under links on hover | Shows what is clickable | Off, full underline |
| Values flash vermilion for 600ms on change | Says "this just changed" | Off, value still updates |

Nothing else loops. No parallax at MOTION 1.

## 9. Media

Media Lock: Japanese ukiyo-e woodblock print, Edo-period landscape; flat colour, bold black keylines, wood grain and paper texture, slanted rain lines. Palette: warm paper #EDE3CF; Prussian indigo #24406B dominant; sumi ink keylines; one vermilion #A8361F on a single small object only; ochre touches. Figures: small silhouettes from behind only. Keep clear: centre and upper centre calm sky for the headline. Never: borders, cartouches, seals, calligraphy, readable characters, text, logos. Set: hero 21:9; hero 9:16 for portrait screens, cranes in the upper sky so the text sits there (PA2); band 21:9. The band print (the writing room) carries the app banner at a 160 to 220px cut. Icons: Phosphor, one set throughout, matching labels (P2).

## 10. Never

Gradients (except art scrims); glass below the hero; pill buttons; drop shadows beyond the registration offset; five colours; faux-Japanese fonts; kanji or seals (WB1); cherry blossoms as filler; emoji; fake stats, users or quotes; the AI-writing buzzword list; em dashes; "Get Started" or "Learn More"; a four-column template footer; dark mode on the site for no reason (the site is paper; only the app ships both themes, U9).

## 11. Claims

The only numbers on the site come from the draft tool itself, computed in the browser from whatever the visitor pastes, plus the stated 238 wpm reading speed (a chosen, labelled assumption). Sample documents in the app carry a visible "Sample data" label (H23). The FAQ answers only what this demo does: export formats (Markdown, HTML, plain text, all client-side), offline behaviour, draft privacy (localStorage wrapped in try/catch, never sent anywhere) and the origin of the prints.

## 12. Decisions

| Decision | Reason | Date |
|---|---|---|
| Woodblock style | A writing product is the style's home ground: words, calm, craft; the owner asked for art-led at Tidewell's bar | 2026-12-01 |
| Shippori Mincho + Source Serif 4 | A Mincho face with the ink weight of a print's title block, plus a text serif for long reading; mono reserved for numbers (P3) | 2026-12-01 |
| Vermilion on one element per screen | WB2: the primary action or the live value, never both | 2026-12-01 |
| Registration shadow as the only shadow | WB4: separation from keylines; the offset is a printing nod, cards only | 2026-12-01 |
| Draft reader as the real thing | A working tool beats a description (C2, C5) | 2026-12-01 |
| 238 wpm stated in the UI | A number with its source stated beats a bare number (H3) | 2026-12-01 |
| Rain animated and pausable | WB5: the weather is the one living element; pause control and reduced-motion off | 2026-12-01 |
| App banner cut from the room print | Q13 app harmony: the app opens on the same art set, 200px | 2026-12-01 |
