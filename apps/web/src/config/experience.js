// The "Experience" design group: colours, type, glass, depth, and which of the site's 30 animation
// types run. useTheme turns it into attributes and custom properties on <html>, and home.css and
// experience.css read those. The labels the settings page shows are in config/animationCatalog.js.

import { contrastRatio, hexToRgb, normalizeHexColor, rgbToHex } from "../utils/stageColor";

export const ANIMATION_IDS = [
  "hover", "fade", "slide", "zoom", "rotate", "float",
  "reveal", "parallax", "sticky", "progress",
  "typewriter", "kinetic", "split", "gradient-text",
  "micro", "modal", "accordion", "toast",
  "timeline", "morph", "three-d", "particle", "webgl", "lottie",
  "gradient-bg", "glow", "grain", "wipe",
  "page", "shared",
];

// `amount` scales how far things travel.
export const MOTION_LEVELS = {
  off: { label: "Off", amount: 0 },
  calm: { label: "Calm", amount: 0.5 },
  full: { label: "Full", amount: 1 },
  max: { label: "Extreme", amount: 1.6 },
};

export const PALETTES = {
  signature: {
    label: "Signature",
    dark: { primary: "#f2b441", secondary: "#7fd6cf", accent: "#f0906f", background: "#0a1519" },
    light: { primary: "#6a58e4", secondary: "#0891b2", accent: "#db2777", background: "#f1f5fb" },
  },
  indigo: {
    label: "Indigo beam",
    dark: { primary: "#9a92ff", secondary: "#c8ccff", accent: "#6f9bff", background: "#040407" },
    light: { primary: "#5146c4", secondary: "#2f61a8", accent: "#8a3fb0", background: "#f4f3fd" },
  },
  ember: {
    label: "Ember",
    dark: { primary: "#ff6a55", secondary: "#ffd9cf", accent: "#ff9f5a", background: "#070304" },
    light: { primary: "#b3261a", secondary: "#8a4636", accent: "#a34c00", background: "#fcf3f1" },
  },
  voltage: {
    label: "Voltage",
    dark: { primary: "#d8f24a", secondary: "#86bdf2", accent: "#f3f7cf", background: "#040503" },
    light: { primary: "#4d6500", secondary: "#1d64a0", accent: "#7a5c00", background: "#f7f9ec" },
  },
  ultraviolet: {
    label: "Ultraviolet",
    dark: { primary: "#b79cff", secondary: "#5fe1ff", accent: "#ff8fc7", background: "#0e0b1f" },
    light: { primary: "#6a45d6", secondary: "#0b6f8c", accent: "#b82672", background: "#f5f2fd" },
  },
  emerald: {
    label: "Emerald",
    dark: { primary: "#5fe3a1", secondary: "#8fd3ff", accent: "#f5d565", background: "#07150f" },
    light: { primary: "#0f7046", secondary: "#1b66a0", accent: "#8a5a00", background: "#eff8f3" },
  },
  coral: {
    label: "Coral",
    dark: { primary: "#ff8f7a", secondary: "#ffd08a", accent: "#8fb8ff", background: "#170d10" },
    light: { primary: "#b83a25", secondary: "#8a5200", accent: "#2f5fb8", background: "#fdf3f0" },
  },
  glacier: {
    label: "Glacier",
    dark: { primary: "#8fd0ff", secondary: "#b8f0e6", accent: "#f7b6d8", background: "#08121d" },
    light: { primary: "#1565a8", secondary: "#0b6e68", accent: "#a82e70", background: "#eff6fc" },
  },
  citrus: {
    label: "Citrus",
    dark: { primary: "#d4ec5a", secondary: "#6fe0c8", accent: "#ffad5c", background: "#0f140a" },
    light: { primary: "#4a6600", secondary: "#0b6f5e", accent: "#a34c00", background: "#f5f8ea" },
  },
  rose: {
    label: "Rose",
    dark: { primary: "#ff9ec2", secondary: "#a5b4ff", accent: "#ffd28f", background: "#180b16" },
    light: { primary: "#b02a63", secondary: "#4a55c4", accent: "#8c5400", background: "#fdf1f6" },
  },
  classic: {
    label: "First colours",
    dark: { primary: "#8b5cf6", secondary: "#22d3ee", accent: "#f472b6", background: "#070b14" },
    light: { primary: "#6d5ce8", secondary: "#0891b2", accent: "#db2777", background: "#f1f5fb" },
  },
  champagne: {
    label: "Champagne",
    dark: { primary: "#e7c98b", secondary: "#cfd3d6", accent: "#b9a2ea", background: "#0d0d0f" },
    light: { primary: "#76560f", secondary: "#4f5358", accent: "#6a4fa8", background: "#f6f4ef" },
  },
};

export const COLOR_KEYS = ["primary", "secondary", "accent", "background"];

export const CHOICES = {
  palette: [...Object.keys(PALETTES), "custom"],
  motion: Object.keys(MOTION_LEVELS),
  menu: ["side", "top"],
  portrait: ["dots", "plain", "off"],
  hero: ["lights", "orb", "flow", "stack", "ring", "deck", "shelves"],
  lights: ["pages", "home", "off"],
  strands: ["on", "off"],
  game: ["on", "off"],
  results: ["scores", "cards"],
  projects: ["deck", "stack", "round"],
  reveal: ["stand", "swing", "rise", "unfold", "grow"],
  pointer: ["glow", "ring", "none"],
  page: ["depth", "slide", "wipe", "iris", "fade"],
  light: ["pools", "beam", "none"],
  type: ["signature", "duo", "accent", "mixed", "editorial", "mono", "clean"],
  space: ["compact", "regular", "roomy"],
  form: [
    "auto", "halo", "sphere", "core", "layers", "wave", "knot", "helix", "orbit",
    "brackets", "cube", "bubble", "database", "infinity", "chart", "hourglass", "loop", "net", "water",
  ],
};

export const RANGES = {
  speed: { min: 50, max: 200, step: 10 },
  textSize: { min: 90, max: 125, step: 5 },
  glass: { min: 0, max: 100, step: 5 },
  corners: { min: 0, max: 40, step: 2 },
  tilt: { min: 0, max: 16, step: 1 },
  glow: { min: 0, max: 100, step: 5 },
  grain: { min: 0, max: 100, step: 5 },
};

export const DEFAULT_EXPERIENCE = Object.freeze({
  palette: "signature",
  colors: Object.freeze({ primary: "", secondary: "", accent: "", background: "" }),
  motion: "full",
  speed: 100,
  off: Object.freeze([]),
  menu: "side",
  portrait: "dots",
  hero: "stack",
  lights: "pages",
  strands: "on",
  game: "on",
  results: "scores",
  projects: "deck",
  reveal: "stand",
  pointer: "glow",
  page: "depth",
  light: "pools",
  form: "auto",
  type: "signature",
  textSize: 100,
  space: "regular",
  glass: 60,
  corners: 22,
  tilt: 7,
  glow: 50,
  grain: 35,
});

function clampToStep(value, { min, max, step }, fallback) {
  const number = typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number / step) * step));
}

export function normalizeExperience(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const next = { ...DEFAULT_EXPERIENCE };
  Object.entries(CHOICES).forEach(([key, ids]) => {
    if (ids.includes(source[key])) next[key] = source[key];
  });
  Object.entries(RANGES).forEach(([key, range]) => {
    next[key] = clampToStep(source[key], range, DEFAULT_EXPERIENCE[key]);
  });
  const off = Array.isArray(source.off) ? source.off : [];
  next.off = ANIMATION_IDS.filter((id) => off.includes(id));
  next.colors = Object.fromEntries(COLOR_KEYS.map((key) => [key, normalizeHexColor(source.colors?.[key])]));
  return next;
}

export function mixHex(from, to, amount) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return rgbToHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  });
}

// Moves a colour toward `target` until it reads against `against`, so no choice can hide the text.
export function untilReadable(color, against, target, minimum) {
  for (let step = 0; step <= 20; step += 1) {
    const candidate = mixHex(color, target, step / 20);
    if (contrastRatio(candidate, against) >= minimum) return candidate;
  }
  return target;
}

// The colours for a palette in one mode. "signature" returns null: the stylesheet already has it.
export function resolvePalette(experience, mode) {
  const { palette, colors } = normalizeExperience(experience);
  if (palette === "signature") return null;
  const dark = mode === "dark";
  const preset = (PALETTES[palette] || PALETTES.signature)[dark ? "dark" : "light"];
  const picked = palette === "custom"
    ? Object.fromEntries(COLOR_KEYS.map((key) => [key, colors[key] || preset[key]]))
    : preset;
  const ink = dark ? "#ffffff" : "#000000";
  const paper = dark ? "#000000" : "#ffffff";
  const background = untilReadable(picked.background, dark ? "#aabfc0" : "#526176", paper, 5.5);
  const cardBackground = dark ? mixHex(background, "#ffffff", 0.07) : "#ffffff";
  // A coloured word stands on the page and on cards, so it is measured on the lighter of the two in dark mode.
  const behind = dark ? cardBackground : background;
  const primary = untilReadable(picked.primary, behind, ink, dark ? 5.4 : 4.6);
  return {
    primary,
    secondary: untilReadable(picked.secondary, behind, ink, 4.6),
    accent: untilReadable(picked.accent, behind, ink, 4.6),
    background,
    onPrimary: contrastRatio("#ffffff", primary) >= 4.5 ? "#ffffff" : "#100d06",
    cardBackground,
    cardChip: mixHex(background, dark ? "#ffffff" : "#000000", dark ? 0.12 : 0.03),
    cardBorder: mixHex(background, dark ? "#ffffff" : "#000000", dark ? 0.2 : 0.1),
  };
}

const SURFACE_VARIABLES = {
  onPrimary: ["--theme-on-primary"],
  cardBackground: ["--theme-card-bg"],
  cardChip: ["--theme-card-chip-bg", "--theme-card-image-bg"],
  cardBorder: ["--theme-card-border"],
};

// Every surface token, with null for "leave it to the stylesheet".
export function getSurfaceVariables(palette) {
  return Object.fromEntries(
    Object.entries(SURFACE_VARIABLES).flatMap(([key, names]) => names.map((name) => [name, palette?.[key] || null])),
  );
}

export function isAnimationOn(experience, id) {
  return experience.motion !== "off" && !experience.off.includes(id);
}

const SPACE = { compact: 0.7, regular: 1, roomy: 1.35 };

export function getExperienceVariables(value) {
  const settings = normalizeExperience(value);
  return {
    "--exp-amount": String(MOTION_LEVELS[settings.motion].amount),
    "--exp-pace": String(Number((100 / settings.speed).toFixed(3))),
    "--exp-tilt": `${settings.tilt}deg`,
    "--exp-glow": String(settings.glow / 100),
    "--exp-grain": String(settings.grain / 100),
    "--exp-space": String(SPACE[settings.space]),
    "--exp-corners": `${settings.corners}px`,
    "--exp-glass-fill": `${Math.round(96 - settings.glass * 0.4)}%`,
    "--exp-glass-blur": `${Math.round(settings.glass * 0.24)}px`,
    "--exp-text-size": `${settings.textSize}%`,
  };
}

export function getExperienceAttributes(value) {
  const settings = normalizeExperience(value);
  return {
    "data-anim": ANIMATION_IDS.filter((id) => isAnimationOn(settings, id)).join(" "),
    "data-exp-hero": settings.hero,
    "data-exp-menu": settings.menu,
    "data-exp-portrait": settings.portrait,
    "data-exp-palette": settings.palette,
    "data-exp-reveal": settings.reveal,
    "data-exp-page": settings.page,
    "data-exp-type": settings.type,
    "data-exp-light": settings.light,
    "data-exp-lights": settings.lights,
    "data-exp-strands": settings.strands,
  };
}
