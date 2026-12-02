<p align="center">
  <a href="https://circuitsavage.github.io/artled-anti-slop/"><img src="assets/readme/banner.jpg" width="100%" alt="artled: a painter's easel on a cliff at dusk. The river painted on the canvas runs on into the real river below."></a>
</p>

<h1 align="center">artled: the anti-slop design skill for AI coding agents</h1>

<p align="center">
  <b>Stop shipping AI slop.</b> Four art-led design styles, a rulebook your agent has to pass,<br>
  and copy rules that remove the tells. For Claude Code, Cursor, Codex, Gemini CLI, Windsurf, Cline and Copilot.
</p>

<p align="center">
  <a href="https://circuitsavage.github.io/artled-anti-slop/"><img src="https://img.shields.io/badge/live_showcase-open-F2A65A?style=flat-square" alt="Live showcase"></a>
  <img src="https://img.shields.io/github/stars/CircuitSavage/artled-anti-slop?style=flat-square&color=101418&label=stars" alt="GitHub stars">
  <img src="https://img.shields.io/badge/works_with-7_agents-101418?style=flat-square" alt="Works with 7 agents">
  <img src="https://img.shields.io/badge/license-MIT-101418?style=flat-square" alt="MIT licence">
</p>

<p align="center">
  <img src="assets/readme/styles.jpg" width="100%" alt="The four artled styles side by side: Painted (a surfer at dawn), Woodblock (cranes over a rainy river), Gouache (a child watering plants in a sunlit glasshouse) and Poster (an Art Deco wind farm under gold rays).">
</p>

```bash
npx skills add CircuitSavage/artled-anti-slop
```

Then ask your agent for a page, naming a style if you like: *"make a landing page for my surf app in the painted style"*.

---

## Stop AI slop in frontend design

Ask any agent for "a landing page for my app" and you get the same page: a purple gradient, a pill
badge, three identical feature cards, "10,000+ happy users" that nobody counted, and a testimonial from
a person who does not exist. artled replaces that habit with:

- **A workflow.** Read the brief, find what the product means, write a `DESIGN.md`, write the build
  prompt, make the art, build, then verify in a real browser at phone, tablet and desktop widths.
- **Four art-led styles.** Each has its own medium, palette, type, tokens, motion and rules.
- **A rulebook with a Gate.** 25 hard rules, 12 purpose rules, 12 product UI rules and 14 quality locks.
  Nothing ships until every line of the Gate report passes, with evidence.
- **Honest copy.** The `artled-copy` skill strips em dashes, buzzwords, fake proof and chatbot residue
  from every page, README and email the agent writes.

## Before and after

The same product, the same one-line prompt. Left: the generic template agents tend to produce
(recreated for this comparison; its numbers and quotes are invented on purpose and labelled on the
page). Right: built with artled. **Drag the slider on the [live showcase](https://circuitsavage.github.io/artled-anti-slop/#compare).**

| | Before | After |
|---|---|---|
| **Painted** · Tidewell, surf forecast | <img src="assets/readme/painted-site-before.jpg" width="400" alt="Tidewell before: purple gradient template"> | <img src="assets/readme/painted-site.jpg" width="400" alt="Tidewell with artled: a surfer at dawn over a painted bay, live swell in the glass bar"> |
| **Woodblock** · Quire, writing app | <img src="assets/readme/woodblock-site-before.jpg" width="400" alt="Quire before: generic template"> | <img src="assets/readme/woodblock-site.jpg" width="400" alt="Quire with artled: a woodblock print of cranes over a rainy river"> |
| **Gouache** · Pip &amp; Pot, plant care | <img src="assets/readme/gouache-site-before.jpg" width="400" alt="Pip and Pot before: generic template"> | <img src="assets/readme/gouache-site.jpg" width="400" alt="Pip and Pot with artled: a sunlit glasshouse painting"> |
| **Poster** · Ampline, home energy | <img src="assets/readme/poster-site-before.jpg" width="400" alt="Ampline before: neon dashboard template"> | <img src="assets/readme/poster-site.jpg" width="400" alt="Ampline with artled: an Art Deco poster of wind turbines under gold rays"> |

### Dashboard and app UI design that matches

Every style ships an app or dashboard that looks like the same company as its site, follows the product
UI rules (tables, forms, charts, undo, focus, both themes) and opens on a banner cut from the same art.

| Before | After |
|---|---|
| <img src="assets/readme/poster-app-before.jpg" width="400" alt="Ampline dashboard before: neon KPI tiles and a rainbow pie chart"> | <img src="assets/readme/poster-app.jpg" width="400" alt="Ampline dashboard with artled: live grid carbon forecast with labelled bands"> |
| <img src="assets/readme/painted-app-before.jpg" width="400" alt="Tidewell app before"> | <img src="assets/readme/painted-app.jpg" width="400" alt="Tidewell app with artled: today's best surf hours from the live forecast"> |
| <img src="assets/readme/woodblock-app-before.jpg" width="400" alt="Quire app before: dark analytics dashboard with rainbow bars"> | <img src="assets/readme/woodblock-app.jpg" width="400" alt="Quire app with artled: drafts table and editor under a woodblock print banner"> |
| <img src="assets/readme/gouache-app-before.jpg" width="400" alt="Pip and Pot app before: KPI tiles and a donut chart"> | <img src="assets/readme/gouache-app.jpg" width="400" alt="Pip and Pot app with artled: today's plants with Watered buttons under a painted banner"> |

All four example products are fictional. Their live data is real: Open-Meteo for the swell and the
weather, the Carbon Intensity API for the grid. Open any of them: [Tidewell](https://circuitsavage.github.io/artled-anti-slop/examples/painted/after/) ·
[Quire](https://circuitsavage.github.io/artled-anti-slop/examples/woodblock/after/) ·
[Pip &amp; Pot](https://circuitsavage.github.io/artled-anti-slop/examples/gouache/after/) ·
[Ampline](https://circuitsavage.github.io/artled-anti-slop/examples/poster/after/).

## The four styles

| Style | Medium | Theme | Best for | Command |
|---|---|---|---|---|
| **Painted** | Anime matte painting, cel-shaded clouds | Dark | Launches, consumer products, premium tools | `/artled:painted` |
| **Woodblock** | Edo-period woodblock print, indigo and keylines | Light paper | Writing, reading, calm productivity, culture | `/artled:woodblock` |
| **Gouache** | Sunlit storybook painting | Light | Family, home, food, gardening, education | `/artled:gouache` |
| **Poster** | 1930s Art Deco travel lithograph | Dark | Energy, travel, mobility, hardware, events | `/artled:poster` |

Each style lives in `skills/artled/styles/<name>/` with a `STYLE.md` (identity, measured palette, type,
layouts for site and app, motion, Media Lock for the art, its own rules, a never list) and a drop-in
`tokens.css`.

## Install

<details open>
<summary><b>Claude Code skill and plugin</b></summary>

As a plugin, with the style commands (`/artled:painted`, `/artled:woodblock`, `/artled:gouache`,
`/artled:poster`, `/artled:audit`):

```text
/plugin marketplace add CircuitSavage/artled-anti-slop
/plugin install artled@artled-anti-slop
```

Or as personal skills for every project:

```bash
npx skills add CircuitSavage/artled-anti-slop
# or, without Node:
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- claude
```
</details>

<details>
<summary><b>Cursor rules</b></summary>

From your project folder. Leave out `--style` for automatic picking.

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- cursor --style woodblock
```

This copies the skills to `.artled/` and writes `.cursor/rules/artled.mdc`.
</details>

<details>
<summary><b>Codex and AGENTS.md setup</b></summary>

Works for Codex and any agent that reads `AGENTS.md`.

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- codex
```
</details>

<details>
<summary><b>Gemini CLI, Windsurf, Cline and GitHub Copilot instructions</b></summary>

```bash
# pick one target: gemini, windsurf, cline, copilot
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- gemini
```

Files written: `GEMINI.md`, `.windsurf/rules/artled.md`, `.clinerules/artled.md` or
`.github/copilot-instructions.md`, plus the skills in `.artled/`.
</details>

<details>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
irm https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.ps1 -OutFile install-artled.ps1
powershell -ExecutionPolicy Bypass -File install-artled.ps1 -Target cursor -Style gouache
```

Targets: `claude`, `claude-project`, `cursor`, `codex`, `gemini`, `windsurf`, `cline`, `copilot`.
</details>

## Pick a style, or lock one in

| Where | How | Scope |
|---|---|---|
| In the prompt | `make my bakery site in the gouache style` or `/artled:poster a dashboard for my energy app` | That request |
| In the project | first line of `DESIGN.md`: `style: woodblock` | Every page and app in the project |
| On every prompt | in `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` or your Cursor rule: `artled style: painted` (the installer's `--style` writes it) | Every request |
| Forced by a hook | Claude Code `UserPromptSubmit` hook: `skills/artled/hooks/force-style.sh` with `ARTLED_STYLE=poster` | Every request, even long sessions |

A style named in the prompt always wins for that prompt. With nothing set, artled reads the brief,
picks a style, says why, and switches with one word.

<details>
<summary>Hook setup for Claude Code</summary>

Add to `.claude/settings.json` (project) or `~/.claude/settings.json` (everywhere):

```json
{
  "env": { "ARTLED_STYLE": "poster" },
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [ { "type": "command", "command": "sh ~/.claude/skills/artled/hooks/force-style.sh" } ] }
    ]
  }
}
```

The hook ships inside the skill. On Windows use `powershell -File %USERPROFILE%\.claude\skills\artled\hooks\force-style.ps1`.
</details>

## What the rules check

| Tier | Rules | Examples |
|---|---|---|
| Hard rules | H1 to H25 | No em dashes, no unsourced numbers, no invented testimonials, WCAG AA contrast measured on the glyphs over art, designed mobile layouts, every state (loading, empty, error), keyboard access, no dead buttons, spending needs approval |
| Purpose rules | P1 to P12 | Gradients, glass, glow, shadows, icons, badges and motion only with a written reason |
| Product UI | U1 to U12 | Tables that read, forgiving forms, honest charts, undo for destructive actions, focus in dialogs, both themes for apps |
| Quality locks | Q1 to Q14 | No template layouts, specific calls to action, copy lengths, prices on the pricing page |
| Style rules | PA, WB, GO, PO | Each style's own rules, such as "headlines avoid the rays" for Poster |

Every build ends with a Gate report: one line per rule, `PASS` with evidence or `FAIL` with the place.

### WCAG contrast and accessibility audit

```bash
node skills/artled/scripts/audit.mjs ./site                 # em dashes, buzzwords, dead links, alt text, sizes, focus, zoom
python skills/artled/scripts/contrast-check.py "#F3EBDD" "#101418"
```

Ask for an audit of an existing site with `/artled:audit <folder>`: numbered findings, each with its
rule, and nothing changes until you pick.

## Anti-AI-writing copy rules

`skills/artled-copy` is a standalone skill with twenty text rules (T1 to T20). It works for any prose:
pages, READMEs, release notes, emails.

| Before | After |
|---|---|
| Unlock seamless collaboration. | Edit the same draft with your team. |
| It's not just a forecast, it's peace of mind. | The forecast picks your best two hours. |
| Trusted by thousands of teams. | (Cut, unless you can name them.) |

Try the checker on the [showcase](https://circuitsavage.github.io/artled-anti-slop/#copy).

## DESIGN.md

artled writes a `DESIGN.md` for every project from `skills/artled/templates/DESIGN.template.md`: the
style, the concept in one line, the dials, the palette with measured contrast, type with reasons, motion
with purposes, the Media Lock for the art, and a never list. Your agent reads it on every later change,
so the look stays consistent.

## Landing page design with a painted hero

The art is made for the product, not picked from stock. Each style has a Media Lock: one block of
style, palette, light and composition rules pasted into every image prompt, so the hero, the phone crop
and the bands look like one set. With an image generator (the examples use Higgsfield), the agent
quotes the cost and waits for your OK before every paid generation. Without one, it uses your images or
a clearly labelled slot.

## FAQ

<details><summary>Does it work with React, Tailwind or Next.js?</summary>

Yes. The rules are about decisions, not a framework. Each style's `tokens.css` maps straight onto
Tailwind theme values or CSS variables.
</details>

<details><summary>Do I need an image generator?</summary>

No. All four styles are art-led, and the agent will use your own images or a labelled slot without one.
The rest of the rules apply either way.
</details>

<details><summary>How is this different from other anti-slop skills?</summary>

Four complete art-led styles instead of one taste, product UI rules for apps and dashboards,
honest-data rules, contrast measured on the actual pixels under text over images, slash commands per
style, and a Gate report before delivery.
</details>

<details><summary>Where did the rules come from?</summary>

artled started from [antislop](https://github.com/miqdadbadjuber/anti-slop) by Miqdad Badjuber (MIT) and
adds the styles, the product UI rules, the honesty rules, the workflow and the examples. See
[CREDITS.md](CREDITS.md).
</details>

## Repository layout

```text
skills/artled/            the design skill: SKILL.md, RULES.md, styles/, references/, scripts/, templates/
skills/artled-copy/       the copy skill
commands/                 /artled:painted, /artled:woodblock, /artled:gouache, /artled:poster, /artled:audit
adapters/                 Cursor, Windsurf, Cline, Copilot, AGENTS.md
install/                  install.sh, install.ps1
examples/                 four products, each with before/ and after/ (site and app)
site/                     the showcase website (GitHub Pages)
```

## Contributing

New styles, rules and examples are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

MIT. Derived portions keep their notices in [LICENSES/](LICENSES/). See [CREDITS.md](CREDITS.md).

<p align="center">
  <a href="https://star-history.com/#CircuitSavage/artled-anti-slop&Date"><img src="https://api.star-history.com/svg?repos=CircuitSavage/artled-anti-slop&type=Date" width="600" alt="Star history chart"></a>
</p>
