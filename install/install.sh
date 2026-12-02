#!/usr/bin/env sh
# artled installer for macOS and Linux.
#
#   curl -fsSL https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.sh | sh -s -- <target> [options]
#   ./install/install.sh <target> [options]      (from a clone)
#
# Targets:
#   claude          personal Claude Code skills (~/.claude/skills), every project
#   claude-project  this project only (./.claude/skills)
#   cursor          ./.artled + .cursor/rules/artled.mdc
#   codex           ./.artled + block in AGENTS.md (also Jules, Amp, Zed, any AGENTS.md agent)
#   gemini          ./.artled + block in GEMINI.md
#   windsurf        ./.artled + .windsurf/rules/artled.md
#   cline           ./.artled + .clinerules/artled.md
#   copilot         ./.artled + block in .github/copilot-instructions.md
# Options:
#   --style <name>  lock a style for every prompt: painted, woodblock, gouache, poster or auto (default)
#   --global        codex and gemini only: install for your user (~/.codex/AGENTS.md, ~/.gemini/GEMINI.md)
#   --always        apply the skills on every request: writes the rules block for claude targets and
#                   sets alwaysApply for cursor
set -eu

REPO="CircuitSavage/artled-anti-slop"
target="${1:-}"; [ -n "$target" ] && shift || true
style="auto"; global=0; always=0
while [ $# -gt 0 ]; do
  case "$1" in
    --style) style="${2:-auto}"; shift 2 ;;
    --global) global=1; shift ;;
    --always) always=1; shift ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done
case "$style" in painted|woodblock|gouache|poster|auto) ;; *) echo "Unknown style: $style" >&2; exit 2 ;; esac
[ -z "$target" ] && { sed -n '2,20p' "$0" 2>/dev/null || true; echo "Pass a target, for example: claude" >&2; exit 2; }

# Use the clone we are running from, or download the latest main branch.
here="$(cd "$(dirname "$0")" 2>/dev/null && pwd || echo .)"
if [ -f "$here/../skills/artled/SKILL.md" ]; then
  src="$here/.."
else
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  curl -fsSL "https://codeload.github.com/$REPO/tar.gz/refs/heads/main" | tar -xz -C "$tmp"
  src="$(find "$tmp" -maxdepth 1 -mindepth 1 -type d | head -n 1)"
fi

block() {
  cat <<EOF
<!-- artled:start -->
## artled (design, copy and code rules)
For any website, landing page, pricing page, dashboard, app screen or user-facing copy, follow
$ref_main and its RULES.md, and write every word by $ref_copy. Write and review code by $ref_code.
Load $ref_anti (the antislop core) and its matching antislop skill alongside; the stricter rule wins.
Apply these rules on every matching request, without waiting to be asked.
artled style: $style
(Change the style to painted, woodblock, gouache, poster or auto. A style named in a prompt still
wins for that prompt.)
<!-- artled:end -->
EOF
}

# Appends the block once; re-running replaces the old block so the style stays current.
append_block() {
  file="$1"; mkdir -p "$(dirname "$file")"; touch "$file"
  if grep -q "artled:start" "$file"; then
    awk '/<!-- artled:start -->/{skip=1} !skip{print} /<!-- artled:end -->/{skip=0}' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
  fi
  { [ -s "$file" ] && printf '\n'; block; } >> "$file"
  echo "  updated $file"
}

copy_skills() {
  dest="$1"; mkdir -p "$dest"
  for d in "$src"/skills/*/; do
    name="$(basename "$d")"; rm -rf "$dest/$name"; cp -R "$d" "$dest/$name"
  done
  echo "  copied skills to $dest"
}

base=".artled"
if [ "$global" = 1 ]; then
  case "$target" in codex|agents|gemini) base="$HOME/.artled" ;; *) echo "--global works with codex and gemini; claude is already global, and other agents keep rules per project" >&2; exit 2 ;; esac
fi
ref_main="\`$base/artled/SKILL.md\`"; ref_copy="\`$base/artled-copy/SKILL.md\`"; ref_code="\`$base/artled-code/SKILL.md\`"; ref_anti="\`$base/antislop/SKILL.md\`"
case "$target" in claude|claude-project) ref_main="the artled skill"; ref_copy="the artled-copy skill"; ref_code="the artled-code skill"; ref_anti="the antislop skill" ;; esac
echo "Installing artled ($target, style: $style)"
case "$target" in
  claude)
    copy_skills "$HOME/.claude/skills"
    if [ "$style" != auto ] || [ "$always" = 1 ]; then append_block "$HOME/.claude/CLAUDE.md"; fi ;;
  claude-project)
    copy_skills ".claude/skills"
    if [ "$style" != auto ] || [ "$always" = 1 ]; then append_block "CLAUDE.md"; fi ;;
  cursor)
    copy_skills ".artled"; mkdir -p .cursor/rules
    aa=false; [ "$always" = 1 ] && aa=true
    sed -e "s/^artled style: auto$/artled style: $style/" -e "s/^alwaysApply: false$/alwaysApply: $aa/" "$src/adapters/cursor/artled.mdc" > .cursor/rules/artled.mdc
    echo "  wrote .cursor/rules/artled.mdc" ;;
  codex|agents)
    copy_skills "$base"
    if [ "$global" = 1 ]; then append_block "${CODEX_HOME:-$HOME/.codex}/AGENTS.md"; else append_block "AGENTS.md"; fi ;;
  gemini)
    copy_skills "$base"
    if [ "$global" = 1 ]; then append_block "$HOME/.gemini/GEMINI.md"; else append_block "GEMINI.md"; fi ;;
  windsurf)     copy_skills ".artled"; append_block ".windsurf/rules/artled.md" ;;
  cline)        copy_skills ".artled"; append_block ".clinerules/artled.md" ;;
  copilot)      copy_skills ".artled"; append_block ".github/copilot-instructions.md" ;;
  *) echo "Unknown target: $target" >&2; exit 2 ;;
esac
echo "Done. Try: \"make a landing page for my bakery in the woodblock style\""
