import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_EXPERIENCE, PALETTES, getExperienceVariables, getSurfaceVariables, resolvePalette } from "../config/experience";
import { blendOver, contrastRatio, rgbToHex } from "../utils/stageColor";

/* Every text colour the site mixes, on every surface it stands on, in every palette and in both modes.
   The numbers come from the stylesheets, so a change there is measured here. */

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const read = (path) => strip(readFileSync(path, "utf8"));
const theme = read("../../packages/ui/styles/theme.css");
const tokens = read("../../packages/ui/styles/tokens.css");
const variables = (css, selector) => {
  const found = {};
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(",").some((one) => one.trim() === selector)) continue;
    for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)) found[name] = value;
  }
  return found;
};

function colours(palette, mode) {
  const base = {
    ...variables(theme, ":root"), ...variables(tokens, ":root"),
    ...variables(theme, `:root[data-theme="${mode}"]`), ...variables(tokens, `:root[data-theme="${mode}"]`),
  };
  const preset = PALETTES[palette][mode];
  const resolved = resolvePalette({ ...DEFAULT_EXPERIENCE, palette }, mode);
  const { primary, secondary, accent, background } = resolved || preset;
  const surfaces = Object.fromEntries(Object.entries(getSurfaceVariables(resolved)).filter(([, value]) => value));
  return {
    ...base, ...surfaces,
    "--theme-primary": primary, "--theme-secondary": secondary, "--theme-accent": accent, "--theme-background": background,
  };
}

const mix = (top, bottom, amount) => rgbToHex(blendOver(top, bottom, amount));

// `color-mix(in srgb, <accent> 78%, <text>)` as a number, read from the rule that uses it.
const share = (file, selector, property = "color") => {
  const rule = [...read(file).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .find(([, selectors, body]) => selectors.split(",").some((one) => one.trim() === selector) && new RegExp(`(^|;)\\s*${property}:[^;]*%`).test(body));
  return Number(rule[2].match(new RegExp(`(?:^|;)\\s*${property}:[^;]*?(\\d+)%`))[1]) / 100;
};

const CARD = "src/styles/project-lab.css";
const category = share(CARD, ".lab-card-category");
const description = share(CARD, ".lab-card-description");
const chip = share(CARD, ".lab-card-tech li");
const accentText = share("src/styles/home.css", ".portfolio-home", "--folio-accent-text");
const folder = "src/components/ui/GlassFolderCard.css";
const kicker = share(folder, ".collection-folder-kicker");
const shelfCount = share("src/styles/hero-shelves.css", ".home-shelf-count");
const fieldEdge = share("../../packages/ui/styles/controls.css", ".ui-field", "border");
const shelves = [...read(CARD).matchAll(/\.lab-project-card\.is-[\w]+ \{ --lab-card-accent: (#[0-9a-f]{6})/g)].map(([, hex]) => hex);

const cases = Object.keys(PALETTES).flatMap((palette) => ["dark", "light"].map((mode) => [palette, mode]));

describe.each(cases)("%s, %s", (palette, mode) => {
  const at = colours(palette, mode);
  const page = at["--theme-background"];
  const card = at["--theme-card-bg"];
  const surfaces = { page, card, chip: at["--theme-card-chip-bg"] };
  const text = at["--theme-text"];
  const onCard = at["--theme-card-text"];
  const primary = at["--theme-primary"];
  const accent = mode === "dark" ? primary : mix(primary, text, accentText);
  const readable = (name, colour, backgrounds, least = 4.5) => {
    const low = Object.entries(backgrounds)
      .map(([place, background]) => [place, Number(contrastRatio(colour, background).toFixed(2))])
      .filter(([, ratio]) => ratio < least)
      .map(([place, ratio]) => `${name} ${colour} on ${place}: ${ratio}`);
    return low;
  };

  it("keeps running text readable", () => {
    expect([
      ...readable("text", text, surfaces),
      ...readable("quiet text", at["--theme-muted-text"], surfaces),
      ...readable("card text", onCard, surfaces),
      ...readable("quiet card text", at["--theme-card-muted"], { card, chip: surfaces.chip }),
      ...readable("card description", mix(onCard, card, description), { card }),
      ...readable("card chip", mix(onCard, card, chip), { card: mix(onCard, card, 0.04) }),
    ]).toEqual([]);
  });

  it("keeps coloured text readable", () => {
    expect([
      ...readable("main colour", primary, { page, card }),
      ...readable("accent text", accent, { page, card }),
      ...readable("text on the main colour", at["--theme-on-primary"], { button: primary }),
      ...readable("good", at["--good"], { page, card }),
      ...readable("bad", at["--bad"], { page, card }),
      ...[primary, ...shelves].flatMap((shelf) => (
        readable("shelf name", mix(shelf, onCard, category), { card: mix(shelf, card, 0.14) }))),
      ...shelves.flatMap((shelf) => [
        ...readable("folder label", mix(shelf, text, kicker), { page, card }),
        ...readable("shelf count", mix(shelf, text, shelfCount), { page, card }),
      ]),
    ]).toEqual([]);
  });

  it("keeps text on the clearest glass readable with the scene shining through", () => {
    const { "--exp-glass-fill": fill } = getExperienceVariables({ ...DEFAULT_EXPERIENCE, palette, glass: 100 });
    const glass = Object.fromEntries(["--theme-primary", "--theme-secondary", "--theme-accent"].map((name) => (
      [`glass over ${name}`, mix(card, mix(at[name], page, mode === "dark" ? 0.27 : 0.54), (mode === "dark" ? parseInt(fill, 10) : 40 + parseInt(fill, 10) * 0.6) / 100)])));
    expect([
      ...readable("text", text, glass),
      ...readable("quiet text", at["--theme-muted-text"], glass),
      ...readable("accent text", accent, glass),
    ]).toEqual([]);
  });

  it("keeps the focus ring and the edge of a field visible", () => {
    expect([
      ...readable("focus ring", mix(primary, text, 0.72), surfaces, 3),
      ...readable("field edge", mix(text, page, fieldEdge), { page }, 3),
      ...readable("large coloured words", at["--theme-secondary"], { page }, 3),
      ...readable("large coloured words", at["--theme-accent"], { page }, 3),
    ]).toEqual([]);
  });
});
