<img src="assets/readme/banner.jpg?v=2" width="100%" alt="A painter's easel on a cliff at dusk. The river painted on the canvas runs on into the real river below.">

<h1 align="center">artled</h1>

<p align="center">Anti-slop rules for AI coding agents, covering design, writing and code.<br>Pages built around a painting instead of a template, text that reads like a person wrote it, and code without the AI tells.</p>

<p align="center">
  <a href="https://circuitsavage.github.io/artled-anti-slop/">Website</a> ·
  <a href="#install">Install</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#examples">Examples</a> ·
  <a href="#styles">Styles</a> ·
  <a href="skills/artled/RULES.md">Rules</a>
</p>

<img src="assets/readme/styles.jpg" width="100%" alt="The four styles: Painted, Woodblock, Gouache and Poster">

## Install

```bash
npx skills add CircuitSavage/artled-anti-slop
```

Other agents and the Claude Code plugin are further down, under [More install options](#more-install-options).

## What's inside

| Skill | What it does |
|---|---|
| [artled](skills/artled/SKILL.md) | Designs sites, apps and dashboards in one of four art-led styles, then checks contrast, phone layouts and every number before handing over |
| [artled-copy](skills/artled-copy/SKILL.md) | A humanizer. Rewrites any text so it stops reading as AI-written: page copy, READMEs, emails, docs, posts |
| [artled-code](skills/artled-code/SKILL.md) | Removes AI tells from code: comments that narrate, swallowed errors, placeholder bodies, one-caller abstractions, emoji logs, tests that test nothing |

Each skill works on its own. Install once and the agent picks the right one for the task.

## Connect Higgsfield

The design styles are built around paintings, so artled works best with an image generator. With the [Higgsfield](https://higgsfield.ai) MCP server connected, the agent writes the image prompts, tells you the credit cost and waits for your OK before generating anything.

Claude Code:

```bash
claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp
```

Cursor, Codex and other agents: add `https://mcp.higgsfield.ai/mcp` as a remote (HTTP) MCP server in the agent's MCP settings, then sign in to your Higgsfield account when asked.

Without a generator, the agent uses your own images or leaves a labelled slot for the art. The writing and code rules don't need it.

## Use it

Ask for a page the way you normally would. Add a style name if you want one.

```text
make a landing page for my surf forecast app in the painted style
humanize this README
clean up the comments in src/ and check the code for AI tells
```

For a page, the agent writes a `DESIGN.md`, makes the art (it asks before spending money on an image generator), builds the page, and ends with a short report of what it checked.

## Examples

The left column shows what agents tend to build from a one-line prompt. The right column is the same product built with artled. The four products are made up for this repo; their live data is real.

| Before | After |
|:---:|:---:|
| <img src="assets/readme/painted-site-before.jpg" width="400" alt="Tidewell as a generic AI template"> | <img src="assets/readme/painted-site.jpg" width="400" alt="Tidewell in the Painted style"> |
| <img src="assets/readme/woodblock-site-before.jpg" width="400" alt="Quire as a generic AI template"> | <img src="assets/readme/woodblock-site.jpg" width="400" alt="Quire in the Woodblock style"> |
| <img src="assets/readme/gouache-site-before.jpg" width="400" alt="Pip and Pot as a generic AI template"> | <img src="assets/readme/gouache-site.jpg" width="400" alt="Pip and Pot in the Gouache style"> |
| <img src="assets/readme/poster-site-before.jpg" width="400" alt="Ampline as a generic AI template"> | <img src="assets/readme/poster-site.jpg" width="400" alt="Ampline in the Poster style"> |

<details>
<summary>Apps and dashboards</summary>

| Before | After |
|:---:|:---:|
| <img src="assets/readme/poster-app-before.jpg" width="400" alt="Ampline dashboard as a generic AI template"> | <img src="assets/readme/poster-app.jpg" width="400" alt="Ampline dashboard with artled"> |
| <img src="assets/readme/painted-app-before.jpg" width="400" alt="Tidewell app as a generic AI template"> | <img src="assets/readme/painted-app.jpg" width="400" alt="Tidewell app with artled"> |
| <img src="assets/readme/woodblock-app-before.jpg" width="400" alt="Quire app as a generic AI template"> | <img src="assets/readme/woodblock-app.jpg" width="400" alt="Quire app with artled"> |
| <img src="assets/readme/gouache-app-before.jpg" width="400" alt="Pip and Pot app as a generic AI template"> | <img src="assets/readme/gouache-app.jpg" width="400" alt="Pip and Pot app with artled"> |

</details>

Try them live on the [website](https://circuitsavage.github.io/artled-anti-slop/#compare), where you can drag between the two versions.

## Styles

| Style | What it looks like | Good for |
|---|---|---|
| Painted | Anime matte painting behind dark glass | Launches and consumer apps |
| Woodblock | Edo-period print on warm paper | Writing tools and calm products |
| Gouache | Sunlit storybook painting, light theme | Family, home and food |
| Poster | 1930s travel poster in gold and midnight | Energy, travel and hardware |

### Choosing a style

| To set it for | Write |
|---|---|
| One request | `in the gouache style`, or `/artled:gouache` |
| One project | `style: woodblock` at the top of `DESIGN.md` |
| Every request | `artled style: painted` in `CLAUDE.md` or `AGENTS.md` |

With no style set, the agent picks one and tells you why.

## What the agent checks

Before it hands over a page, the agent:

- measures text contrast on the pixels under the words, including text on top of the painting
- looks at the page at 390, 820 and 1440 pixels wide
- clicks every button and link
- traces every number to a live source or a visible "sample data" label
- removes em dashes, buzzwords and made-up reviews from the copy

The full list is in [RULES.md](skills/artled/RULES.md).

## Commands

| Command | Does |
|---|---|
| `/artled:painted` | Builds in the Painted style |
| `/artled:woodblock` | Builds in the Woodblock style |
| `/artled:gouache` | Builds in the Gouache style |
| `/artled:poster` | Builds in the Poster style |
| `/artled:audit` | Reviews an existing site and lists problems without changing anything |

## More install options

<details>
<summary>Claude Code plugin</summary>

```text
/plugin marketplace add CircuitSavage/artled-anti-slop
/plugin install artled@artled-anti-slop
```

</details>

<details>
<summary>Cursor, Codex, Gemini CLI, Windsurf, Cline, Copilot</summary>

Run this in your project folder and change `cursor` to your agent:

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- cursor
```

Add `--style poster` to lock a style for every request.

</details>

<details>
<summary>Windows</summary>

```powershell
irm https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.ps1 -OutFile install-artled.ps1
powershell -ExecutionPolicy Bypass -File install-artled.ps1 -Target cursor
```

</details>

## Files

```text
skills/artled/         the skill, its rules and the four styles
skills/artled-copy/    the writing rules (humanizer)
skills/artled-code/    the code rules
examples/              the four example products, before and after
site/                  the website
install/               install scripts
```

## License

MIT. artled started from [antislop](https://github.com/miqdadbadjuber/anti-slop) by Miqdad Badjuber. See [CREDITS.md](CREDITS.md) for sources and [CONTRIBUTING.md](CONTRIBUTING.md) to add a style.
