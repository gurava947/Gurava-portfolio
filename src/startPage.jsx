import { StrictMode, startTransition, useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { followsSiteDesign } from "./hooks/useTheme";
import { followsResumeDefaults } from "./hooks/useResumeLayout";
import { fetchCatalog, primeCatalog, readCachedCatalog } from "./services/catalogApi";

const FIRST_RETRY_MS = 2000;
const LONGEST_RETRY_MS = 30000;

// Presses the button a visitor pressed while the scripts were still on their way.
function Ready() {
  useEffect(() => {
    window.folioReady = true;
    const pressed = window.folioPressed;
    delete window.folioPressed;
    if (pressed?.isConnected) pressed.click();
  }, []);
  return null;
}

const page = <StrictMode><App /><Ready /></StrictMode>;

// Whether the HTML that came with this address is what React would draw for this visitor.
export function canKeepPage(container) {
  const { pathname, search } = window.location;
  return container.dataset.page === pathname
    && (!search || pathname === "/")
    && followsSiteDesign()
    && (pathname !== "/resume" || followsResumeDefaults());
}

function drawPage(container) {
  container.replaceChildren();
  delete container.dataset.page;
  createRoot(container).render(page);
  document.documentElement.removeAttribute("data-own-design");
}

// The page is already readable and its links work, so a failed request is worth repeating quietly.
async function catalogForPage() {
  const cached = readCachedCatalog();
  if (cached && !cached.isStale) return cached.data;
  for (let wait = FIRST_RETRY_MS; ; wait = Math.min(LONGEST_RETRY_MS, wait * 2)) {
    try {
      return (await fetchCatalog()).data;
    } catch (error) {
      console.warn("The catalog could not be loaded. Trying again.", error);
      await new Promise((resolve) => { window.setTimeout(resolve, wait); });
    }
  }
}

// Prerendered pages are taken over as they are. Every other address, and every visitor with a design of
// their own, gets a page drawn from nothing.
export async function startPage(container) {
  if (!container.firstElementChild || !canKeepPage(container)) {
    drawPage(container);
    return;
  }
  primeCatalog(await catalogForPage());
  // A transition lets the browser answer taps and scrolling between the pieces of this work.
  startTransition(() => {
    hydrateRoot(container, page, {
      onRecoverableError: (error) => console.warn("Part of the page was drawn again.", error),
    });
  });
}
