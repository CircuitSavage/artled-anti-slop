# artled for AGENTS.md, GEMINI.md, CLAUDE.md or any agent entry file

Copy `skills/` from this repository into your project as `.artled/`, then append this block:

```md
<!-- artled:start -->
## artled (design and copy rules)
For any website, landing page, pricing page, dashboard, app screen or user-facing copy, follow
`.artled/artled/SKILL.md` and its `RULES.md`, and write every word by `.artled/artled-copy/SKILL.md`.
artled style: auto
(Change `auto` to painted, woodblock, gouache or poster to lock a style for every prompt. A style
named in a prompt still wins for that prompt.)
<!-- artled:end -->
```
