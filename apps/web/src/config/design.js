// A design is every choice on the settings page. This file knows its groups, what each starts with, and how
// the choices become the values the pages read. It touches neither the page nor the browser's storage.
import { DEFAULT_LOADER_SETTINGS, normalizeLoaderSettings } from "@portfolio/ui/loaderSettings";
import siteDesign from "../data/design.json";
import { contrastRatio } from "../utils/stageColor";
import { DEFAULT_CARD_EFFECTS, normalizeCardEffects } from "./cardEffects";
import { DEFAULT_SHELF_MOTION, normalizeShelfMotion } from "./cardMotion";
import { DEFAULT_CARD_UI_SETTINGS, cornersOf, normalizeCardUISettings } from "./cardUI";
import { DEFAULT_EXPERIENCE, isAnimationOn, normalizeExperience, resolvePalette, untilReadable } from "./experience";
import { DEFAULT_FEATURE_RAIL, normalizeFeatureRail } from "./featureRail";
import { DEFAULT_LAYOUT_SETTINGS, normalizeLayoutSettings } from "./layoutPatterns";
import { DEFAULT_RESUME, normalizeResume } from "./resumeLayout";
import { DEFAULT_SHELF_3D, normalizeShelf3d } from "./shelf3d";
import { DEFAULT_SITE_LOOK, normalizeSiteLook } from "./siteLook";
import { DEFAULT_PLAYGROUND_THEME, normalizePlaygroundTheme } from "./themeSync";
import { DEFAULT_THREE_3D, normalizeThree3d } from "./three3d";

// The colours of the "Signature" palette, which the stylesheets are written with.
export const MODE_COLORS = {
  dark: { primary: "#f2b441", secondary: "#7fd6cf", accent: "#f0906f", background: "#0a1519" },
  light: { primary: "#6d5ce8", secondary: "#0891b2", accent: "#db2777", background: "#f1f5fb" },
};
const CARD_COLORS = {
  dark: { paper: "#202822", text: "#eef2e8" },
  light: { paper: "#ffffff", text: "#18231d" },
};

export const normalizeMode = (value) => (value === "dark" ? "dark" : "light");

// What each group starts with, and the function that makes any input safe to use.
const GROUPS = {
  cardUI: [DEFAULT_CARD_UI_SETTINGS, normalizeCardUISettings],
  loader: [DEFAULT_LOADER_SETTINGS, normalizeLoaderSettings],
  layout: [DEFAULT_LAYOUT_SETTINGS, normalizeLayoutSettings],
  effects: [DEFAULT_CARD_EFFECTS, normalizeCardEffects],
  motion: [DEFAULT_SHELF_MOTION, normalizeShelfMotion],
  shelf3d: [DEFAULT_SHELF_3D, normalizeShelf3d],
  three3d: [DEFAULT_THREE_3D, normalizeThree3d],
  featureRail: [DEFAULT_FEATURE_RAIL, normalizeFeatureRail],
  look: [DEFAULT_SITE_LOOK, normalizeSiteLook],
  playgroundTheme: [DEFAULT_PLAYGROUND_THEME, normalizePlaygroundTheme],
  resume: [DEFAULT_RESUME, normalizeResume],
  experience: [DEFAULT_EXPERIENCE, normalizeExperience],
};

export const DEFAULT_THEME_SETTINGS = {
  mode: "dark",
  ...MODE_COLORS.dark,
  reducedMotion: false,
  ...Object.fromEntries(Object.entries(GROUPS).map(([key, [initial]]) => [key, initial])),
  // The floating design panel on the pages. A tool for whoever is designing, never part of a design.
  dock: false,
};

export const DESIGN_GROUPS = ["mode", ...Object.keys(GROUPS)];

export function pickDesign(settings) {
  return Object.fromEntries(DESIGN_GROUPS.map((key) => [key, settings[key]]));
}

const isGroup = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

// A copied design leaves out every group that is at its default. Naming them all again makes applying
// it reset those groups too, so the result looks the same wherever it is pasted.
export function completeDesign(design) {
  const everyGroup = Object.fromEntries(Object.entries(GROUPS).map(([key, [initial]]) => [key, isGroup(initial) ? {} : initial]));
  return { mode: DEFAULT_THEME_SETTINGS.mode, ...everyGroup, ...design };
}

// Card tilt used to be a card setting of its own.
function withOneTilt(design) {
  const tilt = design?.cardUI?.tiltIntensity;
  if (!Number.isFinite(tilt) || tilt === DEFAULT_EXPERIENCE.tilt) return design;
  return { ...design, experience: { ...design.experience, tilt } };
}

// Every group a saved design has, made safe.
export function readGroups(saved) {
  const design = withOneTilt(saved);
  return Object.fromEntries(Object.entries(GROUPS).map(([key, [, normalize]]) => [key, normalize(design?.[key])]));
}

export function withMode(settings, value) {
  const mode = normalizeMode(value);
  return { ...settings, ...MODE_COLORS[mode], mode };
}

// Lays a design over the settings. A group in the design replaces that whole group, with anything it
// leaves out going back to the built-in default, so the same design always gives the same result.
export function withDesign(settings, value) {
  const design = withOneTilt(value);
  const next = design.mode ? withMode(settings, design.mode) : { ...settings };
  Object.entries(GROUPS).forEach(([key, [, normalize]]) => {
    if (design[key]) next[key] = normalize(design[key]);
  });
  return next;
}

// Changes some values and leaves the rest of each group alone. `colors` and `surfaces` are groups inside a
// group, so their values are merged one by one too.
export function withChanges(settings, changes) {
  let next = { ...settings };
  Object.entries(changes).forEach(([key, value]) => {
    if (key === "mode") {
      next = withMode(next, value);
    } else if (!GROUPS[key]) {
      next[key] = value;
    } else if (!isGroup(value)) {
      next[key] = GROUPS[key][1](value);
    } else {
      const group = { ...next[key] };
      Object.entries(value).forEach(([name, item]) => {
        group[name] = isGroup(item) ? { ...group[name], ...item } : item;
      });
      next[key] = GROUPS[key][1](group);
    }
  });
  return next;
}

// What a first-time visitor sees: the built-in defaults with src/data/design.json on top.
export const SITE_SETTINGS = withDesign(DEFAULT_THEME_SETTINGS, siteDesign);

const SHADOW_STRENGTH = { none: 0, soft: 15, raised: 25, floating: 35 };
const MOST_CARD_TILT = 14;

// Text on a card can be read whatever colours were picked. The picked colour stays saved, so it comes back
// as soon as the other one allows it.
function readableCard(cardUI, palette, mode) {
  const { backgroundColor, textColor } = cardUI;
  if (backgroundColor === "theme" && textColor === "theme") return cardUI;
  const paper = backgroundColor === "theme" ? palette?.cardBackground || CARD_COLORS[mode].paper : backgroundColor;
  const text = textColor === "theme" ? CARD_COLORS[mode].text : textColor;
  if (contrastRatio(text, paper) >= 4.5) return cardUI;
  const target = contrastRatio("#ffffff", paper) >= contrastRatio("#000000", paper) ? "#ffffff" : "#000000";
  return { ...cardUI, textColor: untilReadable(text, paper, target, 4.6) };
}

// One choice can decide several values. They are worked out here and never saved.
export function resolveSettings(stored) {
  const { experience, mode } = stored;
  const palette = resolvePalette(experience, mode);
  const { glass, tilt, corners } = experience;
  const reducedMotion = stored.reducedMotion || experience.motion === "off";
  return {
    palette,
    settings: {
      ...stored,
      ...(palette ? { primary: palette.primary, secondary: palette.secondary, accent: palette.accent, background: palette.background } : {}),
      cardUI: {
        ...readableCard(stored.cardUI, palette, mode),
        ...(stored.cardUI.ownCorners ? {} : cornersOf(corners)),
        tiltIntensity: Math.min(MOST_CARD_TILT, tilt),
      },
      effects: { ...stored.effects, tilt },
      reducedMotion,
      animationIntensity: reducedMotion ? "none" : "smooth",
      animatedBlobs: isAnimationOn(experience, "gradient-bg"),
      cardOpacity: Math.round(26 - glass * 0.2),
      borderOpacity: Math.round(8 + glass * 0.2),
      shadowIntensity: SHADOW_STRENGTH[stored.cardUI.shadowDepth],
    },
  };
}
