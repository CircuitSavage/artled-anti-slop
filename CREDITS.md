# Credits and origins

artled is its own ruleset. Parts of it are derived from MIT-licensed work, and the MIT licence requires
the original copyright notices to travel with substantial portions. They are in `LICENSES/`.

| Source | Licence | Used for |
|---|---|---|
| antislop by Miqdad Badjuber (github.com/miqdadbadjuber/anti-slop), release 3.2.32 | MIT, `LICENSES/antislop-MIT.txt` | The base of the hard, purpose and quality rules, the craft principles, the liveliness dials, the slop pattern list, the copy patterns behind `artled-copy`, the comment rules behind `artled-code` (K1 to K6), and the contrast checker; all rewritten, renumbered and extended |
| antislop skills, bundled unchanged: `antislop`, `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-code` (release 3.2.32) | MIT, `LICENSES/antislop-MIT.txt` | Shipped as they are in `skills/antislop*/` and loaded alongside artled |
| `antislop-media` | MIT, `LICENSES/antislop-MIT.txt`; Brand Lock adapted from higgsfield-ai/skills, MIT, `LICENSES/higgsfield-skills-MIT.txt` | `skills/antislop-media/` |
| web-quality-skills by Addy Osmani | MIT, `LICENSES/web-quality-skills-MIT.txt` | `references/a11y-patterns.md`, `wcag.md`, `core-web-vitals.md`, `web-baseline.md` (as adapted in antislop) |
| stop-slop by Hardik Pandya (github.com/hardikpandya/stop-slop) | MIT, `LICENSES/stop-slop-MIT.txt` | Writing patterns adapted into `skills/artled-copy` (rules T21 to T30) |
| no-ai-slop by Peter Yang (github.com/petergyang/no-ai-slop) | MIT, `LICENSES/no-ai-slop-MIT.txt` | Writing patterns adapted into `skills/artled-copy` (rules T21 to T30) |

## What artled adds

- Four art-led styles (Painted, Woodblock, Gouache, Poster), each with tokens, a Media Lock and its own
  rules (PA, WB, GO, PO).
- Product UI rules U1 to U12 for dashboards and apps.
- Hard rules H20 to H25, quality locks Q10 to Q14, craft principles C6 and C7.
- The style picker and the per-prompt, per-project and always-on style lock.
- `scripts/audit.mjs`, the workflow, templates, starter kit, installers and adapters.
- Four worked examples with before and after versions.

## Examples

All four example products (Tidewell in Painted, Quire in Woodblock, Pip & Pot in Gouache, Ampline in
Poster) are fictional. Their art was generated for this repository with GPT Image 2.6 via Higgsfield;
each `media/CREDITS.md` lists the job IDs. Live data comes from Open-Meteo (CC BY 4.0) and the Carbon
Intensity API by the National Energy System Operator (CC BY 4.0).

## Fonts and icons in the examples

Plus Jakarta Sans, JetBrains Mono, Shippori Mincho, Source Serif 4, Young Serif, Nunito, Josefin Sans,
Public Sans, IBM Plex Sans and IBM Plex Mono (SIL Open Font Licence 1.1); Phosphor Icons (MIT).
