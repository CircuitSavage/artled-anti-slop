/* Ampline dashboard, Poster style: views, forecast chart, mix, planner, sortable table, dialog, undo.
   Logic is unchanged from the tested build; the surface wears Poster tokens. Versioned ?v=2. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  /* theme (U9, dark default) */
  var tbtn = $("#theme-btn");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var dark = t === "dark";
    var ic = tbtn && tbtn.querySelector("i"), lb = tbtn && tbtn.querySelector("span");
    if (ic) ic.className = "ph " + (dark ? "ph-sun" : "ph-moon");
    if (lb) lb.textContent = dark ? "Light" : "Dark";
    if (tbtn) tbtn.setAttribute("aria-label", dark ? "Switch to the light theme" : "Switch to the dark theme");
  }
  if (tbtn) {
    applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
    tbtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("amp-theme", next); } catch (e) { /* storage blocked: keep the default */ }
    });
  }

  /* Account placeholder: honest message, not a dead button (H8). */
  var acct = $("#acct-btn");
  if (acct) {
    acct.addEventListener("click", function () {
      var old = acct.querySelector("span").textContent;
      acct.querySelector("span").textContent = "No account in this demo";
      setTimeout(function () { acct.querySelector("span").textContent = old; }, 2000);
    });
  }

  /* views (U1) */
  var views = $$(".view");
  var sideLinks = $$("#side-list a");
  function showView(name) {
    views.forEach(function (v) { v.classList.toggle("on", v.id === "view-" + name); });
    sideLinks.forEach(function (a) {
      var mine = a.getAttribute("data-view") === name;
      if (mine) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var b = $(".banner-h");
    if (b) b.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    if (name === "forecast") ensureForecast2();
  }
  sideLinks.forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); showView(a.getAttribute("data-view")); });
  });

  /* live data */
  var cache = { periods: null, current: null, gen: null };
  var prevIntensity = null;

  function stateOn(el, name) {
    if (!el) return;
    $$("[data-chart]", el).forEach(function (n) { n.hidden = n.getAttribute("data-chart") !== name; });
  }

  function mainLoad() {
    var dot = $("#today-dot"), st = $("#today-state");
    if (dot) dot.className = "dot off";
    if (st) st.textContent = "Connecting…";

    Promise.all([Amp.current(), Amp.forecast()])
      .then(function (r) {
        cache.current = r[0]; cache.periods = r[1];
        renderMetric(); renderForecast(); renderHours(); renderPlanner();
        fc2Done = false;
        ensureForecast2(); // if the Forecast tab is open, it fills now too
        if (dot) dot.className = "dot";
        if (st) st.textContent = "Live, updated " + fmtT(new Date(r[0].from));
        var bs = $("#banner-status");
        if (bs) bs.textContent = "Live · updated " + fmtT(new Date(r[0].from));
      })
      .catch(function () {
        if (dot) dot.className = "dot err";
        if (st) st.textContent = "Connection failed";
        var bs = $("#banner-status");
        if (bs) bs.textContent = "Carbon Intensity API unavailable";
        renderMetricError(); stateOn($("#forecast-chart"), "error");
        var hb = $("[data-hours=error]"); if (hb) hb.hidden = false;
      });
    Amp.generation().then(renderGen).catch(genError);
  }

  /* Retry buttons (H9): every data view has one. */
  $$("[data-action=retry-main]").forEach(function (b) { b.addEventListener("click", mainLoad); });
  $$("[data-action=retry-forecast]").forEach(function (b) { b.addEventListener("click", mainLoad); });
  $$("[data-action=retry-gen]").forEach(function (b) { b.addEventListener("click", function () { Amp.generation().then(renderGen).catch(genError); }); });
  $$("[data-action=retry-hours]").forEach(function (b) { b.addEventListener("click", mainLoad); });

  /* main metric (U11, PO5: the live number is gold) */
  function renderMetricError() {
    var mr = $("#metric-ready"); if (mr) mr.hidden = true;
    var e = $("#metric-error"); if (e) e.hidden = false;
    var ms = $("#metric-state"); if (ms) ms.textContent = "Connection failed.";
  }
  function renderMetric() {
    var d = cache.current;
    var now = d.intensity.actual != null ? d.intensity.actual : d.intensity.forecast;
    var idx = d.intensity.index;
    var e = $("#metric-error"); if (e) e.hidden = true;
    var mr = $("#metric-ready"); if (mr) mr.hidden = false;
    var ms = $("#metric-state"); if (ms) ms.textContent = "The settled half-hour figure.";

    var dir = prevIntensity == null ? 0 : (now > prevIntensity ? 1 : now < prevIntensity ? -1 : 0);
    Amp.setLive($("[data-live=m-now]"), String(now), dir);
    prevIntensity = now;

    $("[data-live=m-index]").textContent = "Index: " + idx;
    $("[data-live=m-swatch]").style.background = "var(--" + Amp.bandCssVar(idx) + ")";

    var from = new Date(d.from), to = new Date(d.to);
    $("[data-live=m-period]").textContent = fmtT(from) + "–" + fmtT(to) + ", settled";

    var avg48 = Amp.avgForecast48h(cache.periods);
    if (avg48 != null) {
      var diff = Math.round(now - avg48);
      var pct = Math.abs(Math.round(diff / avg48 * 100));
      $("[data-live=m-vs]").textContent = (diff <= 0 ? "−" : "+") + Math.abs(diff) + " g (" + pct + "% " + (diff <= 0 ? "lower" : "higher") + ")";
    }

    var win = Amp.nextCleanWindow(cache.periods);
    if (win) {
      var pre = win.from.toDateString() === new Date().toDateString() ? "" : "Tomorrow ";
      $("[data-live=m-window]").textContent = pre + fmtT(win.from) + " to " + fmtT(win.to) + " (avg " + Math.round(win.avg) + ")";
    }
  }

  /* forecast chart (U6)     SVG: y axis with clean numbers, gridlines, half-hour points coloured by index band, a "now"
     marker, hover and focus tooltips with time and value. The table below is the accessible twin. */
  var CH = { W: 920, H: 300, L: 52, R: 16, T: 18, B: 34 };

  function niceMax(v) { var step = v > 400 ? 100 : v > 200 ? 50 : 25; return Math.ceil(v / step) * step; }

  function buildChart(host, periods, hours, opts) {
    host.innerHTML = "";
    opts = opts || {};
    var now = new Date();
    var pts = periods.filter(function (p) {
      return p.dateTo > now && p.dateFrom.getTime() <= now.getTime() + hours * 3600e3;
    });
    if (!pts.length) return;

    var vals = pts.map(Amp.value);
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var yMax = niceMax(hi * 1.08);
    var innerW = CH.W - CH.L - CH.R, innerH = CH.H - CH.T - CH.B;
    function X(i) { return CH.L + i / (pts.length - 1) * innerW; }
    function Y(v) { return CH.T + (1 - v / yMax) * innerH; }

    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + CH.W + " " + CH.H);
    host.appendChild(svg);

    // Gridlines and y labels (hairlines, units on the axis).
    var step = yMax > 500 ? 125 : yMax > 300 ? 100 : 50;
    for (var g = 0; g <= yMax; g += step) {
      var gl = document.createElementNS(SVGNS, "line");
      gl.setAttribute("x1", CH.L); gl.setAttribute("x2", CH.W - CH.R);
      gl.setAttribute("y1", Y(g)); gl.setAttribute("y2", Y(g));
      gl.setAttribute("class", g === 0 ? "baseline" : "gridline");
      svg.appendChild(gl);
      var t = document.createElementNS(SVGNS, "text");
      t.setAttribute("x", CH.L - 8); t.setAttribute("y", Y(g) + 4);
      t.setAttribute("text-anchor", "end"); t.setAttribute("class", "axis-t");
      t.textContent = g;
      svg.appendChild(t);
    }
    var yu = document.createElementNS(SVGNS, "text");
    yu.setAttribute("x", 4); yu.setAttribute("y", 12); yu.setAttribute("class", "axis-t");
    yu.textContent = "gCO₂/kWh";
    svg.appendChild(yu);

    // X labels: every 6 hours.
    var seen = {};
    pts.forEach(function (p, i) {
      var h = p.dateFrom.getHours();
      if (h % 6 !== 0 || p.dateFrom.getMinutes() !== 0 || seen[h + "" + p.dateFrom.getDate()]) return;
      seen[h + "" + p.dateFrom.getDate()] = 1;
      var t = document.createElementNS(SVGNS, "text");
      t.setAttribute("x", X(i)); t.setAttribute("y", CH.H - 10);
      t.setAttribute("text-anchor", "middle"); t.setAttribute("class", "axis-t");
      t.textContent = fmtT(p.dateFrom);
      svg.appendChild(t);
    });

    // Area wash under the line (10% gold).
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(Amp.value(p)).toFixed(1); }).join(" ");
    var area = document.createElementNS(SVGNS, "path");
    area.setAttribute("d", d + " L" + X(pts.length - 1).toFixed(1) + " " + Y(0) + " L" + X(0).toFixed(1) + " " + Y(0) + " Z");
    area.setAttribute("class", "area");
    svg.appendChild(area);

    // Main series: the one line in gold (PO3: the live number's colour).
    var line = document.createElementNS(SVGNS, "path");
    line.setAttribute("d", d);
    line.setAttribute("class", "series");
    svg.appendChild(line);
    if (!reduce) {
      // Draw the line once on first load (400ms, sunrise then stillness).
      host.classList.add("draw");
      line.style.setProperty("--len", 3000);
    }

    // Bands: a strip under the axis coloured by the index of each half-hour run,
    // with the words in the legend, tooltip and table (never colour alone).
    if (opts.bands !== false) {
      var stripY = CH.H - CH.B + 6;
      var run = null;
      pts.forEach(function (p, i) {
        var band = p.intensity.index;
        if (!run || run.band !== band) {
          if (run) drawStrip(run);
          run = { band: band, i0: i, i1: i };
        } else { run.i1 = i; }
      });
      if (run) drawStrip(run);
      function drawStrip(r) {
        var rect = document.createElementNS(SVGNS, "rect");
        rect.setAttribute("x", X(r.i0)); rect.setAttribute("y", stripY);
        rect.setAttribute("width", Math.max(1, X(r.i1) - X(r.i0)));
        rect.setAttribute("height", 6);
        rect.setAttribute("fill", "var(--" + Amp.bandCssVar(r.band) + ")");
        svg.appendChild(rect);
      }
    }

    // Now marker.
    var nowI = -1;
    for (var i = 0; i < pts.length; i++) if (pts[i].dateFrom <= now && pts[i].dateTo > now) { nowI = i; break; }
    if (nowI >= 0) {
      var nl = document.createElementNS(SVGNS, "line");
      nl.setAttribute("x1", X(nowI)); nl.setAttribute("x2", X(nowI));
      nl.setAttribute("y1", CH.T); nl.setAttribute("y2", CH.H - CH.B);
      nl.setAttribute("class", "nowline");
      svg.appendChild(nl);
      var nt = document.createElementNS(SVGNS, "text");
      nt.setAttribute("x", X(nowI) + 4); nt.setAttribute("y", CH.T + 10);
      nt.setAttribute("class", "now-label");
      nt.textContent = "now";
      svg.appendChild(nt);
    }

    // Window shading for the cleaner window (forecast view opts).
    if (opts.window) {
      var w = opts.window;
      var i0 = -1, i1 = -1;
      pts.forEach(function (p, i) {
        if (p.dateFrom.getTime() === w.from.getTime()) i0 = i;
        if (p.dateTo.getTime() === w.to.getTime()) i1 = i;
      });
      if (i0 >= 0 && i1 >= 0) {
        var r = document.createElementNS(SVGNS, "rect");
        r.setAttribute("x", X(i0)); r.setAttribute("y", CH.T);
        r.setAttribute("width", X(i1) - X(i0)); r.setAttribute("height", innerH);
        r.setAttribute("fill", "var(--gold)"); r.setAttribute("opacity", ".12");
        svg.insertBefore(r, area);
      }
    }

    // Hover / focus layer: invisible hit columns per point, tooltip with time + value.
    var tip = document.createElement("div");
    tip.setAttribute("class", "tooltip");
    host.appendChild(tip);
    // The SVG viewBox is 920 wide; scale chart units to host pixels for the tooltip.
    function hostX(x) { return x / CH.W * (host.clientWidth || CH.W); }
    function hostY(y) { return y / CH.H * (host.clientWidth ? host.clientWidth / CH.W * CH.H : CH.H); }
    var hitW = Math.max(6, innerW / pts.length);
    pts.forEach(function (p, i) {
      var hit = document.createElementNS(SVGNS, "rect");
      hit.setAttribute("x", X(i) - hitW / 2); hit.setAttribute("y", CH.T);
      hit.setAttribute("width", hitW); hit.setAttribute("height", innerH);
      hit.setAttribute("fill", "transparent");
      hit.setAttribute("tabindex", i === 0 ? "0" : "-1");
      hit.setAttribute("role", "img");
      hit.setAttribute("aria-label", Amp.fmtDayHM(p.dateFrom) + " " + fmtT(p.dateFrom) + " to " + fmtT(p.dateTo) + ": " + Amp.value(p) + " grams CO2 per kWh, " + p.intensity.index);
      hit.addEventListener("pointerenter", function () { showTip(p, X(i), Y(Amp.value(p))); });
      hit.addEventListener("pointerleave", hideTip);
      hit.addEventListener("focus", function () { showTip(p, X(i), Y(Amp.value(p))); });
      hit.addEventListener("blur", hideTip);
      svg.appendChild(hit);
    });
    function showTip(p, x, y) {
      tip.textContent = Amp.value(p) + " gCO₂/kWh";
      var t = document.createElement("div");
      t.setAttribute("class", "t");
      t.textContent = Amp.fmtDayHM(p.dateFrom) + " " + fmtT(p.dateFrom) + "–" + fmtT(p.dateTo) + " · " + p.intensity.index;
      tip.appendChild(t);
      tip.style.display = "block";
      var px = hostX(x), py = hostY(y);
      var left = Math.min((host.clientWidth || CH.W) - tip.offsetWidth - 4, Math.max(4, px - tip.offsetWidth / 2));
      tip.style.left = left + "px";
      tip.style.top = Math.max(2, py - 54) + "px";
    }
    function hideTip() { tip.style.display = "none"; }
  }

  var periodHours = 24;
  function renderForecast() {
    var host = $("#forecast-chart");
    if (!cache.periods) { stateOn(host, "error"); return; }
    stateOn(host, "none");
    buildChart(host, cache.periods, periodHours);
    var leg = $("#band-legend"); if (leg) leg.hidden = false;
  }
  var fc2Done = false;
  function ensureForecast2() {
    if (fc2Done) return;
    if (!cache.periods) return; // waiting for data; retried on load
    buildChart($("#forecast-chart2"), cache.periods, 48, { window: Amp.nextCleanWindow(cache.periods) });
    renderWindows();
    fc2Done = true;
  }
  function renderWindows() {
    var tb = $("[data-tbody=windows]");
    if (!tb || !cache.periods) return;
    var now = new Date();
    var wins = Amp.topWindows(cache.periods, 5);
    tb.textContent = "";
    wins.slice(0, 5).forEach(function (w, i) {
      var tr = document.createElement("tr");
      function td(cls, txt) { var c = document.createElement("td"); if (cls) c.className = cls; c.textContent = txt; return c; }
      tr.appendChild(td("", (w.from.toDateString() === now.toDateString() ? "" : "Tomorrow ") + fmtT(w.from) + " to " + fmtT(w.to) + (i === 0 ? " (best)" : "")));
      tr.appendChild(td("num", Math.round(w.avg) + ""));
      var td3 = document.createElement("td");
      var sp = document.createElement("span"); sp.className = "idx";
      var sw = document.createElement("span"); sw.className = "swatch"; sw.setAttribute("aria-hidden", "true");
      sw.style.background = "var(--" + Amp.bandCssVar(w.idx) + ")";
      sp.appendChild(sw); sp.appendChild(document.createTextNode(w.idx));
      td3.appendChild(sp);
      tr.appendChild(td3);
      tb.appendChild(tr);
    });
    var leg2 = $("#band-legend2");
    if (leg2) {
      leg2.innerHTML = "";
      ["very low", "low", "moderate", "high", "very high"].forEach(function (w) {
        var s = document.createElement("span"); s.className = "li";
        var sw = document.createElement("span"); sw.className = "sw"; sw.style.background = "var(--" + Amp.bandCssVar(w) + ")";
        s.appendChild(sw); s.appendChild(document.createTextNode(w));
        leg2.appendChild(s);
      });
    }
  }

  /* Period control (works, U7 aria-pressed). */
  $$("[data-period]").forEach(function (b) {
    b.addEventListener("click", function () {
      periodHours = +b.getAttribute("data-period");
      $$("[data-period]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderForecast();
    });
  });

  /* generation mix (ranked bars, no pie) */
  function genError() {
    var e = $("[data-gen=error]"); if (e) e.hidden = false;
    var l = $("[data-gen=loading]"); if (l) l.hidden = true;
  }
  function renderGen(g) {
    var host = $("[data-gen=ready]");
    var l = $("[data-gen=loading]"), e = $("[data-gen=error]");
    if (l) l.hidden = true; if (e) e.hidden = true;
    if (!host) return;
    var w = $("#gen-when");
    if (w) w.textContent = "Settled period " + fmtT(g.from) + "–" + fmtT(g.to) + ".";
    var mix = g.mix.slice().sort(function (a, b) { return b.perc - a.perc; });
    host.textContent = "";
    mix.forEach(function (m) {
      var row = document.createElement("div"); row.className = "mix-row";
      var nm = document.createElement("span"); nm.className = "nm"; nm.textContent = m.fuel;
      var track = document.createElement("span"); track.className = "track";
      var fill = document.createElement("span"); fill.className = "fill";
      // Widths are shares of the whole (0 to 100%), so the longest bar is the biggest share.
      fill.style.width = m.perc.toFixed(1) + "%";
      track.appendChild(fill);
      var pc = document.createElement("span"); pc.className = "pc mono";
      pc.textContent = m.perc.toFixed(1) + "%";
      row.appendChild(nm); row.appendChild(track); row.appendChild(pc);
      host.appendChild(row);
    });
    host.hidden = false;
    cache.gen = g;
  }

  /* appliances planner (sample data, H23)     Sample kWh figures for typical GB household appliances; labelled wherever shown. */
  var DEFAULT_APPLIANCES = [
    { name: "Washing machine", kwh: 1.4, icon: "washing-machine" },
    { name: "Dishwasher", kwh: 1.1, icon: "washing-machine" },
    { name: "EV charge", kwh: 7.5, icon: "car-battery" }
  ];
  var appliances;
  try { appliances = JSON.parse(localStorage.getItem("amp-appliances") || "null"); } catch (e) { /* storage blocked: keep the default */ }
  if (!appliances) appliances = DEFAULT_APPLIANCES.map(function (a, i) { a.id = "s" + i; return a; });
  function saveAppliances() { try { localStorage.setItem("amp-appliances", JSON.stringify(appliances)); } catch (e) { /* storage blocked: keep the default */ } }

  var lastDeleted = null, toastTimer = null;
  var toast = $("#toast");
  function showToast(msg, undoFn) {
    $("#toast-msg").textContent = msg;
    var ub = $("#toast-undo");
    ub.hidden = !undoFn;
    ub.onclick = function () { undoFn(); hideToast(); };
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() { toast.classList.remove("show"); }

  function renderPlanner() {
    // Planner rows (Today view and Appliances view share the render).
    ["#plan-list", "#plan-list2"].forEach(function (sel) {
      var host = $(sel);
      if (!host) return;
      host.textContent = "";
      if (!cache.periods) {
        var st = document.createElement("p");
        st.className = "plan-note";
        st.textContent = "Waiting for the forecast. The planner fills in once the Carbon Intensity API answers.";
        host.appendChild(st);
        return;
      }
      var nowVal = cache.current ? (cache.current.intensity.actual != null ? cache.current.intensity.actual : cache.current.intensity.forecast) : null;
      // Each appliance gets its own window: the n best non-overlapping 2-hour windows.
      var wins = Amp.topWindows(cache.periods, Math.max(1, appliances.length));
      appliances.forEach(function (a, ai) {
        var win = wins[ai] || null;
        var row = document.createElement("div"); row.className = "plan-row";
        var nm = document.createElement("span"); nm.className = "nm";
        var ic = document.createElement("i"); ic.className = "ph ph-" + a.icon; ic.setAttribute("aria-hidden", "true");
        nm.appendChild(ic); nm.appendChild(document.createTextNode(a.name + " "));
        var k = document.createElement("span"); k.className = "muted mono"; k.style.fontSize = ".75rem";
        k.textContent = "(" + a.kwh + " kWh)";
        nm.appendChild(k);

        var when = document.createElement("span"); when.className = "when";
        if (win) {
          var t = document.createElement("span"); t.className = "t";
          t.textContent = Amp.fmtDayHM(win.from) + " " + fmtT(win.from) + "–" + fmtT(win.to);
          when.appendChild(document.createTextNode("Cleanest window: "));
          when.appendChild(t);
          when.appendChild(document.createTextNode(" (avg " + Math.round(win.avg) + " g)"));
        } else {
          when.textContent = "No window in range.";
        }

        var save = document.createElement("span"); save.className = "save";
        var saved = win && nowVal != null ? Amp.gramsSaved(a.kwh, nowVal, win.avg) : 0;
        save.innerHTML = "";
        var sk = document.createElement("span"); sk.className = "k"; sk.textContent = "Saved vs running now";
        var sv = document.createElement("span"); sv.textContent = saved + " g";
        save.appendChild(sk); save.appendChild(sv);

        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-ghost btn-sm";
        del.innerHTML = '<i class="ph ph-trash-simple" aria-hidden="true"></i>Delete';
        del.setAttribute("aria-label", "Delete " + a.name);
        del.addEventListener("click", function () { deleteAppliance(a.id, host); });

        row.appendChild(nm); row.appendChild(when); row.appendChild(save); row.appendChild(del);
        host.appendChild(row);
      });
    });
  }

  function deleteAppliance(id) {
    var i = appliances.findIndex(function (a) { return a.id === id; });
    if (i < 0) return;
    lastDeleted = { a: appliances[i], i: i };
    appliances.splice(i, 1);
    saveAppliances();
    renderPlanner();
    showToast("Deleted " + lastDeleted.a.name + ".", function () {
      appliances.splice(lastDeleted.i, 0, lastDeleted.a);
      saveAppliances();
      renderPlanner();
    });
  }

  /* Add-appliance dialog (U12). */
  var dlg = $("#add-dialog"), opener = null;
  function openDialog(fromBtn) {
    opener = fromBtn;
    $("#add-form").reset();
    $("#f-name").classList.remove("invalid");
    $("#f-kwh").classList.remove("invalid");
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    $("#ap-name").focus();
  }
  ["#add-appliance-btn", "#add-appliance-btn2"].forEach(function (s) {
    var b = $(s);
    if (b) b.addEventListener("click", function () { openDialog(b); });
  });
  $("#add-form").addEventListener("submit", function (e) {
    // U4: validate on submit; keep the dialog open and the typed values when invalid.
    if (!validate()) {
      e.preventDefault();
      var bad = $("#f-name").classList.contains("invalid") ? $("#ap-name") : $("#ap-kwh");
      bad.focus();
    }
  });
  dlg.addEventListener("close", function () {
    if (dlg.returnValue === "ok" && validate()) {
      var a = {
        id: "u" + Date.now(),
        name: $("#ap-name").value.trim(),
        kwh: parseFloat($("#ap-kwh").value),
        icon: $("#ap-icon").value
      };
      appliances.push(a);
      saveAppliances();
      renderPlanner();
      showToast("Added " + a.name + ".", null);
    }
    if (opener) opener.focus();
  });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { dlg.close("cancel"); e.preventDefault(); }
    // Focus trap (U12).
    if (e.key !== "Tab") return;
    var f = $$("button, input, select", dlg).filter(function (n) { return !n.disabled && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  function validate() {
    var ok = true;
    var name = $("#ap-name").value.trim();
    if (!name) { $("#f-name").classList.add("invalid"); ok = false; }
    var kwh = parseFloat($("#ap-kwh").value);
    if (!(kwh >= 0.1 && kwh <= 30)) { $("#f-kwh").classList.add("invalid"); ok = false; }
    return ok;
  }
  // Validate on blur (U4); keep what the user typed.
  $("#ap-name").addEventListener("blur", function () { if (!this.value.trim()) $("#f-name").classList.add("invalid"); else $("#f-name").classList.remove("invalid"); });
  $("#ap-kwh").addEventListener("blur", function () {
    var v = parseFloat(this.value);
    if (!(v >= 0.1 && v <= 30)) $("#f-kwh").classList.add("invalid"); else $("#f-kwh").classList.remove("invalid");
  });

  /* next-hours table (U3) */
  var sortKey = "time", sortDir = 1;
  function paintSortHeaders() {
    $$("th[aria-sort]").forEach(function (th) {
      var b = th.querySelector("button.sort");
      var key = b ? b.getAttribute("data-sort") : "";
      var ic = b && b.querySelector("i");
      if (key !== sortKey) { th.setAttribute("aria-sort", "none"); if (ic) ic.className = "ph ph-caret-up-down"; }
      else {
        th.setAttribute("aria-sort", sortDir > 0 ? "ascending" : "descending");
        if (ic) ic.className = "ph " + (sortDir > 0 ? "ph-caret-up" : "ph-caret-down");
      }
    });
  }
  function renderHours() {
    var tb = $("[data-tbody=hours]");
    if (!tb || !cache.periods) return;
    var l = $("[data-hours=loading]"), e = $("[data-hours=error]");
    if (l) l.hidden = true; if (e) e.hidden = true;

    var now = new Date();
    var rows = cache.periods.filter(function (p) {
      return p.dateTo > now && p.dateFrom.getTime() <= now.getTime() + 48 * 3600e3;
    });
    rows.sort(function (a, b) {
      var va = sortKey === "time" ? a.dateFrom.getTime() : Amp.value(a);
      var vb = sortKey === "time" ? b.dateFrom.getTime() : Amp.value(b);
      return (va - vb) * sortDir;
    });
    tb.textContent = "";
    rows.slice(0, 96).forEach(function (p) {
      var tr = document.createElement("tr");
      var settled = p.intensity.actual != null;
      if (settled) tr.className = "row-dim";
      function td(cls, kids) {
        var c = document.createElement("td");
        if (cls) c.className = cls;
        (Array.isArray(kids) ? kids : [kids]).forEach(function (k) { c.appendChild(k); });
        return c;
      }
      td("", [document.createTextNode(Amp.fmtDayHM(p.dateFrom) + " " + fmtT(p.dateFrom))]);
      td("", [document.createTextNode(fmtT(p.dateTo))]);
      td("num", [document.createTextNode(String(Amp.value(p)))]);
      var idx = document.createElement("span"); idx.className = "idx";
      var sw = document.createElement("span"); sw.className = "swatch"; sw.setAttribute("aria-hidden", "true");
      sw.style.background = "var(--" + Amp.bandCssVar(p.intensity.index) + ")";
      idx.appendChild(sw);
      idx.appendChild(document.createTextNode(p.intensity.index + (settled ? " · settled" : "")));
      td("", [idx]);
      tb.appendChild(tr);
    });
  }
  $$("button.sort").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-sort");
      if (sortKey === key) sortDir *= -1; else { sortKey = key; sortDir = 1; }
      paintSortHeaders();
      renderHours();
    });
  });

  /* settings (local only)     The 24-hour clock switch is real: it reformats every time on the screen. */
  var use24 = true;
  function fmtT(d) { return use24 ? Amp.fmtHM(d) : Amp.fmtClock12(d); }
  function repaintTimes() {
    renderPlanner();
    if (cache.periods) { renderMetric(); renderHours(); if (fc2Done) { fc2Done = false; ensureForecast2(); } }
  }
  var s24 = $("#set-24h");
  if (s24) {
    try { s24.checked = localStorage.getItem("amp-24h") !== "0"; use24 = s24.checked; } catch (e) { /* storage blocked: keep the default */ }
    s24.addEventListener("change", function () {
      use24 = s24.checked;
      try { localStorage.setItem("amp-24h", use24 ? "1" : "0"); } catch (e) { /* storage blocked: keep the default */ }
      repaintTimes();
    });
  }
  var sN = $("#set-notify");
  if (sN) {
    try { sN.checked = localStorage.getItem("amp-notify") === "1"; } catch (e) { /* storage blocked: keep the default */ }
    sN.addEventListener("change", function () { try { localStorage.setItem("amp-notify", sN.checked ? "1" : "0"); } catch (e) { /* storage blocked: keep the default */ } });
  }

  /* boot */
  mainLoad();
  var visible = true;
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
  setInterval(function () { if (visible) mainLoad(); }, 10 * 60 * 1000);
})();
