# artled installer for Windows PowerShell.
#
#   irm https://raw.githubusercontent.com/CircuitSavage/artled-anti-slop/main/install/install.ps1 -OutFile install-artled.ps1
#   powershell -ExecutionPolicy Bypass -File install-artled.ps1 -Target claude -Style auto
#   .\install\install.ps1 -Target cursor -Style woodblock        (from a clone)
#
# Targets: claude, claude-project, cursor, codex, gemini, windsurf, cline, copilot (see install.sh).
# -Global installs codex or gemini for your user. -Always applies the skills on every request.
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("claude", "claude-project", "cursor", "codex", "agents", "gemini", "windsurf", "cline", "copilot")]
  [string]$Target,
  [ValidateSet("painted", "woodblock", "gouache", "poster", "auto")]
  [string]$Style = "auto",
  [switch]$Global,
  [switch]$Always
)
$ErrorActionPreference = "Stop"
$Repo = "CircuitSavage/artled-anti-slop"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if ($here -and (Test-Path (Join-Path $here "..\skills\artled\SKILL.md"))) {
  $src = (Resolve-Path (Join-Path $here "..")).Path
} else {
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ("artled-" + [guid]::NewGuid())
  New-Item -ItemType Directory -Force $tmp | Out-Null
  $zip = Join-Path $tmp "artled.zip"
  Invoke-WebRequest "https://codeload.github.com/$Repo/zip/refs/heads/main" -OutFile $zip
  Expand-Archive $zip -DestinationPath $tmp
  $src = (Get-ChildItem $tmp -Directory | Select-Object -First 1).FullName
}

$base = ".artled"
if ($Global) {
  if ($Target -notin "codex", "agents", "gemini") { throw "-Global works with codex and gemini; claude is already global, and other agents keep rules per project" }
  $base = (Join-Path $HOME ".artled") -replace "\\", "/"
}
$refMain = if ($Target -like "claude*") { "the artled skill" } else { "``$base/artled/SKILL.md``" }
$refCopy = if ($Target -like "claude*") { "the artled-copy skill" } else { "``$base/artled-copy/SKILL.md``" }
$refCode = if ($Target -like "claude*") { "the artled-code skill" } else { "``$base/artled-code/SKILL.md``" }
$refAnti = if ($Target -like "claude*") { "the antislop skill" } else { "``$base/antislop/SKILL.md``" }
$block = @"
<!-- artled:start -->
## artled (design, copy and code rules)
For any website, landing page, pricing page, dashboard, app screen or user-facing copy, follow
$refMain and its RULES.md, and write every word by $refCopy. Write and review code by $refCode.
Load $refAnti (the antislop core) and its matching antislop skill alongside; the stricter rule wins.
Apply these rules on every matching request, without waiting to be asked.
artled style: $Style
(Change the style to painted, woodblock, gouache, poster or auto. A style named in a prompt still
wins for that prompt.)
<!-- artled:end -->
"@

function Add-ArtledBlock([string]$File) {
  $dir = Split-Path -Parent $File
  if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
  $text = if (Test-Path $File) { Get-Content $File -Raw } else { "" }
  $text = [regex]::Replace($text, "(?s)\r?\n?<!-- artled:start -->.*?<!-- artled:end -->\r?\n?", "")
  if ($text.Trim().Length -gt 0) { $text = $text.TrimEnd() + "`n`n" }
  Set-Content -Path $File -Value ($text + $block) -Encoding utf8
  Write-Output "  updated $File"
}

function Copy-ArtledSkills([string]$Dest) {
  New-Item -ItemType Directory -Force $Dest | Out-Null
  foreach ($dir in Get-ChildItem (Join-Path $src "skills") -Directory) {
    $to = Join-Path $Dest $dir.Name
    if (Test-Path $to) { Remove-Item -Recurse -Force $to }
    Copy-Item -Recurse $dir.FullName $to
  }
  Write-Output "  copied skills to $Dest"
}

Write-Output "Installing artled ($Target, style: $Style)"
switch ($Target) {
  "claude" {
    Copy-ArtledSkills (Join-Path $HOME ".claude\skills")
    if ($Style -ne "auto" -or $Always) { Add-ArtledBlock (Join-Path $HOME ".claude\CLAUDE.md") }
  }
  "claude-project" {
    Copy-ArtledSkills ".claude\skills"
    if ($Style -ne "auto" -or $Always) { Add-ArtledBlock "CLAUDE.md" }
  }
  "cursor" {
    Copy-ArtledSkills ".artled"
    New-Item -ItemType Directory -Force ".cursor\rules" | Out-Null
    (Get-Content (Join-Path $src "adapters\cursor\artled.mdc") -Raw) -replace "(?m)^artled style: auto$", "artled style: $Style" -replace "(?m)^alwaysApply: false$", "alwaysApply: $(if ($Always) { 'true' } else { 'false' })" |
      Set-Content ".cursor\rules\artled.mdc" -Encoding utf8
    Write-Output "  wrote .cursor\rules\artled.mdc"
  }
  { $_ -in "codex", "agents" } {
    Copy-ArtledSkills $base
    if ($Global) { $codexHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME ".codex" }; Add-ArtledBlock (Join-Path $codexHome "AGENTS.md") } else { Add-ArtledBlock "AGENTS.md" }
  }
  "gemini" {
    Copy-ArtledSkills $base
    if ($Global) { Add-ArtledBlock (Join-Path $HOME ".gemini\GEMINI.md") } else { Add-ArtledBlock "GEMINI.md" }
  }
  "windsurf" { Copy-ArtledSkills ".artled"; Add-ArtledBlock ".windsurf\rules\artled.md" }
  "cline"    { Copy-ArtledSkills ".artled"; Add-ArtledBlock ".clinerules\artled.md" }
  "copilot"  { Copy-ArtledSkills ".artled"; Add-ArtledBlock ".github\copilot-instructions.md" }
}
Write-Output 'Done. Try: "make a landing page for my bakery in the woodblock style"'
