/* Tidewell: live swell from Open-Meteo, with loading, empty and error states everywhere. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isApp = document.body.classList.contains("app");

  var MARINE = "https://marine-api.open-meteo.com/v1/marine?latitude=38.9631&longitude=-9.4214&hourly=wave_height,wave_period,wave_direction,swell_wave_height,swell_wave_period&current=wave_height,wave_period,wave_direction&timezone=Europe%2FLisbon&forecast_days=3";
  var WIND = "https://api.open-meteo.com/v1/forecast?latitude=38.9631&longitude=-9.4214&hourly=wind_speed_10m,wind_direction_10m&current=wind_speed_10m,wind_direction_10m&timezone=Europe%2FLisbon&forecast_days=3";
  var CARD = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  function compass(deg) { return CARD[Math.round((deg % 360) / 22.5) % 16]; }
  function toFt(m) { return m * 3.280839895; }

  /* Units: metres or feet, persisted per browser, applied on every height. */
  var units = "m";
  try { units = localStorage.getItem("tidewell-units") || "m"; } catch (e) { units = "m"; }
  function fmtH(m) {
    if (m === null || m === undefined || isNaN(m)) return "–";
    return units === "ft" ? (Math.round(toFt(m) * 10) / 10).toFixed(1) + " ft" : (Math.round(m * 100) / 100).toFixed(2).replace(/0$/, "") + " m";
  }
  function setUnits(u) {
    units = u;
    try { localStorage.setItem("tidewell-units", u); } catch (e) {}
    renderAll();
  }

  /* Theme: dark by default, light designed from the same tokens (U9). */
  var theme = "dark";
  try { theme = localStorage.getItem("tidewell-theme") || "dark"; } catch (e) { theme = "dark"; }
  var themeBtn = $("theme-btn");
  function applyTheme(t) {
    theme = t;
    document.documentElement.setAttribute("data-theme", t);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(t === "light"));
      themeBtn.setAttribute("aria-label", t === "light" ? "Switch to the dark theme" : "Switch to the light theme");
      themeBtn.querySelector("i").className = "ph " + (t === "light" ? "ph-moon-stars" : "ph-sun");
      var label = themeBtn.querySelector("span");
      if (label) label.textContent = t === "light" ? "Dark" : "Light";
    }
    try { localStorage.setItem("tidewell-theme", t); } catch (e) {}
  }
  applyTheme(theme);
  if (themeBtn) themeBtn.addEventListener("click", function () { applyTheme(theme === "light" ? "dark" : "light"); });

  /* Header glass after scroll (site page only). */
  var nav = $("nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* Mobile menu: Escape closes and focus returns to the button. */
  var menuBtn = $("menu-btn"), links = $("nav-links");
  if (menuBtn && links) {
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
  }

  /* Parallax: the painting sits behind the words. Off under reduced motion. */
  var arts = [].slice.call(document.querySelectorAll("[data-parallax] img")), ticking = false;
  function drift() {
    ticking = false;
    arts.forEach(function (img) {
      var sec = img.closest("section") || img.parentElement;
      var r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.transform = "translate3d(0," + Math.max(-24, Math.min(24, -24 * p)).toFixed(1) + "px,0)";
    });
  }
  if (!reduce && arts.length) {
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  function flash(el, txt) {
    if (!el || el.textContent === txt) return;
    var first = el.textContent === "–" || el.textContent === "Connecting";
    el.textContent = txt;
    if (!reduce && !first) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  }
  function withDot(el, cls, txt) {
    if (!el) return;
    el.textContent = "";
    var d = document.createElement("span"); d.className = "dot " + cls; d.setAttribute("aria-hidden", "true");
    el.appendChild(d); el.appendChild(document.createTextNode(txt));
  }

  /* ---------- Data model ---------- */
  var data = null;   /* { current, hours: [{t, h, p, dir, swell, wind, wdir}] } */

  function hourAt(i, arr) { return arr ? arr[i] : null; }
  function buildHours(marine, wind) {
    var mh = marine.hourly || {}, wh = wind && wind.hourly || {};
    var out = [], times = mh.time || [];
    for (var i = 0; i < times.length; i++) {
      var wt = (wh.time || []).indexOf(times[i]);
      out.push({
        t: times[i],
        h: hourAt(i, mh.wave_height),
        p: hourAt(i, mh.wave_period),
        dir: hourAt(i, mh.wave_direction),
        swell: hourAt(i, mh.swell_wave_height),
        wind: wt >= 0 ? hourAt(wt, wh.wind_speed_10m) : null,
        wdir: wt >= 0 ? hourAt(wt, wh.wind_direction_10m) : null
      });
    }
    return out;
  }

  function fetchAll(retried) {
    var m = fetch(MARINE, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("marine " + r.status); return r.json(); });
    var w = fetch(WIND, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("wind " + r.status); return r.json(); }).catch(function () { return null; });
    return Promise.all([m, w]).then(function (rs) {
      if (!rs[0] || !rs[0].hourly || !rs[0].hourly.time) throw new Error("bad payload");
      data = { current: rs[0].current || null, hours: buildHours(rs[0], rs[1]) };
      foldWind(rs[1]);
      renderAll();
    }).catch(function () {
      if (!retried) return new Promise(function (res) { setTimeout(res, 2000); }).then(function () { return fetchAll(true); });
      showError();
    });
  }

  /* Wind is folded into the model: current value plus per-hour matching. */
  function foldWind(w) {
    if (!w) return;
    if (w.current) data.windNow = { speed: w.current.wind_speed_10m, dir: w.current.wind_direction_10m };
    var wh = w.hourly, times = wh ? wh.time : [];
    data.hours.forEach(function (h) {
      var idx = times.indexOf(h.t);
      if (idx >= 0) { h.wind = wh.wind_speed_10m ? wh.wind_speed_10m[idx] : null; h.wdir = wh.wind_direction_10m ? wh.wind_direction_10m[idx] : null; }
    });
  }

  function showError() {
    data = null;
    if (!isApp) {
      withDot($("board-title"), "off", "Forecast unavailable");
      $("board").setAttribute("aria-busy", "false");
      $("chart-block").hidden = true;
      $("chart-skel").hidden = true;
      $("board-error").hidden = false;
      if ($("lb-dot")) $("lb-dot").className = "dot off";
      flash($("lb-swell"), "Unavailable");
      ["lb-period", "lb-wind"].forEach(function (id) { flash($(id), "–"); });
    } else {
      withDot($("app-board-title"), "off", "Forecast unavailable");
      $("app-board").setAttribute("aria-busy", "false");
      $("hours-body").innerHTML = "";
      $("hours-error").hidden = false;
      $("today-error").hidden = false;
      var grid = $("win-grid"); if (grid) grid.innerHTML = "";
      var sk = document.querySelectorAll(".skel-card"); [].forEach.call(sk, function (el) { el.remove(); });
      $("banner-status").textContent = "Forecast unavailable";
    }
  }

  /* ---------- Chart: 48h swell height from the live feed ---------- */
  function drawChart(lineId, areaId, hours) {
    var line = $(lineId), area = $(areaId);
    if (!line || !hours.length) return;
    var n = Math.min(48, hours.length), W = 640, H = lineId === "app-chart-line" ? 160 : 200;
    var base = H - 10, vals = [], i;
    for (i = 0; i < n; i++) vals.push(hours[i].h);
    var max = 0; for (i = 0; i < n; i++) if (vals[i] !== null && vals[i] > max) max = vals[i];
    if (!max || isNaN(max)) max = 3;
    max = max * 1.15;
    var step = W / (n - 1);
    var d = "", started = false, ax = "", ay = "", lastX = 0;
    for (i = 0; i < n; i++) {
      if (vals[i] === null || vals[i] === undefined) continue;
      var x = Math.round(i * step * 10) / 10, y = Math.round((base - vals[i] / max * (base - 12)) * 10) / 10;
      if (!started) { d = "M" + x + " " + y; ax = "M" + x + " " + base + " L" + x + " " + y; started = true; }
      else { d += " L" + x + " " + y; ax += " L" + x + " " + y; }
      lastX = x;
    }
    line.setAttribute("d", d);
    area.setAttribute("d", ax + " L" + lastX + " " + base + " Z");
    if (!reduce) {
      var len = Math.ceil(line.getTotalLength() * 1.5);
      line.style.setProperty("--len", len);
      line.classList.remove("line-anim"); void line.getBoundingClientRect(); line.classList.add("line-anim");
    }
  }

  /* ---------- Best-hours rule (stated in the UI) ----------
     Score each daylight hour 0 to 100: height near 1.4 to 2.5 m (30), period 10 s or more (25),
     wind under 20 km/h (25), onshore-ness against the bay facing NW (20). Above 75 = best. */
  var BAY_FACE = 315; /* the bay opens to the NW */
  function scoreHour(h) {
    if (h.h === null || h.p === null || h.wind === null) return null;
    var s = 0;
    if (h.h >= 1.4 && h.h <= 2.5) s += 30;
    else if (h.h > 0.8 && h.h < 3.2) s += 18;
    if (h.p >= 10) s += 25; else if (h.p >= 8) s += 12;
    if (h.wind < 20) s += 25; else if (h.wind < 30) s += 10;
    var off = Math.abs(((h.wdir - BAY_FACE) % 360 + 540) % 360 - 180); /* 180 = pure offshore */
    if (off > 135) s += 20; else if (off > 90) s += 10;
    return s;
  }
  function daylight(h) { var hr = parseInt(h.t.slice(11, 13), 10); return hr >= 7 && hr <= 18; }

  /* ---------- Rendering ---------- */
  function currentBits() {
    var c = data && data.current ? data.current : null;
    var w = data && data.windNow ? data.windNow : null;
    return {
      h: c ? c.wave_height : null,
      p: c ? c.wave_period : null,
      dir: c ? c.wave_direction : null,
      wind: w ? w.speed : null,
      wdir: w ? w.dir : null
    };
  }

  function renderHero() {
    var b = currentBits();
    if ($("lb-dot")) $("lb-dot").className = "dot";
    flash($("lb-swell"), fmtH(b.h));
    flash($("lb-period"), b.p !== null ? b.p.toFixed(1) + " s" : "–");
    flash($("lb-wind"), b.wind !== null ? Math.round(b.wind) + " km/h " + compass(b.wdir) : "–");
  }

  function renderSite() {
    renderHero();
    withDot($("board-title"), "", "Live from Open-Meteo Marine");
    $("board").setAttribute("aria-busy", "false");
    $("chart-skel").hidden = true;
    $("chart-block").hidden = false;
    $("board-error").hidden = true;
    var hours = data.hours.slice(0, 48);
    drawChart("chart-line", "chart-area", hours);
    $("axis-l").textContent = hours.length ? hours[0].t.slice(11, 16) : "–";
    $("axis-r").textContent = hours.length ? hours[47] ? hours[47].t.slice(11, 16) + " tomorrow" : "" : "";
    var b = currentBits();
    flash($("r-h"), fmtH(b.h));
    flash($("r-p"), b.p !== null ? b.p.toFixed(1) + " s" : "–");
    flash($("r-d"), b.dir !== null ? compass(b.dir) + " " + Math.round(b.dir) + "°" : "–");
    flash($("r-w"), b.wind !== null ? Math.round(b.wind) + " km/h " + compass(b.wdir) : "–");
  }

  function renderApp() {
    var b = currentBits();
    $("banner-date").textContent = data.hours.length ? "Ericeira · " + data.hours[0].t.slice(0, 10) : "Ericeira";
    var best = bestHours();
    $("banner-status").textContent = best.length
      ? "Forecast live · " + best.length + " best " + (best.length === 1 ? "hour" : "hours") + " today"
      : "Forecast live · no best hours today";
    withDot($("app-board-title"), "", "Live from Open-Meteo");
    $("app-board").setAttribute("aria-busy", "false");
    $("hours-error").hidden = true;
    $("today-error").hidden = true;
    flash($("ar-h"), fmtH(b.h));
    flash($("ar-p"), b.p !== null ? b.p.toFixed(1) + " s" : "–");
    flash($("ar-d"), b.dir !== null ? compass(b.dir) + " " + Math.round(b.dir) + "°" : "–");
    flash($("ar-w"), b.wind !== null ? Math.round(b.wind) + " km/h " + compass(b.wdir) : "–");
    $("app-updated").textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    /* Windows: best hours grouped into runs. */
    var grid = $("win-grid");
    var scored = scoredHours();
    grid.innerHTML = "";
    var runs = [], cur = null;
    scored.forEach(function (o) {
      if (o.score >= 75) {
        var hr = parseInt(o.h.t.slice(11, 13), 10);
        if (cur && parseInt(cur[cur.length - 1].h.t.slice(11, 13), 10) === hr - 1) cur.push(o);
        else { cur = [o]; runs.push(cur); }
      } else cur = null;
    });
    if (!runs.length) {
      var empty = document.createElement("p");
      empty.className = "mist";
      empty.textContent = "No hour clears the 75-point bar today. The window cards stay empty rather than guess. Read the raw hours below.";
      grid.appendChild(empty);
    }
    runs.slice(0, 6).forEach(function (run) {
      var card = document.createElement("article"); card.className = "card win";
      var top = document.createElement("div"); top.className = "win-top";
      var when = document.createElement("span"); when.className = "win-when mono";
      var h0 = run[0].h.t.slice(11, 16), h1 = run[run.length - 1].h.t.slice(11, 16);
      when.textContent = h0 === h1 ? h0 : h0 + " to " + h1;
      var peak = run.reduce(function (a, c) { return c.score > a.score ? c : a; });
      var score = document.createElement("span"); score.className = "win-score" + (peak.score >= 85 ? " hi" : "");
      score.textContent = peak.score + " / 100";
      top.appendChild(when); top.appendChild(score);
      var kv = document.createElement("dl"); kv.className = "kv";
      [["Height", fmtH(peak.h.h)], ["Period", peak.h.p !== null ? peak.h.p.toFixed(1) + " s" : "–"], ["Swell", fmtH(peak.h.swell)], ["Wind", peak.h.wind !== null ? Math.round(peak.h.wind) + " km/h " + compass(peak.h.wdir) : "–"]].forEach(function (pair) {
        var dt = document.createElement("dt"); dt.textContent = pair[0];
        var dd = document.createElement("dd"); dd.textContent = pair[1];
        kv.appendChild(dt); kv.appendChild(dd);
      });
      var note = document.createElement("p"); note.className = "win-note";
      note.textContent = "Peak hour " + peak.h.t.slice(11, 16) + ", scored " + peak.score + " by the stated rule.";
      card.appendChild(top); card.appendChild(kv); card.appendChild(note);
      grid.appendChild(card);
    });

    /* Hourly table: U3, units in the header, numbers right-aligned. */
    var body = $("hours-body"), frag = document.createDocumentFragment();
    var head = $("hours-table").tHead.rows[0];
    head.cells[1].textContent = "Height (" + (units === "ft" ? "ft" : "m") + ")";
    head.cells[3].textContent = "Swell (" + (units === "ft" ? "ft" : "m") + ")";
    data.hours.slice(0, 48).forEach(function (h) {
      var s = scoreHour(h), isBest = s !== null && s >= 75 && daylight(h);
      var tr = document.createElement("tr"); if (isBest) tr.className = "is-best";
      var th = document.createElement("th"); th.scope = "row"; th.textContent = h.t.slice(5, 16).replace("T", " ");
      tr.appendChild(th);
      [["h", h.h, true], ["p", h.p, false], ["swell", h.swell, true]].forEach(function (f) {
        var td = document.createElement("td"); td.className = "n";
        if (f[1] === null || f[1] === undefined) { td.textContent = ""; td.className = "n blank"; }
        else td.textContent = f[2] ? fmtH(f[1]) : (Math.round(f[1] * 10) / 10).toFixed(1);
        tr.appendChild(td);
      });
      var dd = document.createElement("td"); dd.textContent = h.dir !== null ? compass(h.dir) : "";
      if (h.dir === null) dd.className = "blank";
      tr.appendChild(dd);
      var wd = document.createElement("td"); wd.className = "mono";
      wd.textContent = h.wind !== null ? Math.round(h.wind) + " km/h " + compass(h.wdir) : "";
      if (h.wind === null) wd.className = "mono blank";
      tr.appendChild(wd);
      frag.appendChild(tr);
    });
    body.innerHTML = ""; body.appendChild(frag);

    drawChart("app-chart-line", "app-chart-area", data.hours.slice(0, 48));
    $("app-axis-l").textContent = data.hours[0].t.slice(11, 16);
    $("app-axis-r").textContent = "+48 h";
  }

  function scoredHours() {
    var today = data.hours.length ? data.hours[0].t.slice(0, 10) : "";
    return data.hours.filter(function (h) { return h.t.slice(0, 10) === today && daylight(h); })
      .map(function (h) { return { h: h, score: scoreHour(h) }; }).filter(function (o) { return o.score !== null; });
  }
  function bestHours() { return scoredHours().filter(function (o) { return o.score >= 75; }); }

  function renderAll() {
    if (!data) return;
    if (isApp) renderApp(); else renderSite();
  }

  $("board-retry") && $("board-retry").addEventListener("click", function () {
    $("board-error").hidden = true; $("board").setAttribute("aria-busy", "true");
    withDot($("board-title"), "off", "Connecting to Open-Meteo…");
    fetchAll(true);
  });
  if (isApp) {
    var retry2 = $("today-retry"), retry3 = $("hours-retry");
    function appRetry() {
      $("today-error").hidden = true; $("hours-error").hidden = true;
      $("app-board").setAttribute("aria-busy", "true");
      $("banner-status").textContent = "Connecting to Open-Meteo…";
      fetchAll(true);
    }
    retry2 && retry2.addEventListener("click", appRetry);
    retry3 && retry3.addEventListener("click", appRetry);
  }

  /* ---------- Settings dialog: U12 focus management ---------- */
  var settingsBtn = $("settings-btn"), dialog = $("settings"), backdrop = $("settings-backdrop");
  if (settingsBtn && dialog) {
    var lastFocus = null, closeBtn = $("settings-close"), doneBtn = $("settings-done");
    var radios = [].slice.call(document.querySelectorAll('.seg-toggle [role="radio"]'));
    function openDialog() {
      lastFocus = document.activeElement;
      backdrop.hidden = false; dialog.hidden = false;
      var checked = radios.filter(function (r) { return r.getAttribute("aria-checked") === "true"; })[0];
      (checked || radios[0]).focus();
    }
    function closeDialog() {
      backdrop.hidden = true; dialog.hidden = true;
      if (lastFocus) lastFocus.focus();
    }
    settingsBtn.addEventListener("click", openDialog);
    closeBtn.addEventListener("click", closeDialog);
    doneBtn.addEventListener("click", closeDialog);
    backdrop.addEventListener("click", closeDialog);
    document.addEventListener("keydown", function (e) {
      if (dialog.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeDialog(); return; }
      if (e.key === "Tab") {
        var f = [].slice.call(dialog.querySelectorAll("button"));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    function setRadio(btn) {
      radios.forEach(function (r) { var on = r === btn; r.setAttribute("aria-checked", String(on)); r.tabIndex = on ? 0 : -1; });
      setUnits(btn.dataset.units);
    }
    radios.forEach(function (r, i) {
      r.addEventListener("click", function () { setRadio(r); });
      r.addEventListener("keydown", function (e) {
        if (["ArrowRight", "ArrowLeft"].indexOf(e.key) < 0) return;
        e.preventDefault();
        setRadio(radios[(i + (e.key === "ArrowRight" ? 1 : -1) + radios.length) % radios.length]);
      });
    });
    radios.forEach(function (r) { r.setAttribute("aria-checked", String(r.dataset.units === units)); });
    radios.forEach(function (r) { r.tabIndex = r.dataset.units === units ? 0 : -1; });
  }

  fetchAll(false);
})();
