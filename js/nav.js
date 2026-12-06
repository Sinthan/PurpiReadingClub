/* Soft navigation: internal links load the next page without reloading, so the background music
   (js/music.js) keeps playing. The new page's <body> replaces the old one, then its scripts run
   again in order. Listeners that page scripts put on window/document are removed at each change.
   Loaded in <head> before every other script. Falls back to normal links when opened from disk,
   when fetch fails, or for anything that is not a page of this site. */
(function () {
  "use strict";
  if (window.PURPI_NAV || location.protocol === "file:" || !window.fetch || !history.pushState || !window.DOMParser) return;
  window.PURPI_NAV = true;

  var add = EventTarget.prototype.addEventListener;
  var remove = EventTarget.prototype.removeEventListener;

  // Track listeners added by page scripts on long-lived targets, so they can be dropped later.
  var tracked = [];
  [window, document, document.documentElement].forEach(function (target) {
    target.addEventListener = function (type, fn, opts) {
      tracked.push([this, type, fn, opts]);
      return add.call(this, type, fn, opts);
    };
  });
  function cleanup() {
    tracked.forEach(function (l) { remove.call(l[0], l[1], l[2], l[3]); });
    tracked = [];
  }

  var site = new URL(".", document.currentScript ? document.currentScript.src.replace(/js\/nav\.js.*$/, "") : location.href).href;
  function isPage(a) {
    if (a.target && a.target !== "_self") return false;
    if (a.hasAttribute("download") || a.getAttribute("rel") === "external") return false;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.href.indexOf(site) !== 0) return false;
    if (!/(\.html|\/)$/.test(url.pathname)) return false;
    if (url.pathname === location.pathname && url.hash) return false; // in-page anchor
    return true;
  }

  var token = 0;
  function go(url, push) {
    var mine = ++token;
    document.documentElement.classList.add("is-navigating");
    fetch(url, { credentials: "same-origin" })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.text(); })
      .then(function (html) {
        if (mine !== token) return;
        var doc = new DOMParser().parseFromString(html, "text/html");
        if (push) history.pushState({ purpi: true }, "", url);
        var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (document.startViewTransition && !calm) document.startViewTransition(function () { swap(doc); });
        else swap(doc);
      })
      .catch(function () { location.href = url; })
      .then(function () { if (mine === token) document.documentElement.classList.remove("is-navigating"); });
  }

  function swap(doc) {
    cleanup();
    document.title = doc.title;
    ["description", "theme-color"].forEach(function (name) {
      var next = doc.querySelector('meta[name="' + name + '"]'), cur = document.querySelector('meta[name="' + name + '"]');
      if (next && cur) cur.setAttribute("content", next.getAttribute("content"));
    });
    var keep = Array.prototype.slice.call(document.body.querySelectorAll(":scope > [data-persist]"));
    var scripts = Array.prototype.slice.call(doc.body.querySelectorAll("script"));
    scripts.forEach(function (s) { s.remove(); });
    document.body.className = doc.body.className;
    document.body.replaceChildren.apply(document.body, Array.prototype.slice.call(doc.body.childNodes));
    keep.forEach(function (el) { document.body.append(el); });
    window.scrollTo(0, 0);
    // Run the page's scripts again, in order (data files first, as in the HTML).
    scripts.forEach(function (old) {
      if (old.hasAttribute("data-persist")) return;
      var s = document.createElement("script");
      if (old.getAttribute("src")) { s.src = new URL(old.getAttribute("src"), location.href).href; s.async = false; }
      else s.textContent = old.textContent;
      document.body.append(s);
    });
    var main = document.querySelector("main, h1");
    if (main) { main.setAttribute("tabindex", "-1"); main.focus({ preventScroll: true }); }
  }

  add.call(document, "click", function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a || !isPage(a)) return;
    ev.preventDefault();
    if (a.href === location.href) return;
    go(a.href, true);
  });
  add.call(window, "popstate", function () { go(location.href, false); });
  history.scrollRestoration = "manual";
  history.replaceState({ purpi: true }, "", location.href);
})();
