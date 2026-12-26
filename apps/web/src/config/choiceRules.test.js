import { readFileSync, readdirSync } from "node:fs";
import { LOADER_STYLES } from "@portfolio/ui/loaderSettings";
import { describe, expect, it } from "vitest";
import { CERTIFICATE_EFFECTS, PROJECT_EFFECTS } from "./cardEffects";
import { SHELF_MOTION_PRESETS } from "./cardMotion";
import { CHOICES } from "./experience";
import { LAYOUT_AREAS, getLayoutPatternsForArea } from "./layoutPatterns";
import { BACKGROUND_PATTERNS, HEADLINE_STYLES, HERO_TEXT_STYLES, LOOK_GRADIENTS, LOOK_PRESETS } from "./siteLook";

// Many choices only put a word on <html> or on a card, and a stylesheet does the rest. A choice whose rule
// is missing would be a button that does nothing.
const sheets = (folder) => readdirSync(folder, { recursive: true })
  .filter((name) => name.endsWith(".css"))
  .map((name) => readFileSync(`${folder}/${name}`, "utf8"));
const CSS = ["src/styles", "src/components", "../../packages/ui/styles"].flatMap(sheets).concat(readFileSync("src/App.css", "utf8")).join("\n");

const ids = (list) => list.map((item) => item.id);

// Each row: the attribute, its choices, and the ones that are the stylesheet's own starting look.
const ATTRIBUTES = [
  ["data-exp-reveal", CHOICES.reveal, ["stand"]],
  ["data-exp-page", CHOICES.page, ["depth"]],
  ["data-exp-type", CHOICES.type, ["signature"]],
  ["data-hero-text", ids(HERO_TEXT_STYLES), ["static", "decode"]],
  ["data-bg-pattern", ids(BACKGROUND_PATTERNS), ["none"]],
  ["data-look-gradient", ids(LOOK_GRADIENTS), ["theme"]],
  ["data-look-heading", ids(HEADLINE_STYLES), ["plain"]],
  ["data-look", ids(LOOK_PRESETS), ["practice"]],
  ["data-shelf-motion", ids(SHELF_MOTION_PRESETS), ["studio"]],
  ...LAYOUT_AREAS.map(({ id, attribute }) => [
    `data-${attribute.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, ids(getLayoutPatternsForArea(id)), ["default"],
  ]),
];

describe("choices a stylesheet draws", () => {
  it.each(ATTRIBUTES)("%s has a rule for every choice", (attribute, choices, plain) => {
    const missing = choices.filter((id) => !plain.includes(id) && !CSS.includes(`[${attribute}="${id}"]`));
    expect(missing).toEqual([]);
  });

  // "Curtain reveal" is an element of its own on the card, so it needs no rule.
  it("draws every card effect", () => {
    const missing = (card, effects) => ids(effects).filter((id) => !["none", "reveal"].includes(id) && !CSS.includes(`${card}[data-card-fx="${id}"]`));
    expect(missing(".lab-project-card", PROJECT_EFFECTS)).toEqual([]);
    expect(missing(".lab-certificate-card", CERTIFICATE_EFFECTS)).toEqual([]);
  });

  it("draws every loading sign", () => {
    expect(LOADER_STYLES).toContain("shapes");
    expect(CSS).toContain(".load-spinner-shapes");
  });

  // A rule for a class that no component draws is a switch or a choice that does nothing.
  it("moves things that are on a page", () => {
    const code = ["src", "../../packages/ui/src"].flatMap((folder) => readdirSync(folder, { recursive: true })
      .filter((name) => /\.jsx?$/.test(name) && !/\.test\.|^projects[\\/]/.test(name))
      .map((name) => readFileSync(`${folder}/${name}`, "utf8"))).join("\n");
    const rules = [...CSS.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]*\[data-anim~=[^{}]*)\{/g)]
      .flatMap(([, selectors]) => selectors.split(/,(?![^()]*\))/));
    const unused = rules.filter((rule) => [...rule.matchAll(/\.([a-zA-Z][\w-]+)/g)].some(([, name]) => !code.includes(name)));
    expect(rules.length).toBeGreaterThan(50);
    expect(unused.map((rule) => rule.trim())).toEqual([]);
  });

  it("has the choices the plan added", () => {
    expect(CHOICES.reveal).toContain("grow");
    expect(CHOICES.page).toContain("iris");
    expect(CHOICES.type).toContain("mixed");
    expect(CHOICES.form).toEqual(expect.arrayContaining(["net", "loop", "water"]));
    expect(ids(HERO_TEXT_STYLES)).toContain("decode");
    expect(ids(PROJECT_EFFECTS)).toContain("shine");
  });
});
