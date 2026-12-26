// The shared element transition: the title on a card becomes the heading of the page it opens.
// The browser matches the two by view-transition-name, which only one element may hold at a time, so
// the name moves from the card to the heading while the page changes, and is removed afterwards.

const NAME = "shared-title";
const DETAIL_PAGE = /^\/(projects|certificates)\/[^/]+$/;
// A page's code may still be loading. The old page stays on screen meanwhile, so wait only briefly.
const WAIT_MS = 300;
const POLL_MS = 20;

const setName = (node, value) => {
  if (node) node.style.viewTransitionName = value;
};

export function nameSharedTitle(link, pathname) {
  if (!DETAIL_PAGE.test(pathname)) return null;
  const card = link?.closest?.("article, li") || link;
  const source = card?.querySelector?.("[data-shared-title], h2, h3");
  if (!source) return null;
  let heading = null;
  setName(source, NAME);

  return {
    async arrive() {
      setName(source, "");
      for (let waited = 0; waited < WAIT_MS && !heading; waited += POLL_MS) {
        heading = document.querySelector("main h1");
        if (!heading) await new Promise((resolve) => { window.setTimeout(resolve, POLL_MS); });
      }
      setName(heading, NAME);
    },
    clear() {
      setName(source, "");
      setName(heading, "");
    },
  };
}
