import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyCardStyleVariables, CARD_LAYOUTS } from "../utils/cardStyle";
import { DEFAULT_CARD_EFFECTS, normalizeCardEffects } from "../config/cardEffects";
import { DEFAULT_SHELF_MOTION, normalizeShelfMotion } from "../config/cardMotion";
import { DEFAULT_SHELF_3D, normalizeShelf3d } from "../config/shelf3d";
import {
  DEFAULT_THREE_3D,
  THREE_3D_ATTRIBUTE_NAMES,
  THREE_3D_VARIABLE_NAMES,
  getThree3dAttributes,
  getThree3dVariables,
  normalizeThree3d,
} from "../config/three3d";
import { DEFAULT_LAYOUT_SETTINGS, LAYOUT_AREAS, normalizeLayoutSettings } from "../config/layoutPatterns";
import {
  DEFAULT_FEATURE_RAIL,
  FEATURE_RAIL_ROOT_VARIABLES,
  getFeatureRailRootAttributes,
  getFeatureRailRootVariables,
  normalizeFeatureRail,
} from "../config/featureRail";
import { DEFAULT_SITE_LOOK, getSiteLookVariables, normalizeSiteLook } from "../config/siteLook";
import { DEFAULT_PLAYGROUND_THEME, normalizePlaygroundTheme } from "../config/themeSync";
import {
  DEFAULT_EXPERIENCE,
  getExperienceAttributes,
  getExperienceVariables,
  getSurfaceVariables,
  normalizeExperience,
  resolvePalette,
} from "../config/experience";
import siteDesign from "../data/design.json";

export const THEME_STORAGE_KEY = "portfolio-theme-settings";
export const THEME_MODES = ["dark", "light"];
const SETTINGS_SCHEMA_VERSION = 5;

export const LOADER_STYLES = ["ring", "dots", "bar"];
export const LOADER_SPEEDS = ["calm", "normal", "fast"];

export const DEFAULT_LOADER_SETTINGS = {
  enabled: true,
  style: "ring",
  speed: "normal",
  labels: true,
};

export function normalizeLoaderSettings(value = {}) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    enabled: typeof source.enabled === "boolean" ? source.enabled : DEFAULT_LOADER_SETTINGS.enabled,
    style: LOADER_STYLES.includes(source.style) ? source.style : DEFAULT_LOADER_SETTINGS.style,
    speed: LOADER_SPEEDS.includes(source.speed) ? source.speed : DEFAULT_LOADER_SETTINGS.speed,
    labels: typeof source.labels === "boolean" ? source.labels : DEFAULT_LOADER_SETTINGS.labels,
  };
}

export const DEFAULT_CARD_UI_SETTINGS = {
  imageFit: "contain",
  cardLayout: "rail",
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
  tiltIntensity: 7,
  transitionDuration: 250,
  transitionEasing: "smooth",
  entranceIntensity: "none",
  scrollReveal: false,
  pressFeedback: true,
  deviceSwitchTransition: true,
};

const CARD_COLOR_RE = /^#[\da-f]{6}$/i;
const CARD_FONT_FAMILIES = ["theme", "system", "arial", "georgia", "monospace"];
const CARD_HIGHLIGHTS = ["none", "subtle", "medium"];
const CARD_EASINGS = ["smooth", "standard"];
const CARD_ENTRANCE_INTENSITIES = ["none", "subtle", "medium"];
const CARD_IMAGE_FITS = ["contain", "cover"];
const CARD_SHADOW_DEPTHS = ["none", "soft", "raised", "floating"];
const CARD_GAPS = ["compact", "cozy", "spacious"];
const CARD_NUMBER_RANGES = {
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
  tiltIntensity: [0, 14],
  transitionDuration: [0, 600],
};
const CARD_IMAGE_HEIGHT_RANGES = {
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

  return normalized;
}

const themePresets = {
  dark: { primary: "#f2b441", secondary: "#7fd6cf", accent: "#f0906f", background: "#0a1519" },
  light: { primary: "#6d5ce8", secondary: "#0891b2", accent: "#db2777", background: "#f1f5fb" },
};

export const DEFAULT_THEME_SETTINGS = {
  mode: "dark",
  ...themePresets.dark,
  cardOpacity: 14,
  blur: 24,
  borderOpacity: 20,
  shadowIntensity: 25,
  radius: 24,
  animationIntensity: "smooth",
  animatedBlobs: true,
  reducedMotion: false,
  cardUI: DEFAULT_CARD_UI_SETTINGS,
  loader: DEFAULT_LOADER_SETTINGS,
  layout: DEFAULT_LAYOUT_SETTINGS,
  effects: DEFAULT_CARD_EFFECTS,
  motion: DEFAULT_SHELF_MOTION,
  shelf3d: DEFAULT_SHELF_3D,
  three3d: DEFAULT_THREE_3D,
  featureRail: DEFAULT_FEATURE_RAIL,
  look: DEFAULT_SITE_LOOK,
  playgroundTheme: DEFAULT_PLAYGROUND_THEME,
  experience: DEFAULT_EXPERIENCE,
  // The floating design panel on the pages. A tool for whoever is designing, never part of a design.
  dock: false,
};

// Every group a design is made of, and the function that makes any input safe to use.
const GROUP_NORMALIZERS = {
  cardUI: normalizeCardUISettings,
  loader: normalizeLoaderSettings,
  layout: normalizeLayoutSettings,
  effects: normalizeCardEffects,
  motion: normalizeShelfMotion,
  shelf3d: normalizeShelf3d,
  three3d: normalizeThree3d,
  featureRail: normalizeFeatureRail,
  look: normalizeSiteLook,
  playgroundTheme: normalizePlaygroundTheme,
  experience: normalizeExperience,
};

export const DESIGN_GROUPS = ["mode", ...Object.keys(GROUP_NORMALIZERS)];

export function pickDesign(settings) {
  return Object.fromEntries(DESIGN_GROUPS.map((key) => [key, settings[key]]));
}

// A copied design leaves out every group that is at its default. Naming them all again makes applying
// it reset those groups too, so the result looks the same wherever it is pasted.
export function completeDesign(design) {
  const everyGroup = Object.fromEntries(Object.keys(GROUP_NORMALIZERS).map((key) => [key, {}]));
  return { mode: DEFAULT_THEME_SETTINGS.mode, ...everyGroup, ...design };
}

// Lays a design over the settings. A group in the design replaces that whole group, with anything it
// leaves out going back to the built-in default, so the same design always gives the same result.
function withDesign(settings, design) {
  const mode = design.mode ? normalizeMode(design.mode) : settings.mode;
  const next = { ...settings, ...themePresets[mode], mode };
  Object.entries(GROUP_NORMALIZERS).forEach(([key, normalize]) => {
    if (design[key]) next[key] = normalize({ ...DEFAULT_THEME_SETTINGS[key], ...design[key] });
  });
  next.cardUI = ensureCardTextContrast(normalizeCardUISettings(next.cardUI), mode);
  return next;
}

function normalizeMode(value) {
  return value === "dark" ? "dark" : "light";
}

function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const channels = hex.match(/[\da-f]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return (linear[0] * 0.2126) + (linear[1] * 0.7152) + (linear[2] * 0.0722);
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function ensureCardTextContrast(cardUI, mode) {
  const themeBackground = mode === "dark" ? "#202822" : "#ffffff";
  const themeText = mode === "dark" ? "#eef2e8" : "#18231d";
  const background = cardUI.backgroundColor === "theme" ? themeBackground : cardUI.backgroundColor;
  const text = cardUI.textColor === "theme" ? themeText : cardUI.textColor;
  if (contrastRatio(text, background) >= 4.5) return cardUI;
  return { ...cardUI, backgroundColor: "theme", textColor: "theme" };
}

// What a first-time visitor sees: the built-in defaults with src/data/design.json on top.
export const SITE_SETTINGS = withDesign(DEFAULT_THEME_SETTINGS, siteDesign);

// Settings saved before schema 2 predate the slider default, so a stored grid
// becomes the rail once. The schema stamp written on the next save keeps a
// later, deliberate Studio grid choice intact.
function migrateCardLayout(cardUI, parsed) {
  if (parsed?.schema >= 2) return cardUI;
  return cardUI.cardLayout === "grid" ? { ...cardUI, cardLayout: "rail" } : cardUI;
}

// Schema 3 made dark the default. The theme was saved on every visit before that, so an older saved
// "light" says nothing about what the visitor chose. It becomes dark once, and the toggle still works.
function savedThemeMode(parsed) {
  return parsed?.schema >= 3 ? normalizeMode(parsed.mode) : "dark";
}

const sameValue = (left, right) => JSON.stringify(left) === JSON.stringify(right);

function readSavedSettings(parsed) {
  const mode = savedThemeMode(parsed);
  const base = { ...withDesign(SITE_SETTINGS, { mode }), dock: parsed?.dock === true, customized: false };
  // Every visit saves the settings, so a saved copy alone does not mean the visitor chose anything.
  // Without a choice they follow design.json, and an update to it reaches them.
  // Schema 4 never reached the live site: it was tried out on a preview, with a design this one replaced.
  if (parsed?.schema === 4 || (parsed?.schema >= 5 && !parsed.customized)) return base;

  const saved = Object.fromEntries(
    Object.entries(GROUP_NORMALIZERS).map(([key, normalize]) => [key, normalize(parsed?.[key])]),
  );
  saved.cardUI = ensureCardTextContrast(migrateCardLayout(saved.cardUI, parsed), mode);
  if (parsed?.schema >= 5) return { ...base, ...saved, customized: true };

  // Before schema 5 the 3D scene was off unless switched on, so a saved "off" was the default talking.
  if (saved.three3d.style === "off") saved.three3d = SITE_SETTINGS.three3d;
  const chosen = Object.keys(GROUP_NORMALIZERS).filter((key) => (
    !sameValue(saved[key], DEFAULT_THEME_SETTINGS[key]) && !sameValue(saved[key], SITE_SETTINGS[key])
  ));
  return { ...base, ...Object.fromEntries(chosen.map((key) => [key, saved[key]])), customized: chosen.length > 0 };
}

function getInitialSettings() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) return readSavedSettings(JSON.parse(saved));
  } catch (error) {
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch (storageError) {
      console.warn("Unable to clear saved theme settings.", storageError);
    }
    console.warn("Unable to load saved theme settings; using defaults.", error);
  }
  return SITE_SETTINGS;
}

// The palette and the motion level decide values other code already reads from `settings`, so those are
// worked out here and never saved.
function resolveSettings(stored) {
  const palette = resolvePalette(stored.experience, stored.mode);
  return {
    palette,
    settings: {
      ...stored,
      ...(palette ? { primary: palette.primary, secondary: palette.secondary, accent: palette.accent, background: palette.background } : {}),
      reducedMotion: stored.reducedMotion || stored.experience.motion === "off",
    },
  };
}

// Puts a design on <html>. Returns each group in the form it is saved in.
function applySettings(root, settings, palette) {
  const mode = normalizeMode(settings.mode);
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  root.dataset.animation = settings.reducedMotion ? "none" : settings.animationIntensity;
  root.dataset.reducedMotion = String(settings.reducedMotion);
  root.dataset.animatedBlobs = String(settings.animatedBlobs);
  const loader = normalizeLoaderSettings(settings.loader);
  root.dataset.loaderEnabled = String(loader.enabled);
  root.dataset.loaderStyle = loader.style;
  root.dataset.loaderSpeed = loader.speed;
  root.dataset.loaderLabels = String(loader.labels);
  root.style.setProperty("--theme-primary", settings.primary);
  root.style.setProperty("--theme-secondary", settings.secondary);
  root.style.setProperty("--theme-accent", settings.accent);
  root.style.setProperty("--theme-background", settings.background);
  root.style.setProperty("--theme-card-opacity", `${settings.cardOpacity}%`);
  root.style.setProperty("--theme-blur", `${settings.blur}px`);
  root.style.setProperty("--theme-border-opacity", `${settings.borderOpacity}%`);
  root.style.setProperty("--theme-shadow-opacity", `${settings.shadowIntensity}%`);
  root.style.setProperty("--theme-radius", `${settings.radius}px`);
  root.style.setProperty("--theme-transition", "240ms ease");
  const cardUI = ensureCardTextContrast(normalizeCardUISettings(settings.cardUI), mode);
  applyCardStyleVariables(root, cardUI);
  const layout = normalizeLayoutSettings(settings.layout);
  LAYOUT_AREAS.forEach(({ id, attribute }) => {
    if (layout[id] === "default") delete root.dataset[attribute];
    else root.dataset[attribute] = layout[id];
  });
  const effects = normalizeCardEffects(settings.effects);
  root.dataset.cardFxEnabled = String(effects.enabled);
  root.dataset.cardFxIntensity = effects.intensity;
  const motion = normalizeShelfMotion(settings.motion);
  root.dataset.shelfMotion = motion.preset;
  const shelf3d = normalizeShelf3d(settings.shelf3d);
  const three3d = normalizeThree3d(settings.three3d);
  const featureRail = normalizeFeatureRail(settings.featureRail);
  // The rail numbers are no longer only the home strip's business: the catalog's scrolling results
  // and the 3D collection shelf read the same choices, so they go out on the root as `--fr-*`
  // properties. A rail that is handed its settings as a prop still writes its own copy inline, and
  // an inline value always wins, so the studio preview stays exact. Anything the visitor put back
  // to its shipped value is removed rather than written as zero, which hands the strip its own
  // default layout back instead of pinning it to a number nobody chose.
  FEATURE_RAIL_ROOT_VARIABLES.forEach((name) => root.style.removeProperty(name));
  Object.entries(getFeatureRailRootVariables(featureRail)).forEach(([name, value]) => root.style.setProperty(name, value));
  Object.entries(getFeatureRailRootAttributes(featureRail)).forEach(([name, value]) => root.setAttribute(name, value));
  // Off leaves no attribute and no property on <html> at all, which is how the default stays the
  // shipped design rather than a look the stylesheet has to undo.
  THREE_3D_ATTRIBUTE_NAMES.forEach((name) => {
    if (three3d.style === "off") root.removeAttribute(name);
  });
  Object.entries(getThree3dAttributes(three3d)).forEach(([name, value]) => root.setAttribute(name, value));
  THREE_3D_VARIABLE_NAMES.forEach((name) => root.style.removeProperty(name));
  Object.entries(getThree3dVariables(three3d)).forEach(([name, value]) => root.style.setProperty(name, value));
  const look = normalizeSiteLook(settings.look);
  root.dataset.look = look.preset;
  root.dataset.heroText = look.heroText;
  root.dataset.bgPattern = look.background;
  root.dataset.lookGradient = look.gradient;
  root.dataset.lookHeading = look.heading;
  root.dataset.lookTextFx = String(look.textFx);
  root.dataset.logo3d = String(look.logo3d);
  root.dataset.featuredStrip = look.featured;
  Object.entries(getSiteLookVariables(look)).forEach(([name, value]) => root.style.setProperty(name, value));
  const playgroundTheme = normalizePlaygroundTheme(settings.playgroundTheme);
  const experience = normalizeExperience(settings.experience);
  const running = settings.reducedMotion ? { ...experience, motion: "off" } : experience;
  Object.entries(getExperienceAttributes(running)).forEach(([name, value]) => root.setAttribute(name, value));
  Object.entries(getExperienceVariables(experience)).forEach(([name, value]) => root.style.setProperty(name, value));
  Object.entries(getSurfaceVariables(palette)).forEach(([name, value]) => {
    if (value) root.style.setProperty(name, value);
    else root.style.removeProperty(name);
  });
  return { mode, cardUI, loader, layout, effects, motion, shelf3d, three3d, featureRail, look, playgroundTheme, experience };
}

// What the build writes on <html> of every prerendered page.
export function applySiteDesign(root) {
  const { settings, palette } = resolveSettings(SITE_SETTINGS);
  applySettings(root, settings, palette);
}

// Whether this visitor sees the design every page is prerendered with.
export function followsSiteDesign() {
  const saved = getInitialSettings();
  return !saved.customized && !saved.dock && saved.mode === SITE_SETTINGS.mode;
}

export function useTheme() {
  const [stored, setSettings] = useState(getInitialSettings);
  const { settings, palette } = useMemo(() => resolveSettings(stored), [stored]);
  const apiSyncStarted = useRef(false);
  const userChangedSettings = useRef(false);

  useEffect(() => {
    let hasStoredSettings = false;
    try {
      hasStoredSettings = window.localStorage.getItem(THEME_STORAGE_KEY) !== null;
    } catch {
      hasStoredSettings = false;
    }
    const saved = applySettings(document.documentElement, settings, palette);
    const { mode, cardUI } = saved;

    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({
          schema: SETTINGS_SCHEMA_VERSION,
          customized: Boolean(settings.customized),
          dock: Boolean(settings.dock),
          // Only for src/boot.js, which paints this colour before anything else has loaded.
          background: settings.background,
          ...saved,
        }),
      );
      window.localStorage.setItem("portfolio-theme", mode);
    } catch (error) {
      console.error("Unable to persist theme mode.", error);
    }

    if (import.meta.env.MODE === "vercel") return;
    if (import.meta.env.MODE === "test" && !globalThis.__ENABLE_LOCAL_API_TESTS__) return;

    const syncSettings = async (method, body) => {
      const response = await fetch("/api/settings", {
        method,
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error?.message || `Settings API returned HTTP ${response.status}.`);
      return result?.data;
    };

    const apiCardUI = { ...cardUI };
    delete apiCardUI.imageFit;
    delete apiCardUI.cardLayout;
    delete apiCardUI.shadowDepth;
    delete apiCardUI.cardGap;
    delete apiCardUI.tiltIntensity;

    const currentSettingsPatch = {
      theme: {
        mode,
        primary: settings.primary,
        secondary: settings.secondary,
        accent: settings.accent,
        background: settings.background,
        textColor: mode === "dark" ? "#f8fafc" : "#172033",
        mutedColor: mode === "dark" ? "#bac8da" : "#526176",
      },
      cardUI: apiCardUI,
      animation: {
        entranceIntensity: cardUI.entranceIntensity,
        scrollReveal: cardUI.scrollReveal,
        pressFeedback: cardUI.pressFeedback,
        deviceSwitchTransition: cardUI.deviceSwitchTransition,
        animationIntensity: settings.animationIntensity,
        reducedMotion: stored.reducedMotion,
      },
    };

    const patchCurrent = () => syncSettings("PATCH", currentSettingsPatch)
      .catch((error) => console.error("Unable to synchronize settings with the local API.", error));

    if (!apiSyncStarted.current) {
      apiSyncStarted.current = true;
      if (hasStoredSettings) {
        patchCurrent();
      } else {
        syncSettings("GET")
          .then((saved) => {
            if (!saved || userChangedSettings.current) return;
            const savedMode = normalizeMode(saved.theme?.mode);
            setSettings((current) => ({
              ...current,
              ...themePresets[savedMode],
              ...saved.theme,
              mode: savedMode,
              cardUI: ensureCardTextContrast(normalizeCardUISettings(saved.cardUI), savedMode),
              effects: current.effects,
              ...(saved.animation || {}),
            }));
          })
          .catch((error) => console.error("Unable to load settings from the local API.", error));
      }
      return;
    }
    const syncTimer = window.setTimeout(patchCurrent, 250);
    return () => window.clearTimeout(syncTimer);
  }, [settings, palette]);

  const updateSettings = useCallback((changes) => {
    userChangedSettings.current = true;
    setSettings((current) => {
      if (!Object.prototype.hasOwnProperty.call(changes, "mode")) return { ...current, ...changes };
      const mode = normalizeMode(changes.mode);
      return {
        ...current,
        ...themePresets[mode],
        mode,
        cardUI: ensureCardTextContrast(normalizeCardUISettings(current.cardUI), mode),
      };
    });
  }, []);
  const updateGroup = useCallback((key, changes) => {
    userChangedSettings.current = true;
    setSettings((current) => {
      const value = GROUP_NORMALIZERS[key]({ ...current[key], ...changes });
      return {
        ...current,
        customized: true,
        [key]: key === "cardUI" ? ensureCardTextContrast(value, current.mode) : value,
      };
    });
  }, []);
  const updateCardUISettings = useCallback((changes) => updateGroup("cardUI", changes), [updateGroup]);
  const resetCardUISettings = useCallback(() => updateGroup("cardUI", DEFAULT_CARD_UI_SETTINGS), [updateGroup]);
  const updateLoaderSettings = useCallback((changes) => updateGroup("loader", changes), [updateGroup]);
  const resetLoaderSettings = useCallback(() => updateGroup("loader", DEFAULT_LOADER_SETTINGS), [updateGroup]);
  const updateLayoutSettings = useCallback((changes) => updateGroup("layout", changes), [updateGroup]);
  const updateCardEffectsSettings = useCallback((changes) => updateGroup("effects", changes), [updateGroup]);
  const updateShelfMotionSettings = useCallback((changes) => updateGroup("motion", changes), [updateGroup]);
  const updateSiteLookSettings = useCallback((changes) => updateGroup("look", changes), [updateGroup]);
  const updateShelf3dSettings = useCallback((changes) => updateGroup("shelf3d", changes), [updateGroup]);
  const updateFeatureRailSettings = useCallback((changes) => updateGroup("featureRail", changes), [updateGroup]);
  const updateThree3dSettings = useCallback((changes) => updateGroup("three3d", changes), [updateGroup]);
  const updateExperienceSettings = useCallback((changes) => updateGroup("experience", changes), [updateGroup]);
  const updatePlaygroundThemeSettings = useCallback((changes) => {
    userChangedSettings.current = true;
    setSettings((current) => ({
      ...current,
      customized: true,
      playgroundTheme: normalizePlaygroundTheme(changes?.playgroundTheme ?? changes),
    }));
  }, []);
  const applyDesign = useCallback((design) => {
    userChangedSettings.current = true;
    setSettings((current) => ({ ...withDesign(current, design), customized: true }));
  }, []);
  const resetDesign = useCallback(() => {
    userChangedSettings.current = true;
    setSettings((current) => ({ ...SITE_SETTINGS, dock: current.dock, customized: false }));
  }, []);

  return {
    settings,
    updateSettings,
    updateCardUISettings,
    resetCardUISettings,
    updateLoaderSettings,
    resetLoaderSettings,
    updateLayoutSettings,
    updateCardEffectsSettings,
    updateShelfMotionSettings,
    updateShelf3dSettings,
    updateFeatureRailSettings,
    updateThree3dSettings,
    updateSiteLookSettings,
    updatePlaygroundThemeSettings,
    updateExperienceSettings,
    applyDesign,
    resetDesign,
  };
}
