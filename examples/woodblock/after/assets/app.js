/* Quire app demo: panels, document table, editor, new draft, delete with
   name confirmation plus undo, export through the shared dialog.
   Storage is localStorage wrapped in try/catch (H23, U5, U12). ?v=2 */
(function () {
  "use strict";

  var STORAGE_KEY = "quire-demo-drafts";

  var SAMPLE_DOCS = [
    {
      id: "d1",
      title: "On gathering",
      words: 0,
      updated: "1 Dec 2026",
      body:
        "A quire is a gathering of sheets. Fold five in half and you have one, sewn down the spine " +
        "with a single thread. The word sits near the origin of the words quiet and quiz only by " +
        "accident of spelling, which is a pity, since it would have suited this essay.\n\n" +
        "Gathering is also what a writer does: notes to one side, sources to the other, and a " +
        "day where they become one thing that flies. This draft begins there, at the desk by the " +
        "window where the pages lift."
    },
    {
      id: "d2",
      title: "Issue 13, opening note",
      words: 0,
      updated: "30 Nov 2026",
      body:
        "This week: why a slow newsletter beats a fast one, one print of a writing room in the " +
        "rain, and a reading of the crane chapters. The essay runs about eleven hundred words. " +
        "Bring tea."
    },
    {
      id: "d3",
      title: "Reading speeds, a note",
      words: 0,
      updated: "28 Nov 2026",
      body:
        "The demo counts reading time at 238 words per minute and says so on screen. Any fixed " +
        "number is an argument, not a law. Mine is slower in the evening, and faster after the " +
        "second coffee. This note is here so the essay has something to disagree with."
    }
  ];

  function countWords(t) {
    return t && t.trim() ? t.trim().split(/\s+/).filter(Boolean).length : 0;
  }

  SAMPLE_DOCS.forEach(function (d) { d.words = countWords(d.body); });

  var state = {
    docs: [],
    current: null,
    deleted: null,
    storageWorks: true
  };

  /* ---------- storage, always guarded ---------- */

  function loadDocs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          state.docs = parsed.map(function (d) {
            return { id: d.id, title: String(d.title), body: String(d.body == null ? "" : d.body), updated: d.updated || "now", words: countWords(d.body) };
          });
          return;
        }
      }
    } catch (e) {
      state.storageWorks = false;
    }
    state.docs = SAMPLE_DOCS.map(function (d) { return { id: d.id, title: d.title, body: d.body, updated: d.updated, words: d.words }; });
  }

  function saveDocs() {
    if (!state.storageWorks) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.docs.map(function (d) {
        return { id: d.id, title: d.title, body: d.body, updated: d.updated };
      })));
    } catch (e) { state.storageWorks = false; }
  }

  /* ---------- panels (U1): the rail marks the current section ---------- */

  function initPanels() {
    var links = [].slice.call(document.querySelectorAll(".rail a[data-panel]"));
    var panels = {};
    /* Only top-level panels with an id are routes; nested .panel boxes are not. */
    [].forEach.call(document.querySelectorAll("section.panel[id]"), function (p) {
      panels[p.id] = p;
    });
    function show(id) {
      Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== id; });
      links.forEach(function (a) {
        var on = a.getAttribute("data-panel") === id;
        if (on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      var appnav = document.querySelector(".appnav a");
      if (appnav) appnav.setAttribute("aria-current", id === "drafts" ? "true" : "false");
    }
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        show(a.getAttribute("data-panel"));
        try { history.replaceState(null, "", "#" + a.getAttribute("data-panel")); } catch (err) { /* ignore */ }
      });
    });
    var hash = (location.hash || "").replace("#", "");
    if (panels[hash]) show(hash);
    else show("drafts");
  }

  /* ---------- document table (U3) ---------- */

  function renderDocs() {
    var list = document.getElementById("doc-list");
    if (!list) return;
    var html = "";
    state.docs.forEach(function (d) {
      var r = window.QuireDraft.analyze(d.body);
      var sel = state.current && state.current.id === d.id ? ' aria-selected="true"' : "";
      html +=
        '<tr' + sel + ' data-id="' + esc(d.id) + '">' +
        '<th scope="row">' + esc(d.title) + "</th>" +
        '<td class="num">' + d.words.toLocaleString() + "</td>" +
        '<td class="num">' + esc(r.readingTime) + "</td>" +
        '<td>' + esc(d.updated) + "</td>" +
        '<td><div class="row-actions">' +
        '<button type="button" data-open="' + esc(d.id) + '">Open</button>' +
        '<button type="button" data-del="' + esc(d.id) + '" class="danger">Delete</button>' +
        "</div></td></tr>";
    });
    if (!state.docs.length) {
      html =
        '<tr><td colspan="5" style="color: var(--muted);">No drafts yet. Write one in the editor and press ' +
        "Save draft; the table fills from the editor.</td></tr>";
    }
    list.innerHTML = html;

    [].forEach.call(list.querySelectorAll("[data-open]"), function (b) {
      b.addEventListener("click", function () { openDoc(b.getAttribute("data-open")); });
    });
    [].forEach.call(list.querySelectorAll("[data-del]"), function (b) {
      b.addEventListener("click", function () { askDelete(b.getAttribute("data-del"), b); });
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- editor ---------- */

  var titleEl, bodyEl, metaEl, statsEl;

  function openDoc(id) {
    var d = state.docs.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    state.current = d;
    titleEl.value = d.title;
    bodyEl.value = d.body;
    renderMeta();
    renderDocs();
    bodyEl.focus();
  }

  function renderMeta() {
    if (!state.current) {
      metaEl.innerHTML = "";
      statsEl.innerHTML =
        '<p class="tool-empty">Open a draft from the table, or write a new one and press Save draft.</p>';
      return;
    }
    var r = window.QuireDraft.analyze(state.current.body);
    metaEl.innerHTML =
      "<span><i class=\"ph ph-note\" aria-hidden=\"true\"></i><b>" + r.words.toLocaleString() + "</b> words</span>" +
      "<span><i class=\"ph ph-clock\" aria-hidden=\"true\"></i>" + esc(r.readingTime) + " at " + r.wpm + " wpm</span>" +
      "<span><i class=\"ph ph-paragraph\" aria-hidden=\"true\"></i><b>" + r.paragraphs + "</b> paragraphs</span>";

    var html = '<dl class="kv">';
    html += '<div class="dl-row"><dt>Words</dt><dd>' + r.words.toLocaleString() + "</dd></div>";
    html += '<div class="dl-row"><dt>Reading time</dt><dd>' + r.readingTime + "</dd></div>";
    html += '<div class="dl-row"><dt>Sentences</dt><dd>' + r.sentences + "</dd></div>";
    html += '<div class="dl-row"><dt>Words per sentence</dt><dd>' + r.avgSentence + ' avg, ' + r.longest + " longest</dd></div>";
    html += '<div class="dl-row"><dt>Paragraphs</dt><dd>' + r.paragraphs + "</dd></div>";
    if (r.flags.length) {
      html += '</dl><ul class="flags">';
      r.flags.forEach(function (f) {
        html += '<li><span class="count">' + f.count + "</span>" +
          '<span class="pat">' + esc(f.pat) + "</span>" + esc(f.note) + "</li>";
      });
      html += "</ul>";
    } else {
      html += '</dl><p class="tool-empty">No flagged patterns in this draft.</p>';
    }
    statsEl.innerHTML = html;
  }

  function initEditor() {
    titleEl = document.getElementById("doc-title");
    bodyEl = document.getElementById("doc-body");
    metaEl = document.getElementById("editor-meta");
    statsEl = document.getElementById("editor-stats");
    var saveBtn = document.getElementById("save-draft");
    var delBtn = document.getElementById("delete-draft");
    var newBtn = document.getElementById("new-draft");

    bodyEl.addEventListener("input", function () {
      if (state.current) {
        state.current.body = bodyEl.value;
        state.current.words = countWords(bodyEl.value);
        renderMeta();
      }
    });
    titleEl.addEventListener("input", function () {
      if (state.current) state.current.title = titleEl.value;
    });

    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        var title = (titleEl.value || "").trim() || "Untitled draft";
        var body = bodyEl.value;
        if (!body.trim()) {
          toast("Write something first; an empty draft is not a draft.");
          bodyEl.focus();
          return;
        }
        var d = state.current;
        if (!d) {
          d = { id: "d" + Date.now(), title: title, body: body, updated: "just now", words: countWords(body) };
          state.docs.unshift(d);
          state.current = d;
        } else {
          d.title = title;
          d.body = body;
          d.words = countWords(body);
          d.updated = "just now";
        }
        saveDocs();
        renderDocs();
        renderMeta();
        toast("Saved: " + truncate(title, 32) + (state.storageWorks ? "" : " (in this tab only; storage is blocked)"));
      });
    }

    if (newBtn) {
      newBtn.addEventListener("click", function () {
        state.current = null;
        titleEl.value = "";
        bodyEl.value = "";
        renderMeta();
        renderDocs();
        titleEl.focus();
        toast("A new draft. Write, then press Save draft.");
      });
    }

    if (delBtn) {
      delBtn.addEventListener("click", function () {
        if (state.current) askDelete(state.current.id, delBtn);
        else toast("Open a draft first; there is nothing to delete yet.");
      });
    }

    if (state.docs.length) openDoc(state.docs[0].id);
    else renderMeta();
  }

  function truncate(s, n) {
    return s.length > n ? s.slice(0, n - 1) + String.fromCharCode(0x2026) : s;
  }

  /* ---------- delete: name confirmation plus undo (U5) ---------- */

  function askDelete(id, opener) {
    var d = state.docs.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    var dlg = document.getElementById("delete-dialog");
    if (!dlg) return;
    var q = document.getElementById("del-q");
    var input = document.getElementById("del-input");
    var confirmBtn = document.getElementById("del-confirm");
    q.textContent = 'Type the name "' + d.title + '" to delete this draft. You can undo right after.';
    input.value = "";
    confirmBtn.disabled = true;

    function check() {
      confirmBtn.disabled = input.value.trim().toLowerCase() !== d.title.trim().toLowerCase();
    }
    input.removeEventListener("input", input._quireCheck);
    input._quireCheck = check;
    input.addEventListener("input", check);

    window.QuireUI.openDialog("delete-dialog", opener);

    function doDelete() {
      var idx = state.docs.indexOf(d);
      if (idx > -1) state.docs.splice(idx, 1);
      state.deleted = { doc: d, index: idx };
      if (state.current && state.current.id === d.id) {
        state.current = state.docs[0] || null;
        if (state.current) openDoc(state.current.id);
        else { titleEl.value = ""; bodyEl.value = ""; renderMeta(); renderDocs(); }
      }
      saveDocs();
      renderDocs();
      dlg.close();
      showUndo(d.title);
    }
    confirmBtn.onclick = doDelete;
  }

  function showUndo(title) {
    var bar = document.getElementById("undo-bar");
    var msg = document.getElementById("undo-msg");
    var btn = document.getElementById("undo-btn");
    if (!bar) return;
    msg.textContent = 'Deleted "' + truncate(title, 40) + '".';
    bar.hidden = false;
    if (!btn._quireBound) {
      btn._quireBound = true;
      btn.addEventListener("click", function () {
        if (state.deleted && state.deleted.doc) {
          state.docs.splice(Math.max(0, state.deleted.index), 0, state.deleted.doc);
          var restored = state.deleted.doc;
          state.deleted = null;
          saveDocs();
          renderDocs();
          openDoc(restored.id);
        }
        bar.hidden = true;
        toast("Draft restored.");
      });
    }
    btn.focus();
  }

  /* ---------- toast ---------- */

  var toastEl, toastTimer;
  function toast(msg) {
    toastEl = toastEl || document.getElementById("toast");
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadDocs();
    initPanels();
    initEditor();
    renderDocs();
    if (!state.storageWorks) toast("Storage is blocked in this browser; drafts last for this tab only.");
  });
})();
