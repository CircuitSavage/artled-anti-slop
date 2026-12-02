/* Pip & Pot site behaviour: the watering rule in the hero bar and the full
   calculator, the menu, and the parallax. Every state of the weather fetch is
   handled: loading, error with retry, and the credit line when data lands. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hero bar: the compact form of the rule ---------- */

  var heroPlant = "fern", heroPot = "medium", heroLight = "bright";
  function renderHeroBar() {
    var res = PipWatering.computeIntervalDays(heroPlant, heroPot, heroLight, null);
    var lastISO = document.getElementById("f-last") && document.getElementById("f-last").value;
    var next = lastISO ? PipWatering.nextWateringDate(lastISO, res.days) : null;
    document.getElementById("lb-days").textContent = res.days;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (next) {
      var due = PipWatering.daysBetween(today, next);
      document.getElementById("lb-last").textContent = due === res.days ? "today" : due + " days ago";
      document.getElementById("lb-next").textContent = due === 0 ? "today" : PipWatering.formatDate(next);
    } else {
      document.getElementById("lb-last").textContent = "today";
      document.getElementById("lb-next").textContent = "in " + res.days + " days";
    }
    /* The sample panel in the instrument column shares the same rule. */
    var rPlant = document.getElementById("r-plant");
    if (rPlant) {
      document.getElementById("r-plant").textContent = PipWatering.PLANTS[heroPlant].label.toLowerCase() === "fern" ? "Kitchen fern" : PipWatering.PLANTS[heroPlant].label;
      document.getElementById("r-days").textContent = res.days + " days";
      document.getElementById("r-next").textContent = next ? PipWatering.formatDate(next) : "in " + res.days + " days";
    }
  }

  /* ---------- Header glass after scroll ---------- */

  var nav = document.getElementById("nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("solid", scrollY > 40); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- Mobile menu: Escape closes and focus returns to the button ---------- */

  var menuBtn = document.getElementById("menu-btn");
  var menuLinks = document.getElementById("nav-links");
  if (menuBtn && menuLinks) {
    function setMenu(open) {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.querySelector("span").textContent = open ? "Close" : "Menu";
      menuBtn.querySelector("i").className = "ph " + (open ? "ph-x" : "ph-list");
    }
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    menuLinks.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- Parallax: the painting sits behind the words. Off under reduced motion. ---------- */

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
  if (!reduce.matches && arts.length) {
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  /* ---------- The full calculator ---------- */

  var form = document.getElementById("water-form");
  if (!form) return;

  var plantSel = document.getElementById("f-plant");
  var potSel = document.getElementById("f-pot");
  var lightSel = document.getElementById("f-light");
  var dateInput = document.getElementById("f-last");
  var citySel = document.getElementById("f-city");
  var resultBox = document.getElementById("tool-result");
  var resultEl = document.getElementById("tool-result-box");

  dateInput.value = PipWatering.todayISO();
  renderHeroBar();

  var CITIES = [
    { name: "No city", lat: null },
    { name: "London, UK", lat: 51.5072, lon: -0.1276 },
    { name: "Lisbon, Portugal", lat: 38.7223, lon: -9.1393 },
    { name: "Berlin, Germany", lat: 52.5200, lon: 13.4050 },
    { name: "Austin, Texas", lat: 30.2672, lon: -97.7431 },
    { name: "Sydney, Australia", lat: -33.8688, lon: 151.2093 }
  ];

  var lastWeather = null;

  function cityWeatherKey() {
    var idx = citySel.selectedIndex;
    return idx > 0 ? CITIES[idx].name : null;
  }

  var weatherAttempts = 0;

  function fetchWeather() {
    var key = cityWeatherKey();
    if (!key) return;
    var city = CITIES[citySel.selectedIndex];
    var box = document.getElementById("weather-line");
    box.hidden = false;
    var status = document.getElementById("weather-status");
    var credit = document.getElementById("weather-credit");
    credit.hidden = true;
    status.className = "status is-loading";
    status.textContent = "Fetching today's temperature from open-meteo.com";

    var finish = function (temp) {
      lastWeather = { key: key, temp: temp };
      status.className = "status";
      status.textContent = "Today in " + key + ": " + Math.round(temp) + " C";
      credit.hidden = false;
      compute();
    };
    var fail = function () {
      lastWeather = null;
      status.className = "status is-error";
      status.textContent = "Could not reach the weather service. ";
      if (!status.querySelector("button")) {
        var retry = document.createElement("button");
        retry.className = "btn btn-sm retry";
        retry.type = "button";
        retry.textContent = "Try again";
        retry.addEventListener("click", function () { weatherAttempts = 0; fetchWeather(); });
        status.appendChild(document.createTextNode(" "));
        status.appendChild(retry);
      }
      credit.hidden = false;
      compute();
    };

    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + city.lat + "&longitude=" + city.lon + "&current=temperature_2m,relative_humidity_2m";
    var controller = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 8000);
    var retried = false;

    fetch(url, controller ? { signal: controller.signal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(function (data) {
        clearTimeout(timer);
        var t = data && data.current && typeof data.current.temperature_2m === "number" ? data.current.temperature_2m : null;
        if (t == null) throw new Error("no temperature");
        weatherAttempts = 0;
        finish(t);
      })
      .catch(function () {
        clearTimeout(timer);
        if (!retried && weatherAttempts < 1) {
          retried = true;
          weatherAttempts = 1;
          status.textContent = "Retrying the weather service";
          setTimeout(fetchWeather, 900);
          return;
        }
        weatherAttempts = 0;
        fail();
      });
  }

  function reasonLine(res, plantKey, pot, light, tempC) {
    var p = PipWatering.PLANTS[plantKey];
    var potWord = pot === "small" ? "a small pot dries faster" : pot === "large" ? "a large pot holds water longer" : "a medium pot is the baseline";
    var lightWord = light === "low" ? "low light slows drinking" : light === "direct" ? "direct sun dries it faster" : "bright, indirect light is the baseline";
    var parts = [];
    parts.push("A " + p.label.toLowerCase() + " wants water about every " + p.base + " days");
    if (pot !== "medium") parts.push(potWord);
    if (light !== "bright") parts.push(lightWord);
    if (tempC != null && tempC > 20) {
      var cut = res.tempAdjustment;
      if (cut < 0) parts.push("and today's " + Math.round(tempC) + " C shortens it by " + (-cut) + " day" + (cut === -1 ? "" : "s"));
    }
    return parts.join(", ") + ".";
  }

  function compute() {
    var plantKey = plantSel.value;
    var pot = potSel.value;
    var light = lightSel.value;
    var lastISO = dateInput.value;

    var tempC = null;
    if (lastWeather && lastWeather.key === cityWeatherKey()) tempC = lastWeather.temp;

    var res = PipWatering.computeIntervalDays(plantKey, pot, light, tempC);
    if (!res) return;
    var next = PipWatering.nextWateringDate(lastISO, res.days);
    if (!next) {
      resultEl.textContent = "Pick the date it was last watered to get a date out.";
      resultBox.hidden = false;
      return;
    }

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var diff = PipWatering.daysBetween(today, next);
    var when;
    if (diff === 0) when = "today";
    else if (diff === 1) when = "tomorrow";
    else if (diff < 0) when = Math.abs(diff) + " days ago (water it now)";
    else when = "in " + diff + " days";

    var line1 = document.createElement("p");
    line1.className = "result-line";
    var strong = document.createElement("span");
    strong.className = "result-date";
    strong.textContent = PipWatering.formatDate(next);
    var whenEl = document.createElement("span");
    whenEl.className = "result-days";
    whenEl.textContent = when;
    line1.appendChild(strong);
    line1.appendChild(whenEl);

    var line2 = document.createElement("p");
    line2.className = "result-reason";
    line2.textContent = reasonLine(res, plantKey, pot, light, tempC);

    resultEl.innerHTML = "";
    resultEl.appendChild(line1);
    resultEl.appendChild(line2);
    resultBox.hidden = false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    compute();
  });
  [plantSel, potSel, lightSel].forEach(function (el) {
    el.addEventListener("change", function () {
      heroPlant = plantSel.value; heroPot = potSel.value; heroLight = lightSel.value;
      renderHeroBar();
      compute();
    });
  });
  dateInput.addEventListener("change", function () { renderHeroBar(); compute(); });
  citySel.addEventListener("change", function () {
    lastWeather = null;
    if (!cityWeatherKey()) {
      document.getElementById("weather-line").hidden = true;
    } else {
      weatherAttempts = 0;
      fetchWeather();
    }
    compute();
  });

  compute();
})();
