# Claude Code UserPromptSubmit hook for Windows PowerShell. Same as force-style.sh.
$style = if ($env:ARTLED_STYLE) { $env:ARTLED_STYLE } else { "auto" }
Write-Output "[artled] style: $style. Use the artled skill for any page, UI or dashboard, artled-copy for any text, and artled-code for any code in this prompt, each with the antislop core and its matching antislop skill."
