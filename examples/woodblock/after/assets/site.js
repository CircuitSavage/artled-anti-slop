/* Quire page behaviour: theme, masthead menu, draft reader, export dialog,
   hero rain pause. Shared by index.html and app.html. ?v=2 */
(function () {
  "use strict";

  /* Theme: light default, dark optional, stored per visitor in try/catch. */
  function getStoredTheme() {
    try { return localStorage.getItem("quire-theme"); } catch (e) { return null; }
  }
  function storeTheme(t) {
    try { localStorage.setItem("quire-theme", t); } catch (e) { /* keep going */ }
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    storeTheme(t);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      var on = t === "dark";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var icon = btn.querySelector(".ph");
      var label = btn.querySelector(".t-label");
      if (icon) icon.className = "ph " + (on ? "ph-sun" : "ph-moon-stars");
      if (label) label.textContent = on ? "Day" : "Night";
    }
  }
  function initTheme() {
    applyTheme(getStoredTheme() === "dark" ? "dark" : "light");
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(now);
      });
    }
  }

  /* Masthead menu (mobile): Escape closes and returns focus. */
  function initMenu() {
    var btn = document.getElementById("menu-btn");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;
    function setOpen(open, focusBtn) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open && focusBtn) btn.focus();
    }
    btn.addEventListener("click", function () {
      setOpen(!nav.classList.contains("open"), false);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false, false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) setOpen(false, true);
    });
  }

  /* Header keyline after scroll (site page only). */
  function initNavScroll() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Draft reader: counts update as you type, plus sample and clear. */
  function initDraftReader() {
    var input = document.getElementById("draft-input");
    var out = document.getElementById("draft-out");
    var btn = document.getElementById("draft-read");
    var sampleBtn = document.getElementById("draft-sample");
    var clearBtn = document.getElementById("draft-clear");
    if (!input || !out) return;

    function run() {
      var t = input.value;
      var r = window.QuireDraft.analyze(t);
      window.QuireDraft.render(out, r, t.trim().length > 0);
    }
    if (btn) btn.addEventListener("click", run);
    input.addEventListener("input", run);
    if (sampleBtn) {
      sampleBtn.addEventListener("click", function () {
        input.value = window.QuireDraft.sample;
        run();
        input.focus();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        input.value = "";
        run();
        input.focus();
      });
    }
    run();
  }

  /* Hero glass bar: live word count mirrors the tool below. */
  function initLiveCount() {
    var input = document.getElementById("draft-input");
    var out = document.getElementById("lb-words");
    if (!input || !out) return;
    var count = function () { out.textContent = window.QuireDraft.analyze(input.value).words.toLocaleString(); };
    input.addEventListener("input", count);
    count();
  }

  /* WB5: the rain pauses on demand and off under reduced motion. */
  function initRain() {
    var rain = document.getElementById("rain");
    var btn = document.getElementById("rain-pause");
    if (!rain || !btn) return;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)");
    var paused = false;
    function apply() {
      if (reduce.matches) { rain.hidden = true; btn.hidden = true; return; }
      rain.hidden = paused;
      btn.hidden = false;
      btn.setAttribute("aria-pressed", String(paused));
      btn.querySelector("i").className = "ph " + (paused ? "ph-play" : "ph-pause");
      btn.querySelector("span").textContent = paused ? "Play rain" : "Pause rain";
    }
    btn.addEventListener("click", function () { paused = !paused; apply(); });
    if (reduce.addEventListener) reduce.addEventListener("change", apply);
    apply();
  }

  /* Dialogs: export options. Focus is trapped by the native dialog;
     Escape cancels and focus returns to the opener (U12). */
  var dialogFocus = {};

  function bindDialog(dlg) {
    if (dlg._quireBound) return;
    dlg._quireBound = true;

    dlg.addEventListener("cancel", function (e) { e.preventDefault(); dlg.close(); });

    dlg.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        var focusables = [].slice.call(
          dlg.querySelectorAll("input:not([disabled]), button:not([disabled]), select, textarea, [href]")
        );
        if (!focusables.length) return;
        var firstF = focusables[0];
        var lastF = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === firstF) {
          e.preventDefault(); lastF.focus();
        } else if (!e.shiftKey && document.activeElement === lastF) {
          e.preventDefault(); firstF.focus();
        }
      }
    });

    dlg.addEventListener("close", function () {
      var el = dialogFocus[dlg.id];
      if (el && el.focus) el.focus();
      dialogFocus[dlg.id] = null;
    });
  }

  function openDialog(id, opener) {
    var dlg = document.getElementById(id);
    if (!dlg) return;
    bindDialog(dlg);
    dialogFocus[id] = opener || document.activeElement;
    dlg.showModal();
    var first = dlg.querySelector("input:not([disabled]), button:not([disabled]), select, textarea");
    if (first) first.focus();
  }

  function initExportLinks() {
    [].forEach.call(document.querySelectorAll("[data-export]"), function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        openDialog("export-dialog", el);
      });
    });
    var dialog = document.getElementById("export-dialog");
    if (dialog) {
      var doExport = document.getElementById("export-do");
      if (doExport) {
        doExport.addEventListener("click", function () {
          var picked = dialog.querySelector('input[name="fmt"]:checked');
          var fmt = picked ? picked.value : "md";
          var blob;
          var text = document.getElementById("draft-input");
          var appBody = document.getElementById("doc-body");
          var body = text && text.value ? text.value : (appBody ? appBody.value : "");
          if (fmt === "html") {
            body = "<!doctype html>\n<meta charset=\"utf-8\">\n<title>Draft</title>\n" +
              "<p>" + body.split(/\n\s*\n/).map(function (p) {
                return p.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;");
              }).join("</p>\n<p>") + "</p>";
          }
          try {
            blob = new Blob([body], { type: fmt === "html" ? "text/html" : "text/plain" });
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = fmt === "html" ? "quire-draft.html" : fmt === "txt" ? "quire-draft.txt" : "quire-draft.md";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
          } catch (err) {
            alert("Export failed in this browser. Copy your draft from the editor instead.");
          }
          dialog.close();
        });
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMenu();
    initNavScroll();
    initDraftReader();
    initLiveCount();
    initRain();
    initExportLinks();
  });

  window.QuireUI = { openDialog: openDialog, applyTheme: applyTheme };
})();
