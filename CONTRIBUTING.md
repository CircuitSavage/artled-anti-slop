# Contributing

Thank you for helping. A few rules keep artled useful:

- **Every rule needs a reason and a test.** New rules say what they require, why, and how to check it
  (by script, by eye, or in the browser).
- **No em dashes, no buzzwords** in anything you add. Run `node skills/artled/scripts/audit.mjs <folder>`.
- **New styles** go in `skills/artled/styles/<name>/` with `STYLE.md` (identity, tokens with measured
  contrast, type, layouts for site and app, motion, Media Lock, numbered rules, never list) and
  `tokens.css`, plus an example in `examples/<name>/` with before and after pages.
- **Examples use fictional products**, labelled as fictional on every page. Live data must be real and
  credited; sample data carries a visible label.
- **Generated art** goes through the Media Lock and is listed in the example's `media/CREDITS.md`.

Open an issue first for large changes.
