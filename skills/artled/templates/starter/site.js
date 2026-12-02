/* artled starter script: header glass, menu disclosure, art parallax, live flashes, signature draw. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header becomes glass after the hero starts to scroll away (readability over content).
  var nav = $("nav");
  function onScroll() { if (nav) nav.classList.toggle("solid", scrollY > 40); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Menu disclosure under 900px: closes on Escape and on link click, focus returns to the button.
  var btn = $("menu-btn"), links = $("nav-links");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector("span").textContent = open ? "Close" : "Menu";
    btn.querySelector("i").className = "ph " + (open ? "ph-x" : "ph-list");
  }
  if (btn && links) {
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); } });
  }

  // Art drifts up to 24px against the scroll (depth).
  var arts = [].slice.call(document.querySelectorAll("[data-parallax] img")), ticking = false;
  function drift() {
    ticking = false;
    arts.forEach(function (img) {
      var host = img.closest("section") || img.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.transform = "translate3d(0," + Math.max(-24, Math.min(24, -24 * p)).toFixed(1) + "px,0)";
    });
  }
  if (!reduce && arts.length) { addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true }); drift(); }

  // Live values: call Artled.set(el, text, direction) and the value flashes its direction for 600ms.
  function set(el, txt, dir) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (dir && !reduce) { el.classList.remove("flash-up", "flash-down"); void el.offsetWidth; el.classList.add(dir > 0 ? "flash-up" : "flash-down"); }
  }

  // Signature draw: pass real values (e.g. the last hour of a price) and they draw across the hero once.
  function drawThread(values) {
    var path = $("thread-path");
    if (!path || !values || values.length < 2) return;
    var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values), span = (hi - lo) || 1;
    path.setAttribute("d", values.map(function (v, i) { return (i ? "L" : "M") + (i / (values.length - 1) * 1000).toFixed(1) + " " + (190 - (v - lo) / span * 180).toFixed(1); }).join(" "));
    path.style.setProperty("--len", Math.ceil((path.getTotalLength ? path.getTotalLength() : 3000) * 3));
    path.classList.add("draw");
  }

  window.Artled = { set: set, drawThread: drawThread };
})();
