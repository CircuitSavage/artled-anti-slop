<img src="assets/readme/banner.jpg?v=2" width="100%" alt="A painter's easel on a cliff at dusk. The river painted on the canvas runs on into the real river below.">

<h1 align="center">artled</h1>

<p align="center">Anti-slop rules for AI coding agents, covering design, writing and code.<br>Pages built around a painting instead of a template, text that reads like a person wrote it, and code without the AI tells.</p>

<p align="center">
  <a href="https://circuitsavage.github.io/artled-anti-slop/">Website</a> ·
  <a href="#install">Install</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#turn-it-on-everywhere">Everywhere</a> ·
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

The full [antislop](https://github.com/miqdadbadjuber/anti-slop) rule set comes bundled and loads alongside, unchanged:

| Skill | Covers |
|---|---|
| [antislop](skills/antislop/SKILL.md) | The core: 40 rules, the purpose test and the Delivery Gate |
| [antislop-ui](skills/antislop-ui/SKILL.md) | Colour, layout, components, motion, page speed |
| [antislop-copywriting](skills/antislop-copywriting/SKILL.md) | Headlines, tone, calls to action, AI writing patterns |
| [antislop-human](skills/antislop-human/SKILL.md) | Contrast, keyboard, focus, states, with a contrast checker |
| [antislop-layoutmobile](skills/antislop-layoutmobile/SKILL.md) | Grids, overflow and tap targets from phone to desktop |
| [antislop-code](skills/antislop-code/SKILL.md) | Code comments |
| [antislop-media](skills/antislop-media/SKILL.md) | AI images and video that match the site, with cost approval |

Install once and the agent picks the right skills for the task. Where artled and antislop differ, the stricter rule wins.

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

## Turn it on everywhere

### Install for every project

```bash
npx skills add CircuitSavage/artled-anti-slop -g
```

`-g` installs for your user instead of one project. Claude Code reads the skills from `~/.claude/skills`, and Cursor, Codex and Gemini CLI from `~/.agents/skills`. The Claude Code plugin is already installed for your user.

### Make the agent use it every time

Agents load a skill when they think the task needs it, so they sometimes skip it. Pick one of these to make it always apply.

#### Claude Code: rules file

Adds a short block to `~/.claude/CLAUDE.md` that tells the agent to use all three skills on every matching request:

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- claude --always
```

#### Claude Code: hook

The strongest option. A line naming the three skills is added to every prompt you send. Put this in `~/.claude/settings.json`:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "sh ~/.claude/skills/artled/hooks/force-style.sh" }] }
    ]
  }
}
```

To lock a style as well, change the command to `ARTLED_STYLE=poster sh ~/.claude/skills/artled/hooks/force-style.sh`. If `sh` is not available on Windows, use `powershell -NoProfile -File C:/Users/YOU/.claude/skills/artled/hooks/force-style.ps1` with your own user name.

#### Codex and Gemini CLI

Writes the block to your user file (`~/.codex/AGENTS.md` or `~/.gemini/GEMINI.md`), which the agent reads on every request:

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- codex --global
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- gemini --global
```

#### Cursor

For one project, the installer with `--always` sets the rule to apply on every request:

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- cursor --always
```

For all projects, open Cursor Settings, then Rules, and add this as a User Rule:

```text
Use the artled skill for every page, UI and dashboard, artled-copy for every piece of text, and artled-code for all code I ask you to write or review.
```

#### Windows

The same options exist in `install.ps1`: `-Target claude -Always`, `-Target codex -Global`, `-Target cursor -Always`.

Add `--style woodblock` (or `-Style woodblock`) to any of these to lock a style too.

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
| Every request | `artled style: painted` in `CLAUDE.md` or `AGENTS.md`, or `--style painted` when installing |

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
skills/antislop*/      the bundled antislop skills
examples/              the four example products, before and after
site/                  the website
install/               install scripts
```

## License

MIT. artled started from [antislop](https://github.com/miqdadbadjuber/anti-slop) by Miqdad Badjuber. See [CREDITS.md](CREDITS.md) for sources and [CONTRIBUTING.md](CONTRIBUTING.md) to add a style.
