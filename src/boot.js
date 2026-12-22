// Runs before the first paint of a prerendered page, ahead of every other script. The build copies it to
// /assets as a classic script (see scripts/prerender.mjs), because the site's security policy does not
// allow scripts inside the HTML. Keep it tiny and free of imports.
(function boot() {
  var root = document.documentElement;
  var OPENING_MS = 2600;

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

  // React needs the catalog before the page can come alive. Asking for it once the first paint is out of
  // the way keeps it from competing with the styles and fonts.
  if (!read("sessionStorage", "practicefolio.catalog.v9")) {
    window.requestAnimationFrame(function ask() {
      window.folioCatalog = window.fetch("/data/catalog.json", { headers: { Accept: "application/json" } });
      window.folioCatalog.catch(function ignore() {});
    });
  }
}());
