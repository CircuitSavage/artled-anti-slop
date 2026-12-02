/* Pip &amp; Pot app logic: tabs (U1), Today list with 56px Watered buttons and
   undo (U5, U7), plant detail with drop progress, the add-plant dialog with a
   focus trap and focus return (U12), teaching empty states (U8), family,
   settings, both themes (U9) and localStorage. */
(function () {
  "use strict";

  var STORAGE_KEY = "pipandpot-demo-v1";

  /* ---------- Sample data (labelled on screen, H23) ---------- */

  function seedPlants() {
    var today = new Date();
    function daysAgoISO(n) {
      var d = new Date(today.getTime());
      d.setDate(d.getDate() - n);
      return d.toISOString().slice(0, 10);
    }
    return [
      { id: "p1", type: "fern", pot: "medium", light: "bright", last: daysAgoISO(4), owner: "Maya", name: "Kitchen fern" },
      { id: "p2", type: "basil", pot: "small", light: "direct", last: daysAgoISO(1), owner: "Dad", name: "Basil by the sink" },
      { id: "p3", type: "pothos", pot: "large", light: "low", last: daysAgoISO(3), owner: "Sam", name: "Bookshelf pothos" },
      { id: "p4", type: "snake plant", pot: "medium", light: "bright", last: daysAgoISO(10), owner: "Maya", name: "Hallway snake plant" },
      { id: "p5", type: "peace lily", pot: "medium", light: "low", last: daysAgoISO(2), owner: "Dad", name: "Bathroom lily" }
    ];
  }

  var FAMILY = [
    { name: "Maya", initial: "M", variant: "" },
    { name: "Dad", initial: "D", variant: "v-t" },
    { name: "Sam", initial: "S", variant: "v-b" }
  ];

  var TYPE_BAND = {
    fern: "band-leaf",
    basil: "band-leaf",
    pothos: "band-leaf",
    "snake plant": "band-butter",
    "peace lily": "band-butter",
    cactus: "band-terracotta"
  };

  /* ---------- State ---------- */

  var state = { plants: seedPlants(), theme: "light" };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.plants)) state.plants = parsed.plants;
        if (parsed && (parsed.theme === "light" || parsed.theme === "dark")) state.theme = parsed.theme;
      }
    } catch (e) { /* private mode or blocked storage: sample data still works */ }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function plantComputed(p) {
    var res = PipWatering.computeIntervalDays(p.type, p.pot, p.light, null);
    var next = PipWatering.nextWateringDate(p.last, res.days);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var due = next ? PipWatering.daysBetween(today, next) : null;
    return { interval: res.days, next: next, due: due };
  }

  function plantStatus(p) {
    var c = plantComputed(p);
    if (c.due == null) return { cls: "ok", icon: "ph-drop-slash", word: "No date yet" };
    if (c.due < 0) return { cls: "late", icon: "ph-warning", word: "Overdue by " + (Math.abs(c.due) === 1 ? "1 day" : Math.abs(c.due) + " days") };
    if (c.due === 0) return { cls: "due", icon: "ph-drop", word: "Water today" };
    return { cls: "ok", icon: "ph-check", word: "OK for " + (c.due === 1 ? "1 more day" : c.due + " more days") };
  }

  /* ---------- Rendering ---------- */

  var els = {
    todayList: document.getElementById("today-list"),
    todayEmpty: document.getElementById("today-empty"),
    todayDone: document.getElementById("today-done"),
    plantsList: document.getElementById("plants-list"),
    plantsEmpty: document.getElementById("plants-empty")
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function statusBadge(p) {
    var st = plantStatus(p);
    return '<span class="status ' + st.cls + '"><i class="ph ' + st.icon + '" aria-hidden="true"></i>' + st.word + "</span>";
  }

  function plantCardHTML(p, mode) {
    var c = plantComputed(p);
    var nextText = c.next ? PipWatering.formatDate(c.next) : "no date";
    var who = esc(p.owner);
    var waterBtn = mode === "today"
      ? '<button class="water-btn" type="button" data-water="' + p.id + '"><i class="ph ph-drop" aria-hidden="true"></i>Watered</button>' +
        '<div class="undo-row" hidden data-undo-row="' + p.id + '">' +
        '<span id="undo-note-' + p.id + '">Marked watered.</span>' +
        '<button class="undo-btn" type="button" data-undo="' + p.id + '">Undo</button></div>'
      : "";
    var open = mode === "plants"
      ? '<button class="btn" type="button" data-open="' + p.id + '" style="margin-top: 12px;">Open ' + esc(p.name) + "</button>"
      : "";
    return '<article class="plant-card" data-card="' + p.id + '">' +
      '<div class="plant-band ' + (TYPE_BAND[p.type] || "band-leaf") + '" aria-hidden="true"></div>' +
      '<div class="card-body">' +
      '<div class="card-top"><div><h3>' + esc(p.name) + "</h3>" +
      '<p class="who-chip"><i class="ph ph-user" aria-hidden="true"></i>' + who + " waters it</p></div>" +
      statusBadge(p) + "</div>" +
      '<p class="next-line"><strong>Next:</strong> ' + nextText + ", every <b>" + c.interval + "</b> days</p>" +
      waterBtn + open +
      "</div></article>";
  }

  function renderToday() {
    var duePlants = state.plants.filter(function (p) { var d = plantComputed(p).due; return d == null || d <= 0; });
    var upcoming = state.plants.filter(function (p) { return plantComputed(p).due > 0; })
      .sort(function (a, b) { return plantComputed(a).due - plantComputed(b).due; });

    els.todayDone.hidden = true;
    if (state.plants.length === 0) {
      els.todayList.innerHTML = "";
      els.todayEmpty.hidden = false;
      return;
    }
    els.todayEmpty.hidden = true;

    var html = "";
    if (duePlants.length) {
      html += '<h3 class="list-label">Due today</h3>';
      html += duePlants.map(function (p) { return plantCardHTML(p, "today"); }).join("");
    }
    if (upcoming.length) {
      html += '<h3 class="list-label">Coming up</h3>';
      html += upcoming.slice(0, 3).map(function (p) { return plantCardHTML(p, "today"); }).join("");
    }
    if (!duePlants.length && state.plants.length) {
      els.todayDone.hidden = false;
    }
    els.todayList.innerHTML = html;
    updateBannerStatus();
  }

  function renderPlants() {
    if (state.plants.length === 0) {
      els.plantsList.innerHTML = "";
      els.plantsEmpty.hidden = false;
      return;
    }
    els.plantsEmpty.hidden = true;
    els.plantsList.innerHTML = state.plants.map(function (p) { return plantCardHTML(p, "plants"); }).join("");
  }

  function renderFamily() {
    var list = document.getElementById("family-list");
    list.innerHTML = FAMILY.map(function (f) {
      var count = state.plants.filter(function (p) { return p.owner === f.name; }).length;
      return '<div class="family-card"><div class="avatar ' + f.variant + '">' + f.initial + "</div>" +
        '<div class="who-line"><h3>' + esc(f.name) + "</h3>" +
        '<p class="plant-count">' + (count === 1 ? "1 plant" : count + " plants") + " to water</p></div>" +
        '<span class="status ok"><i class="ph ph-potted-plant" aria-hidden="true"></i>' + (count === 0 ? "None yet" : count + (count === 1 ? " plant" : " plants")) + "</span></div>";
    }).join("");
  }

  function updateBannerStatus() {
    var b = document.getElementById("banner-status");
    var due = state.plants.filter(function (p) { var d = plantComputed(p).due; return d != null && d <= 0; }).length;
    b.textContent = state.plants.length === 0
      ? "The sill is empty. Add a plant to begin."
      : due === 0 ? "Nothing due today. The next waterings are on the cards."
      : due === 1 ? "1 plant is due today, and its card says whose turn it is."
      : due + " plants are due today, and their cards say whose turn it is.";
  }

  function renderAll() {
    var chipText = document.getElementById("date-chip-text");
    var now = new Date();
    var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    if (chipText) chipText.textContent = days[now.getDay()] + ", " + now.getDate() + " " + months[now.getMonth()];
    var bannerDate = document.getElementById("banner-date");
    if (bannerDate) bannerDate.textContent = days[now.getDay()] + " " + now.getDate() + " " + months[now.getMonth()];
    renderToday();
    renderPlants();
    renderFamily();
  }

  /* ---------- Water / undo (U5, U7) ---------- */

  var undoTimers = {};

  function waterPlant(id) {
    var p = state.plants.find(function (x) { return x.id === id; });
    if (!p) return;
    p.prevLast = p.last;
    p.last = PipWatering.todayISO();
    saveState();
    renderToday();
    renderPlants();
    var row = document.querySelector('[data-undo-row="' + id + '"]');
    if (row) {
      row.hidden = false;
      var note = document.getElementById("undo-note-" + id);
      if (note) {
        var c = plantComputed(p);
        note.textContent = "Watered. Next: " + (c.next ? PipWatering.formatDate(c.next) : "no date");
      }
      var undoBtn = row.querySelector("[data-undo]");
      if (undoBtn) undoBtn.focus();
      clearTimeout(undoTimers[id]);
      undoTimers[id] = setTimeout(function () { row.hidden = true; }, 6000);
    }
    showToast("Watered. Everyone in the house sees it.");
  }

  function undoWater(id) {
    var p = state.plants.find(function (x) { return x.id === id; });
    if (!p) return;
    if (p.prevLast) p.last = p.prevLast;
    delete p.prevLast;
    saveState();
    renderToday();
    renderPlants();
    var card = document.querySelector('[data-water="' + id + '"]');
    if (card) card.focus();
    showToast("Undone. It is due again.");
  }

  var toastEl = document.getElementById("app-toast");
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ---------- Detail view with drop progress ---------- */

  function renderDetail(id) {
    var p = state.plants.find(function (x) { return x.id === id; });
    var view = document.getElementById("detail-view");
    var list = document.getElementById("list-view");
    if (!p) { showScreen("plants"); return; }

    var c = plantComputed(p);
    var dropCount = 6;
    var elapsed = Math.max(0, Math.min(dropCount, Math.round((1 - Math.max(0, c.due) / c.interval) * dropCount)));
    if (c.due <= 0) elapsed = dropCount;

    var drops = "";
    for (var i = 0; i < dropCount; i++) {
      drops += '<div class="drop-shape' + (i < elapsed ? " filled" : "") + '" aria-hidden="true"><div class="fill"></div></div>';
    }

    var nextRows = [];
    var cursor = new Date(p.last + "T00:00:00");
    for (var w = 1; w <= 4; w++) {
      var d = new Date(cursor.getTime());
      d.setDate(d.getDate() + c.interval * w);
      nextRows.push("<tr><td>" + PipWatering.formatDate(d) + '</td><td class="r">' + (c.interval * w) + "</td></tr>");
    }

    view.innerHTML =
      '<a class="back-link" href="#plants" data-back><i class="ph ph-arrow-left" aria-hidden="true"></i>All plants</a>' +
      '<article class="plant-card"><div class="plant-band ' + (TYPE_BAND[p.type] || "band-leaf") + '" aria-hidden="true"></div><div class="card-body">' +
      "<h3>" + esc(p.name) + "</h3>" + statusBadge(p) +
      '<div class="detail-meta">' +
      "<div><i class=\"ph ph-potted-plant\" aria-hidden=\"true\"></i>" + esc(PipWatering.PLANTS[p.type].label) + "</div>" +
      "<div><i class=\"ph ph-cube\" aria-hidden=\"true\"></i>" + esc(p.pot) + " pot</div>" +
      "<div><i class=\"ph ph-sun\" aria-hidden=\"true\"></i>" + esc(p.light) + " light</div>" +
      "<div><i class=\"ph ph-user\" aria-hidden=\"true\"></i>" + esc(p.owner) + "</div>" +
      "<div><i class=\"ph ph-drop\" aria-hidden=\"true\"></i>Last: " + p.last + "</div>" +
      "</div>" +
      '<p class="list-label" style="margin-top:16px;">Since the last watering</p>' +
      '<div class="drop-track">' + drops + "</div>" +
      '<p class="drop-legend">' + Math.round((elapsed / dropCount) * 100) + "% of the interval, " + (c.due > 0 ? c.due + " day" + (c.due === 1 ? "" : "s") + " to go" : "due now") + "</p>" +
      '<table class="schedule-rows"><caption class="sr-only">Next four waterings, every ' + c.interval + ' days</caption><thead><tr><th scope="col">Next waterings</th><th scope="col" class="r">Days after last</th></tr></thead><tbody>' + nextRows.join("") + "</tbody></table>" +
      '<button class="water-btn" type="button" data-water="' + p.id + '"><i class="ph ph-drop" aria-hidden="true"></i>Watered</button>' +
      '<div class="undo-row" hidden data-undo-row="' + p.id + '"><span id="undo-note-' + p.id + '">Marked watered.</span><button class="undo-btn" type="button" data-undo="' + p.id + '">Undo</button></div>' +
      "</div></article>";

    list.hidden = true;
    view.hidden = false;
    var back = view.querySelector("[data-back]");
    if (back) back.focus();
    showScreen("plants", true);
  }

  function closeDetail() {
    var view = document.getElementById("detail-view");
    var list = document.getElementById("list-view");
    view.hidden = true;
    view.innerHTML = "";
    list.hidden = false;
  }

  /* ---------- Tabs (U1: current tab marked, title matches) ---------- */

  var tabs = document.querySelectorAll(".tabbar a");
  var screens = document.querySelectorAll(".screen");

  function showScreen(name, keepDetail) {
    if (name === "plants" && !keepDetail) closeDetail();
    screens.forEach(function (s) {
      s.classList.toggle("is-active", s.dataset.screen === name);
    });
    tabs.forEach(function (t) {
      if (t.hash === "#" + name) t.setAttribute("aria-current", "page");
      else t.removeAttribute("aria-current");
    });
    document.title = ({
      today: "Today",
      plants: "Plants",
      family: "Family",
      settings: "Settings"
    }[name] || "Pip & Pot") + " · Pip & Pot app";
    if (name !== "plants" && !keepDetail) closeDetail();
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      showScreen(t.hash.slice(1));
    });
  });

  window.addEventListener("hashchange", function () {
    var name = location.hash.slice(1);
    if (["today", "plants", "family", "settings"].indexOf(name) !== -1) showScreen(name);
  });

  /* ---------- Add plant dialog (U12: focus in, trap, return) ---------- */

  var addDialog = document.getElementById("add-dialog");
  var addBtns = ["add-plant-btn", "add-plant-btn-today", "add-plant-btn-empty"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var addClose = document.getElementById("add-close");
  var addCancel = document.getElementById("add-cancel");
  var addForm = document.getElementById("add-form");
  var addPreview = document.getElementById("add-preview");
  var lastOpener = null;

  function openAdd() {
    lastOpener = document.activeElement;
    var dateField = document.getElementById("a-last");
    dateField.value = PipWatering.todayISO();
    updateAddPreview();
    addDialog.showModal();
    var first = document.getElementById("a-type");
    if (first) first.focus();
  }

  function closeAdd() { addDialog.close(); }

  addBtns.forEach(function (b) { b.addEventListener("click", openAdd); });
  if (addClose) addClose.addEventListener("click", closeAdd);
  if (addCancel) addCancel.addEventListener("click", closeAdd);
  addDialog.addEventListener("close", function () {
    /* U12: focus returns to the control that opened the dialog. */
    if (lastOpener && document.contains(lastOpener)) lastOpener.focus();
    else if (addBtns[0]) addBtns[0].focus();
  });
  addDialog.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); addDialog.close(); }
  });

  function addFieldValues() {
    return {
      type: document.getElementById("a-type").value,
      pot: document.getElementById("a-pot").value,
      light: document.getElementById("a-light").value,
      last: document.getElementById("a-last").value,
      owner: document.getElementById("a-owner").value,
      name: document.getElementById("a-name").value
    };
  }

  function updateAddPreview() {
    var v = addFieldValues();
    var res = PipWatering.computeIntervalDays(v.type, v.pot, v.light, null);
    var next = PipWatering.nextWateringDate(v.last, res.days);
    addPreview.textContent = next
      ? "Next watering: " + PipWatering.formatDate(next) + ", every " + res.days + " days. Same rule as the site tool."
      : "Pick a date to see the next watering.";
  }

  ["a-type", "a-pot", "a-light", "a-last"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", updateAddPreview);
  });

  if (addForm) {
    addForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = addFieldValues();
      var name = (v.name || "").trim() || (PipWatering.PLANTS[v.type].label + " " + (state.plants.length + 1));
      var plant = {
        id: "p" + Date.now(),
        type: v.type,
        pot: v.pot,
        light: v.light,
        last: v.last || PipWatering.todayISO(),
        owner: v.owner,
        name: name
      };
      state.plants.push(plant);
      saveState();
      renderAll();
      addForm.reset();
      updateAddPreview();
      addDialog.close();
      showScreen("plants");
      showToast(name + " added. " + plant.owner + " waters it.");
    });
  }

  /* ---------- Delegated clicks: water, undo, open detail, back ---------- */

  document.addEventListener("click", function (e) {
    var water = e.target.closest("[data-water]");
    if (water) { waterPlant(water.getAttribute("data-water")); return; }
    var undo = e.target.closest("[data-undo]");
    if (undo) { undoWater(undo.getAttribute("data-undo")); return; }
    var open = e.target.closest("[data-open]");
    if (open) { renderDetail(open.getAttribute("data-open")); return; }
    var back = e.target.closest("[data-back]");
    if (back) { e.preventDefault(); closeDetail(); showScreen("plants"); var firstTab = document.querySelector('.tabbar a[href="#plants"]'); if (firstTab) firstTab.focus(); return; }
  });

  /* ---------- Settings: theme (U9), reset ---------- */

  var themeToggle = document.getElementById("theme-toggle");
  var resetBtn = document.getElementById("reset-demo");

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
    }
  }

  themeToggle.addEventListener("click", function () {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    saveState();
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.plants = seedPlants();
      saveState();
      renderAll();
      showToast("Sample plants restored.");
    });
  }

  /* ---------- Embed mode (the site's phone frame) ---------- */

  if (new URLSearchParams(location.search).get("embed") === "1") {
    document.body.classList.add("embed");
  }

  /* ---------- Boot ---------- */

  loadState();
  applyTheme(state.theme);
  renderAll();
  var initial = location.hash.slice(1);
  showScreen(["today", "plants", "family", "settings"].indexOf(initial) !== -1 ? initial : "today");
})();
