#!/usr/bin/env sh
# Claude Code UserPromptSubmit hook: injects the locked artled style into every prompt.
# Set ARTLED_STYLE to painted, woodblock, gouache, poster or auto (default: auto).
style="${ARTLED_STYLE:-auto}"
printf '[artled] style: %s. Apply the artled skill to any website, page, UI, dashboard or copy work in this prompt.\n' "$style"
