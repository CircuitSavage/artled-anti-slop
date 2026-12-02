---
description: Audit an existing site or app against the artled rules without changing anything. Usage: /artled:audit <folder or URL>
argument-hint: <folder or URL to audit>
---

Run artled in audit mode (see "How the rules run" in `skills/artled/RULES.md`) on: $ARGUMENTS

Run `node skills/artled/scripts/audit.mjs <folder>` when it is a local folder, check contrast with
`skills/artled/scripts/contrast-check.py`, then list numbered findings with rule number, tier and a
one-line reason. Change nothing until the user picks numbers.
