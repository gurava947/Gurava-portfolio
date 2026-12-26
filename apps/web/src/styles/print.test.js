import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Everything that floats over the resume on a screen. On paper it would cover the words or print a black block.
const FLOATING = [
  ".site-header", ".site-footer", ".site-look-layer", ".three-3d-stage", ".project-lights", ".light-label",
  ".backdrop-colour", ".backdrop-beam", ".backdrop-grain", ".scroll-progress", ".settings-dock", ".toast-host",
];

it("leaves the menu, the scene and every floating part off the printed resume", () => {
  const css = readFileSync("src/styles/resume-page.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const print = css.slice(css.indexOf("@media print"));
  const hidden = [...print.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /display:\s*none/.test(body))
    .map(([, selectors]) => selectors)
    .join(",");
  expect(FLOATING.filter((name) => !new RegExp(`\\${name}(?![\\w-])`).test(hidden))).toEqual([]);
});
