// Runs before the first paint of a prerendered page, ahead of every other script. The build copies it to
// /assets as a classic script (see scripts/prerender.mjs), because the site's security policy does not
// allow scripts inside the HTML. Keep it tiny and free of imports.
(function boot() {
  var root = document.documentElement;
  var OPENING_MS = 2600;
  var PAINT_MS = 1500;

  function read(storage, key) {
    try {
      return window[storage].getItem(key);
    } catch {
      return null;
    }
  }

  // The page was built with the design in src/data/design.json. A visitor with a design of their own
  // gets their background colour now and their page as soon as React has drawn it, instead of a flash of
  // someone else's design.
  var saved = null;
  try {
    saved = JSON.parse(read("localStorage", "portfolio-theme-settings"));
  } catch {
    saved = null;
  }
  var ownDesign = Boolean(saved) && (saved.customized || saved.dock || (saved.schema >= 3 && saved.mode !== root.dataset.theme));
  if (ownDesign) {
    root.setAttribute("data-own-design", "");
    if (/^#[0-9a-f]{6}$/i.test(saved.background)) root.style.setProperty("--theme-background", saved.background);
  }

  // The opening plays on the first page of a visit.
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ownDesign && !still && window.location.pathname === "/" && !read("sessionStorage", "portfolio-intro-seen")) {
    root.setAttribute("data-opening", "");
    window.setTimeout(function finish() {
      root.removeAttribute("data-opening");
      var opening = document.querySelector(".site-intro");
      if (opening) opening.remove();
    }, OPENING_MS);
  }
  try {
    window.sessionStorage.setItem("portfolio-intro-seen", "1");
  } catch {
    // Without storage the opening plays again on the next visit.
  }

  // The page is finished HTML, so the scripts and the catalog wait for the first paint and leave the
  // connection to the styles and the fonts. A visitor who sees nothing until React has drawn the page
  // gets them at once.
  var started = false;
  function wake() {
    if (started) return;
    started = true;
    if (!read("sessionStorage", "practicefolio.catalog.v9")) {
      window.folioCatalog = window.fetch("/data/catalog.json", { headers: { Accept: "application/json" } });
      window.folioCatalog.catch(function ignore() {});
    }
    document.querySelectorAll('link[rel="later"]').forEach(function load(link) {
      link.rel = "modulepreload";
      if (!link.hasAttribute("data-main")) return;
      var script = document.createElement("script");
      script.type = "module";
      script.crossOrigin = "";
      script.src = link.href;
      document.head.append(script);
    });
  }

  document.addEventListener("DOMContentLoaded", function ready() {
    // A tab opened in the background is not painted until someone looks at it.
    if (ownDesign || document.hidden) wake();
  });
  // The page can finish loading before it is painted, so the load event is only for browsers that do not
  // report paints, and for a paint that never comes.
  var reports = false;
  try {
    new window.PerformanceObserver(function painted(list) {
      if (list.getEntriesByName("first-contentful-paint").length) wake();
    }).observe({ type: "paint", buffered: true });
    reports = true;
  } catch {
    // The load event starts them instead.
  }
  window.addEventListener("load", function loaded() {
    window.setTimeout(wake, reports ? PAINT_MS : 0);
  });

  // A button pressed before React is ready is pressed again by src/startPage.jsx once it is.
  document.addEventListener("click", function remember(event) {
    if (window.folioReady) return;
    var button = event.target.closest && event.target.closest("button");
    if (button) window.folioPressed = button;
  }, true);
}());
