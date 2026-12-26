// Bundled for Node by scripts/prerender.mjs. Draws one page the way a first-time visitor sees it.
import { StrictMode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { prerenderToNodeStream } from "react-dom/static";
import App from "./App";
import SiteIntro from "./components/motion/SiteIntro";
import { describePage } from "./config/pages";
import { isAnimationOn } from "./config/experience";
import { PORTFOLIO } from "./data/portfolio";
import { applySiteDesign, SITE_SETTINGS } from "./hooks/useTheme";
import { primeCatalog } from "./services/catalogApi";

export { applySiteDesign, describePage, primeCatalog };

export async function drawPage() {
  const problems = [];
  const { prelude } = await prerenderToNodeStream(<StrictMode><App /></StrictMode>, {
    // React moves long finished parts to the end of the page and puts them back with an inline script.
    // The site's security policy blocks inline scripts, so everything stays where it belongs.
    progressiveChunkSize: Number.POSITIVE_INFINITY,
    onError: (error) => problems.push(error),
  });
  let html = "";
  for await (const chunk of prelude) html += chunk;
  if (problems.length) throw problems[0];
  return html;
}

export function drawOpening() {
  return isAnimationOn(SITE_SETTINGS.experience, "timeline")
    ? renderToStaticMarkup(<SiteIntro name={PORTFOLIO.hero.name.join(" ")} />)
    : "";
}
