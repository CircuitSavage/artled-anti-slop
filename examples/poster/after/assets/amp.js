/* Ampline shared module: API access, calculation rules, formatting, theme, live states.
   Real source: National Energy System Operator Carbon Intensity API (api.carbonintensity.org.uk),
   CC BY 4.0. One automatic retry for transient errors, then the error state (H25, live-data.md). */
(function () {
  "use strict";

  var API = "https://api.carbonintensity.org.uk";

  function fetchJSON(url) {
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 12000);
    return fetch(url, { signal: ctrl.signal }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function getJSON(url) {
    return fetchJSON(url).catch(function (err) {
      // One automatic retry for transient errors (H25), then surface the error.
      return fetchJSON(url).catch(function (e2) { throw e2; });
    });
  }

  /* --- current intensity ---
     GET /intensity -> data[0].intensity.{forecast, actual, index}, from, to */
  function current() {
    return getJSON(API + "/intensity").then(function (j) {
      var d = j && j.data && j.data[0];
      if (!d || !d.intensity) throw new Error("bad shape");
      return d;
    });
  }

  /* --- 48h forecast ---
     GET /intensity/{from}/fw48h -> array of half-hour periods, forecast + index.
     Ask from 3h in the past so the current settle period is inside the series. */
  function forecast() {
    var from = new Date(Date.now() - 3 * 3600e3);
    var iso = from.toISOString().slice(0, 16) + "Z"; // minute precision, HH:00 or HH:30 aligned by the API
    return getJSON(API + "/intensity/" + iso + "/fw48h").then(function (j) {
      var arr = (j && j.data) || [];
      if (!arr.length) throw new Error("empty forecast");
      arr.forEach(function (p) { p.dateFrom = new Date(p.from); p.dateTo = new Date(p.to); });
      return arr;
    });
  }

  /* --- generation mix ---
     GET /generation -> data.generationmix[] {fuel, perc}, data.from/to */
  function generation() {
    return getJSON(API + "/generation").then(function (j) {
      var g = j && j.data && j.data.generationmix;
      if (!g || !g.length) throw new Error("bad shape");
      return { mix: g, from: new Date(j.data.from), to: new Date(j.data.to) };
    });
  }

  /* --- Cleaner-window rule ---
     The lowest-average 2-hour window in the next 24h of the forecast.
     Half-hour periods are grouped into consecutive runs of 4 periods (2h).
     Windows must start in the future. bestOf picks the single best window;
     topWindows returns the n best non-overlapping windows, widest coverage first. */
  function scanWindows(periods, fromNow) {
    var now = fromNow || new Date();
    var upcoming = periods.filter(function (p) { return p.dateTo > now; });
    var wins = [];
    for (var i = 0; i + 4 <= upcoming.length; i++) {
      // Only windows fully inside the next 24h.
      if (upcoming[i].dateFrom.getTime() > now.getTime() + 24 * 3600e3) break;
      var run = upcoming.slice(i, i + 4);
      var avg = run.reduce(function (s, p) { return s + value(p); }, 0) / 4;
      wins.push({ avg: avg, from: run[0].dateFrom, to: run[3].dateTo, idx: run[0].intensity.index, run: run, i: i });
    }
    return wins;
  }
  function nextCleanWindow(periods, fromNow) {
    var wins = scanWindows(periods, fromNow);
    var best = null;
    wins.forEach(function (w) { if (!best || w.avg < best.avg - 0.001) best = w; });
    return best;
  }
  function topWindows(periods, n, fromNow) {
    // Best n windows that do not overlap in time, best first.
    var wins = scanWindows(periods, fromNow).sort(function (a, b) { return a.avg - b.avg; });
    var out = [];
    wins.forEach(function (w) {
      if (out.length >= n) return;
      var clash = out.some(function (t) { return w.i < t.i + 4 && t.i < w.i + 4; });
      if (!clash) out.push(w);
    });
    return out;
  }

  /* Forecast value of a period: actual where published, otherwise the forecast. */
  function value(p) {
    return (p.intensity && (p.intensity.actual != null ? p.intensity.actual : p.intensity.forecast)) || 0;
  }

  function avgForecast48h(periods) {
    var now = new Date();
    var up = periods.filter(function (p) { return p.dateTo > now; });
    if (!up.length) return null;
    return up.reduce(function (s, p) { return s + value(p); }, 0) / up.length;
  }

  /* --- Grams saved ---
     Grams of CO2 saved by moving one appliance run from "now" into a window:
     (intensity at the start time - window average intensity) * kWh of the run.
     Intensity is the half-hour value (actual when published, forecast otherwise). */
  function gramsSaved(kwh, intensityNow, windowAvg) {
    return Math.max(0, Math.round((intensityNow - windowAvg) * kwh));
  }

  /* --- Formatting --- */
  function fmtHM(d) {
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function fmtDayHM(d) {
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days[d.getDay()] + " " + fmtHM(d);
  }
  function fmtClock12(d) {
    var h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? "am" : "pm";
    h = h % 12; if (h === 0) h = 12;
    return h + ":" + String(m).padStart(2, "0") + ap;
  }
  function fmtISOz(d) {
    return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }
  function relMinutes(d, now) {
    var m = Math.round((d - (now || new Date())) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return m + " min ago";
    return Math.round(m / 60) + "h ago";
  }

  /* Index bands: the API's own five levels. Colour roles come from CSS custom properties. */
  var BANDS = {
    "very low": "band-vlow", "low": "band-low", "moderate": "band-mod",
    "high": "band-high", "very high": "band-vhigh"
  };
  function bandCssVar(indexWord) { return BANDS[indexWord] || "band-mod"; }

  /* Live flash: colour the value by direction for 600ms (motion.md). */
  function setLive(el, txt, dir) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (dir !== 0 && dir != null && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.remove("flash-up", "flash-down");
      void el.offsetWidth;
      el.classList.add(dir > 0 ? "flash-down" : "flash-up");
    }
  }

  /* State switch helper for a container that holds .is-loading/.is-error/.is-ready blocks. */
  function state(el, name) {
    if (!el) return;
    ["is-loading", "is-error", "is-ready", "is-empty"].forEach(function (c) { el.classList.remove(c); });
    if (name) el.classList.add("is-" + name);
  }

  window.Amp = {
    current: current, forecast: forecast, generation: generation,
    nextCleanWindow: nextCleanWindow, topWindows: topWindows, avgForecast48h: avgForecast48h, gramsSaved: gramsSaved,
    value: value, fmtHM: fmtHM, fmtDayHM: fmtDayHM, fmtClock12: fmtClock12, fmtISOz: fmtISOz,
    relMinutes: relMinutes, bandCssVar: bandCssVar, setLive: setLive, state: state
  };
})();
