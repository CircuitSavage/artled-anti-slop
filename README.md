<img src="assets/readme/banner.jpg" width="100%" alt="A painter's easel on a cliff at dusk. The river painted on the canvas runs on into the real river below.">

# artled

Ask a coding agent for a landing page and you usually get the same one: a purple gradient, three
feature cards and a quote from someone who does not exist. artled is a skill that makes the agent
paint what your product means first, build the page around that painting, and check its own work
before you see it.

<img src="assets/readme/styles.jpg" width="100%" alt="The four styles: Painted, Woodblock, Gouache and Poster">

```bash
npx skills add CircuitSavage/artled-anti-slop
```

Then ask for a page, and name a style if you have one in mind:

```text
make a landing page for my surf forecast app in the painted style
```

## Before and after

Each pair is the same product from the same prompt. The left side recreates the usual agent output;
the right side was built with artled. The products are made up, but their live data is real.

| | |
|:---:|:---:|
| <img src="assets/readme/painted-site-before.jpg" width="400" alt="Tidewell as a generic AI template"> | <img src="assets/readme/painted-site.jpg" width="400" alt="Tidewell built with artled in the Painted style"> |
| <img src="assets/readme/woodblock-site-before.jpg" width="400" alt="Quire as a generic AI template"> | <img src="assets/readme/woodblock-site.jpg" width="400" alt="Quire built with artled in the Woodblock style"> |
| <img src="assets/readme/gouache-site-before.jpg" width="400" alt="Pip and Pot as a generic AI template"> | <img src="assets/readme/gouache-site.jpg" width="400" alt="Pip and Pot built with artled in the Gouache style"> |
| <img src="assets/readme/poster-site-before.jpg" width="400" alt="Ampline as a generic AI template"> | <img src="assets/readme/poster-site.jpg" width="400" alt="Ampline built with artled in the Poster style"> |

<details>
<summary>The apps and dashboards</summary>

| | |
|:---:|:---:|
| <img src="assets/readme/poster-app-before.jpg" width="400" alt="Ampline dashboard as a generic AI template"> | <img src="assets/readme/poster-app.jpg" width="400" alt="Ampline dashboard built with artled"> |
| <img src="assets/readme/painted-app-before.jpg" width="400" alt="Tidewell app as a generic AI template"> | <img src="assets/readme/painted-app.jpg" width="400" alt="Tidewell app built with artled"> |
| <img src="assets/readme/woodblock-app-before.jpg" width="400" alt="Quire app as a generic AI template"> | <img src="assets/readme/woodblock-app.jpg" width="400" alt="Quire app built with artled"> |
| <img src="assets/readme/gouache-app-before.jpg" width="400" alt="Pip and Pot app as a generic AI template"> | <img src="assets/readme/gouache-app.jpg" width="400" alt="Pip and Pot app built with artled"> |

</details>

You can drag between them on the [showcase site](https://circuitsavage.github.io/artled-anti-slop/#compare).

## Styles

**Painted** is an anime matte painting behind dark glass, for launches and consumer products.
**Woodblock** is an Edo print on warm paper, for writing tools and anything calm.
**Gouache** is a sunlit storybook page, for family, home and food.
**Poster** is a 1930s travel poster in gold and midnight, for energy, travel and hardware.

Name one in your prompt, put `style: woodblock` at the top of a project's `DESIGN.md`, or add
`artled style: painted` to `CLAUDE.md` or `AGENTS.md` to use it every time. With nothing set,
artled picks one and says why.

## What the agent checks

Before it hands anything over, the agent measures contrast on the pixels under every line of text,
looks at each page at phone, tablet and desktop width, clicks every control, and traces every number
back to a source. Anything that fails gets fixed first, and you get a short report of what passed.

The same rules cover the words: no em dashes, no "unlock" or "seamless", no invented users or
reviews. That part also works on its own, for any text, from `skills/artled-copy`.

## Other agents

<details>
<summary>Claude Code plugin</summary>

```text
/plugin marketplace add CircuitSavage/artled-anti-slop
/plugin install artled@artled-anti-slop
```

This adds `/artled:painted`, `/artled:woodblock`, `/artled:gouache`, `/artled:poster` and `/artled:audit`.
</details>

<details>
<summary>Cursor, Codex, Gemini CLI, Windsurf, Cline and Copilot</summary>

```bash
curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- cursor
```

Swap `cursor` for `codex`, `gemini`, `windsurf`, `cline` or `copilot`. On Windows, use
`install/install.ps1 -Target cursor`.
</details>

---

MIT licence. artled grew out of [antislop](https://github.com/miqdadbadjuber/anti-slop) by Miqdad
Badjuber; see [CREDITS.md](CREDITS.md). Ideas and new styles are welcome in [CONTRIBUTING.md](CONTRIBUTING.md).
