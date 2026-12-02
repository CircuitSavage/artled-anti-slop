#!/usr/bin/env sh
# Claude Code UserPromptSubmit hook: adds the artled skills and the locked style to every prompt.
# Set ARTLED_STYLE to painted, woodblock, gouache, poster or auto (default: auto).
style="${ARTLED_STYLE:-auto}"
printf '[artled] style: %s. Use the artled skill for any page, UI or dashboard, artled-copy for any text, and artled-code for any code in this prompt, each with the antislop core and its matching antislop skill.\n' "$style"
