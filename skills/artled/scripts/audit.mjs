#!/usr/bin/env node
/* artled audit: machine checks for the Gate. Zero dependencies, Node 18+.

   node scripts/audit.mjs <site-folder> [--json]

   Scans .html, .css, .md and script files (.js, .mjs, .ts, .tsx, .jsx) (skipping node_modules, vendor and raw media folders) for rule
   violations a script can see. Exit code 1 when any HIGH finding exists. A clean run is necessary, not
   sufficient: the browser click-through still decides the Gate.
   Deliberate examples of slop can be wrapped in artled-audit-ignore-start / artled-audit-ignore-end comments. */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const root = process.argv[2] || ".";
const asJson = process.argv.includes("--json");
const SKIP = new Set(["node_modules", "vendor", "raw", ".git", ".playwright-mcp", "dist-cache", ".artled", ".claude", ".agents"]);
const CODE = new Set([".js", ".mjs", ".ts", ".tsx", ".jsx", ".css"]);
const findings = [];
const add = (rule, level, file, line, msg) => findings.push({ rule, level, file: relative(root, file), line, msg });

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if ([".html", ".css", ".md", ...CODE].includes(extname(name))) out.push(p);
  }
  return out;
}

const BUZZ = /\b(revolutionary|next[- ]generation|seamless(ly)?|cutting[- ]edge|ai[- ]powered|game[- ]changer|next[- ]level|unlock(s|ing)?|elevate|empower(s|ing)?|delve|supercharge|effortless(ly)?|world[- ]class|industry[- ]leading|best[- ]in[- ]class)\b/i;
const CTA = />\s*(get started|learn more|try now|explore|discover)\s*</i;
const FAKE_STAT = /\b\d{1,3}(,\d{3})*\s*(\+|k\+|m\+)\s*(users|customers|teams|companies|downloads|developers)\b|\b99\.9+%\s*uptime\b|\b(10|100|1,000|10,000)x\b/i;
const PROMISE = /\b(guaranteed (profit|returns?|results)|passive income|risk[- ]free|get rich)\b/i;

function lines(text) { return text.split(/\r?\n/); }
function textOf(html) { return html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, ""); }

// Text between these markers is skipped: use them only around deliberate examples of slop (a "before"
// sample, a struck-through bad headline). Line numbers stay correct because newlines are kept.
const IGNORE = /artled-audit-ignore-start[\s\S]*?artled-audit-ignore-end/g;
const blankOut = (m) => m.replace(/[^\n]/g, " ");

for (const file of walk(root)) {
  const src = readFileSync(file, "utf8").replace(IGNORE, blankOut);
  const ext = extname(file);
  const L = lines(src);

  // H1: em dashes anywhere in shipped text.
  L.forEach((l, i) => { if (l.includes("\u2014")) add("H1", "HIGH", file, i + 1, "em dash"); });

  // artled-copy prose checks for Markdown and visible HTML text. Code fences are skipped.
  if (ext === ".md" || ext === ".html") {
    let inFence = false;
    const prose = ext === ".html" ? lines(textOf(src)) : L;
    prose.forEach((raw, i) => {
      if (/^\s*```/.test(raw)) { inFence = !inFence; return; }
      if (inFence) return;
      const l = raw.replace(/<[^>]+>/g, " ");
      if (ext === ".md" && /^\s*[-*]\s+\*\*[^*]{1,40}(:\*\*|\*\*\s*:)/.test(raw)) add("T28", "LOW", file, i + 1, "bold-label list item");
      if (/\bnot (just|only|merely) [^.!?\n]{1,60}?[,;]\s*(it'?s|it is|this is|they'?re|they are|but)\b/i.test(l)) add("T5", "MEDIUM", file, i + 1, "\"not just X, it's Y\" contrast");
      if (/\b(let that sink in|read that again|here'?s the thing|let'?s dive in|without further ado|in today'?s fast[- ]paced)\b/i.test(l)) add("T8", "MEDIUM", file, i + 1, "staged phrase: " + l.match(/\b(let that sink in|read that again|here'?s the thing|let'?s dive in|without further ado|in today'?s fast[- ]paced)\b/i)[0]);
      if (ext === ".md" && /^#{1,6}\s.*[\u{1F300}-\u{1FAFF}☀-➿→]/u.test(raw)) add("T29", "LOW", file, i + 1, "emoji or arrow in a heading");
    });
  }

  if (ext === ".html") {
    const body = textOf(src);
    lines(body).forEach((l, i) => {
      if (BUZZ.test(l.replace(/<[^>]+>/g, " "))) add("Q4", "LOW", file, i + 1, "buzzword: " + l.replace(/<[^>]+>/g, " ").match(BUZZ)[0]);
      if (CTA.test(l)) add("Q3", "LOW", file, i + 1, "generic CTA: " + l.match(CTA)[1]);
      if (FAKE_STAT.test(l.replace(/<[^>]+>/g, " "))) add("H3", "HIGH", file, i + 1, "statistic pattern, needs a real source: " + l.replace(/<[^>]+>/g, " ").match(FAKE_STAT)[0]);
      if (PROMISE.test(l)) add("H15", "HIGH", file, i + 1, "result promise: " + l.match(PROMISE)[0]);
    });

    // H18: document basics.
    if (/<html(?![^>]*\blang=)/i.test(src)) add("H18", "HIGH", file, 1, "<html> without lang");
    if (!/<title>[^<]+<\/title>/i.test(src)) add("H18", "HIGH", file, 1, "missing or empty <title>");
    if (/<!doctype html>/i.test(src)) {
      const h1 = (src.match(/<h1[\s>]/gi) || []).length;
      const scripted = /<script\b[^>]*src=/i.test(src);
      if (h1 > 1) add("H18", "HIGH", file, 1, `${h1} <h1> elements (need exactly one)`);
      else if (h1 === 0 && /<main/i.test(src)) add("H18", scripted ? "MEDIUM" : "HIGH", file, 1, scripted ? "no <h1> in the HTML: verify the rendered page has exactly one" : "no <h1>");
      if (!/<main[\s>]/i.test(src)) add("H18", "HIGH", file, 1, "no <main> landmark");
    }
    if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(src)) add("H18", "HIGH", file, 1, "viewport blocks zoom");

    // H18 / H19: images.
    for (const m of src.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0], line = src.slice(0, m.index).split("\n").length;
      if (!/\balt=/.test(tag)) add("H18", "HIGH", file, line, "<img> without alt");
      if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) add("H19", "HIGH", file, line, "<img> without width and height");
    }
    for (const m of src.matchAll(/<(iframe|video)\b[^>]*>/gi)) {
      const line = src.slice(0, m.index).split("\n").length;
      if (/<iframe/i.test(m[0]) && !/\btitle=/.test(m[0])) add("H18", "HIGH", file, line, "<iframe> without title");
    }
    const firstImg = src.match(/<img\b[^>]*>/i);
    if (firstImg && /class="hero|<section class="hero/i.test(src) && /loading="lazy"/.test(firstImg[0])) add("H19", "HIGH", file, 1, "hero image is lazy");

    // H18: buttons and links need names.
    for (const m of src.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
      const inner = m[2].replace(/<[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/[^>]+>/g, "").replace(/<[^>]+>/g, "").trim();
      if (!inner && !/aria-label=|aria-labelledby=/.test(m[1])) add("H18", "HIGH", file, src.slice(0, m.index).split("\n").length, "button without an accessible name");
    }

    // H6 / H8: in-page anchors must exist; no dead links.
    const ids = new Set([...src.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    const missing = [];
    for (const m of src.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/gi)) {
      const href = m[1], line = src.slice(0, m.index).split("\n").length;
      if (href === "#" || href === "" || /^javascript:/i.test(href)) add("H8", "HIGH", file, line, `dead link href="${href}"`);
      else if (href.startsWith("#") && href.length > 1 && !ids.has(href.slice(1).split("/")[0])) missing.push([line, href]);
    }
    // Many unmatched anchors in a scripted page usually means hash routing: one note, verified in the browser.
    if (missing.length > 3 && /<script\b[^>]*src=/i.test(src)) add("H6", "MEDIUM", file, missing[0][0], `${missing.length} hash links without matching ids (${missing.slice(0, 4).map((x) => x[1]).join(", ")}...): if these are app routes, verify each in the browser`);
    else missing.forEach(([line, href]) => add("H6", "HIGH", file, line, `anchor ${href} has no matching id`));

    // H19: render-blocking third-party scripts in <head>.
    const head = (src.match(/<head>[\s\S]*?<\/head>/i) || [""])[0];
    for (const m of head.matchAll(/<script\b[^>]*src="https?:\/\/[^"]+"[^>]*>/gi)) if (!/\b(defer|async)\b/.test(m[0])) add("H19", "HIGH", file, 1, "render-blocking third-party script in <head>");

    // Q14: unversioned local assets.
    for (const m of src.matchAll(/(?:href|src)="((?!https?:)[^"?#]+\.(css|js))"/g)) add("Q14", "LOW", file, src.slice(0, m.index).split("\n").length, `unversioned asset ${m[1]} (add ?v=n)`);
  }

  // artled-code checks for scripts and styles.
  if (CODE.has(ext)) {
    L.forEach((l, i) => {
      const comment = l.match(/(?:^|\s)(?:\/\/|\/\*|\*|#)\s?(.*)$/);
      if (/^\s*(\/\/|\/\*|#)\s*[=\-*#~]{8,}/.test(l)) add("K3", "LOW", file, i + 1, "decorative banner comment");
      else if (comment && /[\u{1F300}-\u{1FAFF}✅❌✨]/u.test(comment[1])) add("K3", "LOW", file, i + 1, "emoji in a comment");
      if (/^\s*(\/\/|#)\s*step \d+\s*[:.)-]/i.test(l)) add("K2", "LOW", file, i + 1, "step-by-step narration comment");
      if (/console\.(log|info|warn|error)\([^)]*[\u{1F300}-\u{1FAFF}✅❌✨]/u.test(l)) add("K12", "LOW", file, i + 1, "emoji in a log message");
    });
    for (const m of src.matchAll(/catch\s*(\([^)]*\))?\s*\{\s*\}/g)) add("K7", "MEDIUM", file, src.slice(0, m.index).split("\n").length, "empty catch block swallows the error");
  }

  if (ext === ".css") {
    // H11: focus outline removed without a replacement in the same rule.
    const hasFocusWithinRing = /:focus-within\s*\{[^}]*outline\s*:\s*\d/.test(src);
    for (const m of src.matchAll(/([^{}]+)\{([^}]*outline\s*:\s*(none|0)[^}]*)\}/g)) {
      const sel = m[1].trim(), body = m[2], line = src.slice(0, m.index).split("\n").length;
      if (/box-shadow|border|outline-offset|background/.test(body) || !/:focus(?!-within)/.test(sel)) continue;
      if (hasFocusWithinRing) add("H11", "LOW", file, line, `outline removed on ${sel}; a :focus-within ring exists, confirm it wraps this control`);
      else add("H11", "HIGH", file, line, `focus outline removed on ${sel}`);
    }
    if (!/prefers-reduced-motion/.test(src) && /(animation|transition)\s*:/.test(src)) add("H18", "HIGH", file, 1, "motion without a prefers-reduced-motion rule");
    if (/(^|[^-])cursor\s*:\s*pointer/.test(src) === false && /button|\.btn/.test(src)) add("H18", "LOW", file, 1, "no cursor: pointer rule found for controls");
    const blur = (src.match(/(^|[^-])backdrop-filter\s*:\s*blur/g) || []).length;
    if (blur > 4) add("P7", "MEDIUM", file, 1, `${blur} blur declarations: check the glass dose (header, hero bar, cards on art)`);
    if (/linear-gradient\([^)]*(#7c3aed|#8b5cf6|#6366f1|#a855f7)[^)]*(#3b82f6|#06b6d4|#ec4899)/i.test(src)) add("P1", "MEDIUM", file, 1, "blue/purple/pink default gradient");
  }
}

const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.file.localeCompare(b.file) || a.line - b.line);
if (asJson) console.log(JSON.stringify(findings, null, 2));
else {
  for (const f of findings) console.log(`${f.level.padEnd(6)} ${f.rule.padEnd(4)} ${f.file}:${f.line}  ${f.msg}`);
  const n = (lv) => findings.filter((f) => f.level === lv).length;
  console.log(`\nartled audit: ${n("HIGH")} high, ${n("MEDIUM")} medium, ${n("LOW")} low` + (findings.length ? "" : " (clean)"));
}
process.exit(findings.some((f) => f.level === "HIGH") ? 1 : 0);
