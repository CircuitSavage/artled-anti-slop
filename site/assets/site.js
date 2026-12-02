(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header turns to glass once the hero scrolls away. */
  var nav = $("#nav");
  function onScroll() { nav.classList.toggle("solid", scrollY > 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Menu under 900px: Escape and link clicks close it, focus returns to the button. */
  var menuBtn = $("#menu-btn"), links = $("#nav-links");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector("span").textContent = open ? "Close" : "Menu";
    menuBtn.querySelector("i").className = "ph " + (open ? "ph-x" : "ph-list");
  }
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
  });

  /* Hero art drifts up to 24px against the scroll for depth. */
  var heroImg = $(".hero .art img"), ticking = false;
  function drift() {
    ticking = false;
    var r = heroImg.closest("section").getBoundingClientRect();
    if (r.bottom < 0) return;
    heroImg.style.transform = "translate3d(0," + Math.max(-24, Math.min(24, r.top / 12)).toFixed(1) + "px,0)";
  }
  if (!reduce && heroImg) addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });

  /* Tabs with arrow keys (styles and install). */
  function tabs(list, onSelect) {
    var items = $$('[role="tab"]', list);
    function select(tab, focus) {
      items.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      if (onSelect) onSelect(tab);
    }
    items.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
        if (j === null) return;
        e.preventDefault(); select(items[(j + items.length) % items.length], true);
      });
    });
    return select;
  }
  tabs($(".style-tabs"), function (tab) { setCompare(tab.dataset.style, null); });
  tabs($(".install .code-tabs"));

  /* Radio groups (compare pickers). */
  function radios(group, onPick) {
    var items = $$('[role="radio"]', group);
    function pick(btn, focus) {
      items.forEach(function (r) { var on = r === btn; r.setAttribute("aria-checked", String(on)); r.tabIndex = on ? 0 : -1; });
      if (focus) btn.focus();
      onPick(btn);
    }
    items.forEach(function (r, i) {
      r.addEventListener("click", function () { pick(r); });
      r.addEventListener("keydown", function (e) {
        if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].indexOf(e.key) < 0) return;
        e.preventDefault();
        var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
        pick(items[(i + d + items.length) % items.length], true);
      });
    });
    return function (value, attr) { var b = items.filter(function (x) { return x.getAttribute(attr) === value; })[0]; if (b) pick(b); };
  }

  /* Before and after. Audit counts are measured by skills/artled/scripts/audit.mjs on these exact pages. */
  var NAMES = { painted: "Tidewell", woodblock: "Quire", gouache: "Pip & Pot", poster: "Ampline" };
  var AUDIT = window.ARTLED_AUDIT || {};
  var cmp = { style: "painted", surface: "site" };
  var stage = $("#cmp-stage"), range = $("#cmp-range");
  function setCompare(style, surface) {
    if (style) cmp.style = style;
    if (surface) cmp.surface = surface;
    var key = cmp.style + "-" + cmp.surface, page = cmp.surface === "site" ? "" : "app.html";
    $("#cmp-after").src = "media/shots/" + key + ".webp?v=2";
    $("#cmp-before").src = "media/shots/" + key + "-before.webp?v=2";
    $("#cmp-after").alt = "After: " + NAMES[cmp.style] + " " + (cmp.surface === "site" ? "website" : "app") + " built with artled.";
    $("#cmp-before").alt = "Before: the same " + (cmp.surface === "site" ? "website" : "app") + " as a generic AI template.";
    $("#cmp-caption").textContent = NAMES[cmp.style] + " " + (cmp.surface === "site" ? "website." : "app.");
    $("#cmp-open-before").href = "examples/" + cmp.style + "/before/" + page;
    $("#cmp-open-after").href = "examples/" + cmp.style + "/after/" + page;
    var a = AUDIT[key];
    var audit = $("#cmp-audit"); audit.textContent = "";
    if (a) {
      audit.appendChild(document.createTextNode("artled audit findings: before "));
      var b1 = document.createElement("b"); b1.textContent = a.before; audit.appendChild(b1);
      audit.appendChild(document.createTextNode(", after "));
      var b2 = document.createElement("b"); b2.textContent = a.after; audit.appendChild(b2);
    }
    if (style && pickStyle) pickStyle(style, "data-cmp-style");
  }
  var pickStyle = null;
  pickStyle = radios($$(".compare-controls .seg-toggle")[0], function (b) { if (b.dataset.cmpStyle !== cmp.style) setCompare(b.dataset.cmpStyle, null); });
  radios($$(".compare-controls .seg-toggle")[1], function (b) { if (b.dataset.cmpSurface !== cmp.surface) setCompare(null, b.dataset.cmpSurface); });
  range.addEventListener("input", function () { stage.style.setProperty("--pos", range.value + "%"); });
  setCompare("painted", "site");

  /* Copy buttons. */
  var copied = $("#copied");
  function announce(msg) { if (!copied) return; copied.textContent = msg; setTimeout(function () { copied.textContent = ""; }, 2500); }
  $$(".copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = $(btn.getAttribute("data-copy"));
      var text = src ? src.textContent : "";
      var label = btn.querySelector("span");
      function done(ok) {
        announce(ok ? "Copied to the clipboard" : "Copy failed. Select the text and copy it by hand.");
        if (label) { label.textContent = ok ? "Copied" : "Copy"; setTimeout(function () { label.textContent = "Copy"; }, 1800); }
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        ta.remove(); done(ok);
      }
    });
  });

  /* Copy checker: a small subset of the artled-copy rules, run in the browser only. */
  var CHECKS = [
    { rule: "T1", label: "Em dash", re: new RegExp("\\u2014", "g") },
    { rule: "T2", label: "Empty vocabulary", re: /\b(unlock\w*|elevat\w*|empower\w*|delv\w*|leverag\w*|seamless\w*|robust|cutting[- ]edge|next[- ]level|game[- ]chang\w*|revolution\w*|transformative|supercharg\w*|effortless\w*|AI[- ]powered)\b/gi },
    { rule: "T3", label: "Significance inflation", re: /\b(the future of|a new era|pivotal moment)\b/gi },
    { rule: "T4", label: "Unnamed proof", re: /\b(trusted by (thousands|millions)|industry[- ]leading|world[- ]class|experts say)\b/gi },
    { rule: "T5", label: "Not just X, it's Y", re: /\bnot (just|only) [^.!?]{1,60}?(,|;)\s*(it'?s|but)\b/gi },
    { rule: "T8", label: "Theatrical takeaway", re: /\b(read that again|let that sink in|here'?s the thing|the bottom line)\b/gi },
    { rule: "T9", label: "Signposting", re: /\b(let'?s dive in|without further ado|in this article)\b/gi },
    { rule: "T10", label: "Temporal runway", re: /\bin today'?s (fast[- ]paced|ever[- ]changing|digital)\b/gi },
    { rule: "T11", label: "Chatbot residue", re: /\b(i hope this helps|great question|let me know if)\b/gi },
    { rule: "T18", label: "Generic call to action", re: /\b(get started|learn more|try now)\b/gi }
  ];
  var input = $("#chk-in"), out = $("#chk-out"), timer = null;
  function runCheck() {
    var text = input.value;
    out.textContent = "";
    if (!text.trim()) {
      var p = document.createElement("p"); p.className = "muted"; p.textContent = "Tells found here appear as you type. Nothing leaves your browser."; out.appendChild(p); return;
    }
    var found = CHECKS.map(function (c) { return { c: c, m: text.match(c.re) || [] }; }).filter(function (x) { return x.m.length; });
    if (!found.length) {
      var ok = document.createElement("p"); ok.className = "clean"; ok.textContent = "No tells from this list. Read it aloud once more anyway."; out.appendChild(ok); return;
    }
    var ul = document.createElement("ul");
    found.forEach(function (f) {
      var li = document.createElement("li");
      var r = document.createElement("span"); r.className = "rule"; r.textContent = f.c.rule;
      var d = document.createElement("span");
      var uniq = f.m.map(function (s) { return s.trim(); }).filter(function (s, i, a) { return a.indexOf(s) === i; }).slice(0, 4);
      d.textContent = f.c.label + ": " + (f.c.rule === "T1" ? f.m.length + " found" : uniq.map(function (s) { return "“" + s + "”"; }).join(", "));
      li.appendChild(r); li.appendChild(d); ul.appendChild(li);
    });
    out.appendChild(ul);
  }
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(runCheck, 150); });
})();
