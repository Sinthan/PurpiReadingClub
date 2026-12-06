/* Random info dump: one random curiosity per book, different on every visit.
   Pool: PURPI.facts (js/data/facts.js). The last shown index per book is kept in localStorage
   so a reload never repeats the same fact; the button draws a new set in place. */
(function () {
  "use strict";
  var pool = (window.PURPI || {}).facts;
  var cards = document.querySelectorAll("[data-fact]");
  var button = document.querySelector("[data-fact-shuffle]");
  if (!pool || !cards.length) return;

  var KEY = "purpi.facts.last.v1";
  var last = {};
  try { last = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { last = {}; }

  function pick(slug) {
    var list = pool[slug] || [];
    if (list.length < 2) return 0;
    var prev = last[slug];
    if (typeof prev !== "number" || prev >= list.length) prev = null;
    // Draw among the other facts, skipping the one shown last time.
    var i = Math.floor(Math.random() * (prev === null ? list.length : list.length - 1));
    if (prev !== null && i >= prev) i += 1;
    return i;
  }

  function draw(animate) {
    cards.forEach(function (card) {
      var slug = card.getAttribute("data-fact");
      var list = pool[slug];
      if (!list || !list.length) return;
      var i = pick(slug);
      last[slug] = i;
      card.querySelector("[data-fact-text]").textContent = list[i];
      if (animate) {
        card.classList.remove("is-new");
        void card.offsetWidth; // restart the animation
        card.classList.add("is-new");
      }
    });
    try { localStorage.setItem(KEY, JSON.stringify(last)); } catch (err) { /* private mode: no memory */ }
  }

  draw(false);
  if (button) {
    button.hidden = false;
    button.addEventListener("click", function () { draw(true); });
  }
})();
