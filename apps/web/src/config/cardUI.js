// The "Cards" group: shape, colours, type and movement of the project cards.
import { CARD_LAYOUTS } from "../utils/cardStyle";

export const DEFAULT_CARD_UI_SETTINGS = {
  imageFit: "contain",
  cardLayout: "rail",
  // Off: every corner follows "Round corners" of the site, and the five numbers below wait.
  ownCorners: false,
  radius: 20,
  topLeftRadius: 20,
  topRightRadius: 20,
  bottomRightRadius: 20,
  bottomLeftRadius: 20,
  borderTopWidth: 1,
  borderRightWidth: 1,
  borderBottomWidth: 1,
  borderLeftWidth: 1,
  borderTopColor: "theme",
  borderRightColor: "theme",
  borderBottomColor: "theme",
  borderLeftColor: "theme",
  backgroundColor: "theme",
  borderColor: "theme",
  maxWidth: 520,
  minHeight: 0,
  mobileImageHeight: 150,
  tabletImageHeight: 175,
  desktopImageHeight: 190,
  fontFamily: "theme",
  fontSize: 16,
  fontWeight: 600,
  textColor: "theme",
  hoverScale: 1.02,
  hoverHighlight: "subtle",
  shadowDepth: "raised",
  cardGap: "cozy",
  transitionDuration: 250,
  transitionEasing: "smooth",
  entranceIntensity: "none",
  scrollReveal: false,
  pressFeedback: true,
  deviceSwitchTransition: true,
};

export const CORNER_KEYS = ["radius", "topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius"];

export const cornersOf = (radius) => Object.fromEntries(CORNER_KEYS.map((key) => [key, radius]));

const CARD_COLOR_RE = /^#[\da-f]{6}$/i;
const CARD_FONT_FAMILIES = ["theme", "system", "arial", "georgia", "monospace"];
const CARD_HIGHLIGHTS = ["none", "subtle", "medium"];
const CARD_EASINGS = ["smooth", "standard"];
const CARD_ENTRANCE_INTENSITIES = ["none", "subtle", "medium"];
const CARD_IMAGE_FITS = ["contain", "cover"];
const CARD_SHADOW_DEPTHS = ["none", "soft", "raised", "floating"];
const CARD_GAPS = ["compact", "cozy", "spacious"];
export const CARD_NUMBER_RANGES = {
  radius: [0, 40],
  topLeftRadius: [0, 40],
  topRightRadius: [0, 40],
  bottomRightRadius: [0, 40],
  bottomLeftRadius: [0, 40],
  borderTopWidth: [0, 8],
  borderRightWidth: [0, 8],
  borderBottomWidth: [0, 8],
  borderLeftWidth: [0, 8],
  maxWidth: [240, 520],
  minHeight: [0, 600],
  fontSize: [12, 24],
  fontWeight: [300, 800],
  hoverScale: [1, 1.04],
  transitionDuration: [0, 600],
};
export const CARD_IMAGE_HEIGHT_RANGES = {
  mobileImageHeight: [120, 240],
  tabletImageHeight: [140, 280],
  desktopImageHeight: [160, 320],
};

export function normalizeCardUISettings(value = {}) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const normalized = { ...DEFAULT_CARD_UI_SETTINGS };

  Object.entries(CARD_NUMBER_RANGES).forEach(([key, [min, max]]) => {
    const number = Number(source[key]);
    if (Number.isFinite(number)) normalized[key] = Math.min(max, Math.max(min, number));
  });
  Object.entries(CARD_IMAGE_HEIGHT_RANGES).forEach(([key, [min, max]]) => {
    const number = source[key];
    if (typeof number === "number" && Number.isFinite(number) && number >= min && number <= max) {
      normalized[key] = number;
    }
  });

  ["borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor"].forEach((key) => {
    if (source[key] === "theme" || (typeof source[key] === "string" && CARD_COLOR_RE.test(source[key]))) {
      normalized[key] = source[key] === "theme" ? "theme" : source[key].toLowerCase();
    }
  });
  ["backgroundColor", "borderColor", "textColor"].forEach((key) => {
    if (source[key] === "theme" || (typeof source[key] === "string" && CARD_COLOR_RE.test(source[key]))) {
      normalized[key] = source[key] === "theme" ? "theme" : source[key].toLowerCase();
    }
  });

  if (CARD_FONT_FAMILIES.includes(source.fontFamily)) normalized.fontFamily = source.fontFamily;
  if (CARD_HIGHLIGHTS.includes(source.hoverHighlight)) normalized.hoverHighlight = source.hoverHighlight;
  if (CARD_EASINGS.includes(source.transitionEasing)) normalized.transitionEasing = source.transitionEasing;
  if (CARD_ENTRANCE_INTENSITIES.includes(source.entranceIntensity)) normalized.entranceIntensity = source.entranceIntensity;
  if (CARD_IMAGE_FITS.includes(source.imageFit)) normalized.imageFit = source.imageFit;
  if (CARD_LAYOUTS.includes(source.cardLayout)) normalized.cardLayout = source.cardLayout;
  if (CARD_SHADOW_DEPTHS.includes(source.shadowDepth)) normalized.shadowDepth = source.shadowDepth;
  if (CARD_GAPS.includes(source.cardGap)) normalized.cardGap = source.cardGap;
  ["scrollReveal", "pressFeedback", "deviceSwitchTransition"].forEach((key) => {
    if (typeof source[key] === "boolean") normalized[key] = source[key];
  });
  // Settings from before this switch existed: corners someone changed stay the way they set them.
  normalized.ownCorners = typeof source.ownCorners === "boolean"
    ? source.ownCorners
    : CORNER_KEYS.some((key) => normalized[key] !== DEFAULT_CARD_UI_SETTINGS[key]);

  return normalized;
}
