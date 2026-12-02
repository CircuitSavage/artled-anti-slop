/* Ampline site behaviour, Poster style: menu, glass header, live hero bar and forecast card.
   Reuses Amp (amp.js) for API access, the window rule and formatting. Versioned ?v=2. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isApp = document.body.classList.contains("app-page");
  var SVGNS = "http://www.w3.org/2000/svg";

  /* Menu disclosure (under 900px): Escape closes, focus returns to the button. */
  var nav = $("#nav"), btn = $("#menu-btn"), links = $("#nav-links");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    if (btn) {
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector("span").textContent = open ? "Close" : "Menu";
      btn.querySelector("i").className = "ph " + (open ? "ph-x" : "ph-list");
    }
  }
  if (btn && links) {
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); }
    });
  }

  /* Header glass after scroll (P7: readability once you leave the hero). */
  if (nav) {
    var onScroll = function () { nav.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* withDot: set the sibling .dot's state class inside a label span, then set the text. */
  function withDot(el, cls, txt) {
    if (!el) return;
    var d = el.querySelector(".dot");
    if (d) d.className = "dot " + cls;
    var t = el.querySelector("[data-role=text]") || (d && d.nextSibling);
    if (t && t.nodeType === 3) t.textContent = txt;
    else el.textContent = txt;
  }

  /* ---------- Live data: hero glass bar + forecast card ---------- */
  var board = $("#board");
  if (!$("#livebar") && !board) return;

  var prevIntensity = null, timer = null, visible = true;

  function fail() {
    withDot($("#lb-dot") ? $("#lb-dot").parentElement : null, "err", "Grid now");
    flash($("#lb-now"), "Unavailable");
    var ix = $("#lb-index"); if (ix) ix.textContent = "–";
    var wn = $("#lb-window"); if (wn) wn.textContent = "–";
    if (board) {
      withDot($("#board-title"), "err", "Forecast unavailable");
      board.setAttribute("aria-busy", "false");
      $("#chart-block").hidden = true;
      $("#chart-skel").hidden = true;
      $("#board-error").hidden = false;
    }
  }

  function flash(el, txt) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
  }

  function setLiveNum(el, txt, dir) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (dir !== 0 && dir != null && !reduce) {
      el.classList.remove("flash-up", "flash-down");
      void el.offsetWidth;
      el.classList.add(dir > 0 ? "flash-down" : "flash-up");
    }
  }

  /* 48h chart on the site card: one gold line with an area wash, bands as a strip. */
  function drawChart(host, periods) {
    host.innerHTML = "";
    var now = new Date();
    var pts = periods.filter(function (p) { return p.dateTo > now; }).slice(0, 96);
    if (!pts.length) return;
    var W = 640, H = 200, L = 8, R = 8, T = 12, B = 22;
    var innerW = W - L - R, innerH = H - T - B;
    var vals = pts.map(Amp.value);
    var hi = Math.max.apply(null, vals);
    var yMax = Math.ceil(hi * 1.08 / 25) * 25 || 100;
    function X(i) { return L + i / (pts.length - 1) * innerW; }
    function Y(v) { return T + (1 - v / yMax) * innerH; }

    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    host.appendChild(svg);

    var gl = document.createElementNS(SVGNS, "line");
    gl.setAttribute("x1", L); gl.setAttribute("x2", W - R); gl.setAttribute("y1", Y(0)); gl.setAttribute("y2", Y(0));
    gl.setAttribute("class", "baseline");
    svg.appendChild(gl);

    var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(Amp.value(p)).toFixed(1); }).join(" ");
    var area = document.createElementNS(SVGNS, "path");
    area.setAttribute("d", d + " L" + X(pts.length - 1).toFixed(1) + " " + Y(0) + " L" + X(0).toFixed(1) + " " + Y(0) + " Z");
    area.setAttribute("class", "area");
    svg.appendChild(area);
    var line = document.createElementNS(SVGNS, "path");
    line.setAttribute("d", d);
    line.setAttribute("class", "series line-anim");
    svg.appendChild(line);

    /* Index band strip under the axis (colour never without its word: legend in the app). */
    var stripY = H - 12;
    var run = null;
    pts.forEach(function (p, i) {
      var band = p.intensity.index;
      if (!run || run.band !== band) {
        if (run) drawStrip(run);
        run = { band: band, i0: i, i1: i };
      } else run.i1 = i;
    });
    if (run) drawStrip(run);
    function drawStrip(r) {
      var rect = document.createElementNS(SVGNS, "rect");
      rect.setAttribute("x", X(r.i0)); rect.setAttribute("y", stripY);
      rect.setAttribute("width", Math.max(1, X(r.i1) - X(r.i0)));
      rect.setAttribute("height", 5);
      rect.setAttribute("fill", "var(--" + Amp.bandCssVar(r.band) + ")");
      svg.appendChild(rect);
    }
    if (!reduce) {
      var len = Math.ceil(3000);
      line.style.setProperty("--len", len);
      host.classList.add("draw");
    }
  }

  function render() {
    withDot($("#lb-dot") ? $("#lb-dot").parentElement : null, "off", "Grid now");
    flash($("#lb-now"), "Connecting");
    if (board) {
      withDot($("#board-title"), "off", "Connecting to the Carbon Intensity API…");
      board.setAttribute("aria-busy", "true");
      $("#chart-block").hidden = true;
      $("#chart-skel").hidden = false;
      $("#board-error").hidden = true;
    }

    Promise.all([Amp.current(), Amp.forecast()])
      .then(function (r) {
        var d = r[0], periods = r[1];
        var now = d.intensity.actual != null ? d.intensity.actual : d.intensity.forecast;
        var idx = d.intensity.index;

        withDot($("#lb-dot") ? $("#lb-dot").parentElement : null, "", "Grid now");
        var dir = prevIntensity == null ? 0 : (now > prevIntensity ? 1 : now < prevIntensity ? -1 : 0);
        setLiveNum($("#lb-now"), String(now), dir);
        prevIntensity = now;
        var ix = $("#lb-index"); if (ix) ix.textContent = idx;
        var wn = $("#lb-window");
        var win = Amp.nextCleanWindow(periods);
        if (wn && win) {
          var sameDay = win.from.toDateString() === new Date().toDateString();
          wn.textContent = (sameDay ? "Tonight " : "Tomorrow ") + Amp.fmtHM(win.from) + " to " + Amp.fmtHM(win.to) + " (avg " + Math.round(win.avg) + " g)";
        }

        if (board) {
          withDot($("#board-title"), "", "Live from the Carbon Intensity API");
          board.setAttribute("aria-busy", "false");
          $("#chart-skel").hidden = true;
          $("#chart-block").hidden = false;
          $("#board-error").hidden = true;
          var hours = periods.filter(function (p) { return p.dateTo > new Date(); }).slice(0, 96);
          drawChart($("#chart"), periods);
          $("#axis-l").textContent = hours.length ? Amp.fmtDayHM(hours[0].dateFrom) + " " + Amp.fmtHM(hours[0].dateFrom) : "–";
          $("#axis-r").textContent = "+48 h";
          var num = $("#r-now");
          if (num) num.textContent = String(now) + " gCO2/kWh";
          var rix = $("#r-index"); if (rix) rix.textContent = idx;
          var rp = $("#r-period");
          if (rp) rp.textContent = Amp.fmtClock12(new Date(d.from)) + " to " + Amp.fmtClock12(new Date(d.to)) + ", settled";
          var rv = $("#r-vs");
          var avg48 = Amp.avgForecast48h(periods);
          if (rv && avg48 != null) {
            var diff = Math.round(now - avg48);
            var word = diff <= 0 ? "lower" : "higher";
            var pct = Math.abs(Math.round(diff / avg48 * 100));
            rv.textContent = (diff <= 0 ? "−" : "+") + Math.abs(diff) + " g (" + pct + "% " + word + ")";
          }
        }
      })
      .catch(function () { fail(); });
  }

  var retryBtn = $("#board-retry");
  if (retryBtn) retryBtn.addEventListener("click", render);
  render();

  document.addEventListener("visibilitychange", function () {
    visible = !document.hidden;
    if (visible) render();
  });
  timer = setInterval(function () { if (visible) render(); }, 10 * 60 * 1000);
})();
