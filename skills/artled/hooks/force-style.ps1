# Claude Code UserPromptSubmit hook for Windows PowerShell. Same as force-style.sh.
$style = if ($env:ARTLED_STYLE) { $env:ARTLED_STYLE } else { "auto" }
Write-Output "[artled] style: $style. Apply the artled skill to any website, page, UI, dashboard or copy work in this prompt."
