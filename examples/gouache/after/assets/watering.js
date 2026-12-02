/* The watering rule, shared by the site tool and the app.
   It is deliberately visible: every number is in the PLANTS table and
   the tool shows the arithmetic it used. A rule of thumb, not botanical advice. */

(function (global) {
  "use strict";

  var PLANTS = {
    fern:        { label: "Fern",        base: 3,  thirst: "loves damp soil" },
    cactus:      { label: "Cactus",      base: 21, thirst: "likes to dry out" },
    pothos:      { label: "Pothos",      base: 7,  thirst: "forgives a late watering" },
    basil:       { label: "Basil",       base: 2,  thirst: "wilts the day it is thirsty" },
    "peace lily": { label: "Peace lily", base: 5,  thirst: "droops when thirsty" },
    "snake plant": { label: "Snake plant", base: 14, thirst: "prefers to be left alone" }
  };

  var POT_FACTOR = { small: 0.85, medium: 1, large: 1.25 };
  var LIGHT_FACTOR = { low: 1.15, bright: 1, direct: 0.85 };

  /* Hot-day adjustment: every 5 C over 20 C shortens the interval by 1 day,
     never below half the base interval. Below 20 C does nothing. */
  function tempAdjustment(days, base, tempC) {
    if (tempC == null || isNaN(tempC)) return 0;
    if (tempC <= 20) return 0;
    var cut = Math.floor((tempC - 20) / 5);
    var maxCut = Math.floor(base / 2);
    return -Math.min(cut, maxCut);
  }

  function roundToHalf(n) { return Math.round(n * 2) / 2; }

  function computeIntervalDays(plantKey, pot, light, tempC) {
    var p = PLANTS[plantKey];
    if (!p) return null;
    var base = p.base;
    var days = base * POT_FACTOR[pot] * LIGHT_FACTOR[light];
    days = roundToHalf(days);
    var adj = tempAdjustment(days, base, tempC);
    var finalDays = Math.max(1, roundToHalf(days + adj));
    return {
      plant: p.label,
      base: base,
      raw: days,
      tempAdjustment: adj,
      days: finalDays
    };
  }

  function nextWateringDate(lastWateredISO, intervalDays) {
    var last = lastWateredISO ? new Date(lastWateredISO + "T00:00:00") : null;
    if (!last || isNaN(last.getTime())) return null;
    var next = new Date(last.getTime());
    next.setDate(next.getDate() + intervalDays);
    return next;
  }

  function daysBetween(from, to) {
    return Math.round((to - from) / 86400000);
  }

  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function formatDate(d) {
    return WEEKDAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
  }

  function todayISO() {
    var now = new Date();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + m + "-" + day;
  }

  global.PipWatering = {
    PLANTS: PLANTS,
    POT_FACTOR: POT_FACTOR,
    LIGHT_FACTOR: LIGHT_FACTOR,
    computeIntervalDays: computeIntervalDays,
    nextWateringDate: nextWateringDate,
    daysBetween: daysBetween,
    formatDate: formatDate,
    todayISO: todayISO
  };
})(window);
