/* Quire draft analysis: words, sentences, paragraphs, reading time at 238 wpm,
   and the pattern flags the artled-copy rules name. Shared by index.html and
   app.html. Em dash detection is built from the escape sequence for U+2014,
   never a literal character. Versioned as ?v=2. */

(function () {
  "use strict";

  var WPM = 238;

  function analyze(text) {
    var t = String(text == null ? "" : text);
    var words = t.trim() ? t.trim().split(/\s+/).filter(Boolean) : [];

    var paragraphs = t.split(/\n\s*\n/).map(function (p) {
      return p.trim();
    }).filter(Boolean);

    var sentenceParts = t
      .split(/(?<=[.!?])\s+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });

    var lengths = sentenceParts.map(function (s) {
      var w = s.split(/\s+/).filter(Boolean);
      return w.length;
    }).filter(function (n) { return n > 0; });

    var avgSentence = lengths.length
      ? Math.round(lengths.reduce(function (a, b) { return a + b; }, 0) / lengths.length)
      : 0;
    var longest = lengths.length ? Math.max.apply(null, lengths) : 0;

    var readingMinutes = words.length / WPM;
    var readingTime;
    if (words.length === 0) readingTime = "0 min";
    else if (readingMinutes < 1) readingTime = Math.max(1, Math.round(readingMinutes * 60)) + " sec";
    else readingTime = Math.max(1, Math.round(readingMinutes)) + " min";

    return {
      words: words.length,
      sentences: sentenceParts.length,
      paragraphs: paragraphs.length,
      avgSentence: avgSentence,
      longest: longest,
      readingTime: readingTime,
      wpm: WPM,
      flags: flagPatterns(t)
    };
  }

  /* Pattern flags. Em dash: escape form only, per the repo rule. */
  function flagPatterns(t) {
    var flags = [];

    var emCount = 0;
    var EM = new RegExp("\\u2014", "g");
    var m;
    while ((m = EM.exec(t)) !== null) emCount++;
    if (emCount) {
      flags.push({
        pat: "Em dash",
        count: emCount,
        note: "artled rule H1: use a full stop, comma, colon or parentheses instead."
      });
    }

    var buzz = [
      "unlock", "seamless", "seamlessly", "elevate", "leverage", "delve",
      "supercharge", "effortless", "effortlessly", "game-changer",
      "next-generation", "cutting-edge", "world-class", "revolutionary",
      "next-level", "empower", "best-in-class", "industry-leading"
    ];
    var buzzRe = new RegExp("\\b(" + buzz.join("|") + ")\\b", "gi");
    var buzzCount = (t.match(buzzRe) || []).length;
    if (buzzCount) {
      flags.push({
        pat: "Buzzword",
        count: buzzCount,
        note: "artled rule Q4: replace with the plain verb that says what happens."
      });
    }

    var fastRe = /\bin today'?s (fast[- ]paced|modern|digital) world\b/gi;
    var fastCount = (t.match(fastRe) || []).length;
    if (fastCount) {
      flags.push({
        pat: "Fast-paced world",
        count: fastCount,
        note: "A filler opening. Start with the subject instead."
      });
    }

    var notJustRe = /\bit'?s not just ([a-z0-9' -]+), it'?s ([a-z0-9' -]+)/gi;
    var notJustCount = (t.match(notJustRe) || []).length;
    if (notJustCount) {
      flags.push({
        pat: "Not just X, it's Y",
        count: notJustCount,
        note: "The mirrored-contrast template. Say the real thing once."
      });
    }

    var aiRe = /\b(ai[- ]powered|powered by ai)\b/gi;
    var aiCount = (t.match(aiRe) || []).length;
    if (aiCount) {
      flags.push({
        pat: "AI-powered",
        count: aiCount,
        note: "An adjective that claims nothing. Name the capability."
      });
    }

    return flags;
  }

  /* Render the analysis into the dl/flags markup used by both pages. */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render(container, r, hasText) {
    if (!hasText) {
      container.innerHTML =
        '<p class="tool-empty">Paste a draft to see its numbers. Nothing is sent anywhere; the ' +
        "counting happens in this page." +
        '<span class="hint">Try the sample button to see how the pattern flags read.</span></p>';
      return;
    }
    var html = '<dl class="dl">';
    html += '<div class="dl-row"><dt>Words</dt><dd>' + r.words + "</dd></div>";
    html += '<div class="dl-row"><dt>Reading time</dt><dd>' + r.readingTime + " <em>at " + r.wpm + " wpm</em></dd></div>";
    html += '<div class="dl-row"><dt>Sentences</dt><dd>' + r.sentences + "</dd></div>";
    html += '<div class="dl-row"><dt>Words per sentence</dt><dd>' + r.avgSentence + ' <em>average</em>, ' + r.longest + " <em>longest</em></dd></div>";
    html += '<div class="dl-row"><dt>Paragraphs</dt><dd>' + r.paragraphs + "</dd></div>";
    html += "</dl>";

    if (r.flags.length) {
      html += '<ul class="flags">';
      r.flags.forEach(function (f) {
        html +=
          '<li><span class="count">' + f.count + "</span>" +
          '<span class="pat">' + esc(f.pat) + "</span>" +
          esc(f.note) + "</li>";
      });
      html += "</ul>";
    } else {
      html +=
        '<p class="tool-empty">No flagged patterns: no em dashes, buzzwords or template ' +
        "openings found.</p>";
    }
    container.innerHTML = html;
  }

  var EM_CHAR = String.fromCharCode(0x2014);
  var SAMPLE =
    "In today's fast-paced world, writers need tools that unlock their potential. " +
    "It's not just a text editor, it's a seamless thinking partner that will elevate " +
    "every draft you write" + EM_CHAR + " or so the old pitch claimed." +
    "\n\nThe AI-powered assistant delves into your paragraphs and leverages world-class " +
    "models to supercharge your prose. Writers report effortless results that are " +
    "next-level." +
    "\n\nPaste your own draft and the reader counts only what you give it.";

  /* words: a plain count for the app table and the hero bar. */
  window.QuireDraft = { analyze: analyze, render: render, sample: SAMPLE, WPM: WPM };
})();
