import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  MODE_COLORS,
  SITE_SETTINGS,
  normalizeMode,
  pickDesign,
  readGroups,
  resolveSettings,
  withChanges,
  withDesign,
  withMode,
} from "../config/design";
import { CORNER_KEYS, DEFAULT_CARD_UI_SETTINGS, normalizeCardUISettings } from "../config/cardUI";
import { normalizeResume, readOldResume, removeOldResume } from "../config/resumeLayout";
import { applyDesign } from "../utils/applyDesign";

export { SITE_SETTINGS, pickDesign };
export const THEME_STORAGE_KEY = "portfolio-theme-settings";
const SETTINGS_SCHEMA_VERSION = 5;

const HISTORY_LIMIT = 50;
// Changes of the same value closer together than this are one step: dragging a slider undoes in one go.
const SAME_CHANGE_MS = 700;
// These are not a design of the visitor's own, so they keep following design.json for everything else.
const NOT_A_DESIGN = ["mode", "dock", "resume"];

const sameValue = (left, right) => JSON.stringify(left) === JSON.stringify(right);

// Settings saved before schema 2 predate the slider default, so a stored grid becomes the slider once. A
// later choice of the grid is kept.
function migrateCardLayout(cardUI, saved) {
  if (saved?.schema >= 2) return cardUI;
  return cardUI.cardLayout === "grid" ? { ...cardUI, cardLayout: "rail" } : cardUI;
}

// Schema 3 made dark the default. The theme was saved on every visit before that, so an older saved
// "light" says nothing about what the visitor chose. It becomes dark once, and the toggle still works.
function savedThemeMode(saved) {
  return saved?.schema >= 3 ? normalizeMode(saved.mode) : "dark";
}

function readSavedSettings(saved, resume) {
  const base = { ...withMode(SITE_SETTINGS, savedThemeMode(saved)), resume, dock: saved?.dock === true, customized: false };
  // Every visit saves the settings, so a saved copy alone does not mean the visitor chose anything.
  // Without a choice they follow design.json, and an update to it reaches them.
  // Schema 4 never reached the live site: it was tried out on a preview, with a design this one replaced.
  if (saved?.schema === 4 || (saved?.schema >= 5 && !saved.customized)) return base;

  const groups = { ...readGroups(saved), resume };
  groups.cardUI = migrateCardLayout(groups.cardUI, saved);
  if (saved?.schema >= 5) return { ...base, ...groups, customized: true };

  // Before schema 5 the 3D scene was off unless switched on, so a saved "off" was the default talking.
  if (groups.three3d.style === "off") groups.three3d = SITE_SETTINGS.three3d;
  const defaults = readGroups({});
  const chosen = Object.keys(groups).filter((key) => (
    key !== "resume" && !sameValue(groups[key], defaults[key]) && !sameValue(groups[key], SITE_SETTINGS[key])
  ));
  return { ...base, ...Object.fromEntries(chosen.map((key) => [key, groups[key]])), customized: chosen.length > 0 };
}

function getInitialSettings() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));
    const older = readOldResume(window.localStorage);
    const resume = saved?.resume ? normalizeResume(saved.resume) : older;
    if (saved) return readSavedSettings(saved, resume);
    return { ...SITE_SETTINGS, resume };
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

function saveSettings(stored, background) {
  try {
    const design = pickDesign(stored);
    // Left out while it is the site's own, so a change of the site's resume layout reaches this visitor.
    if (sameValue(design.resume, SITE_SETTINGS.resume)) delete design.resume;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({
      schema: SETTINGS_SCHEMA_VERSION,
      customized: Boolean(stored.customized),
      dock: Boolean(stored.dock),
      // Only for src/boot.js, which paints this colour before anything else has loaded.
      background,
      ...design,
    }));
    window.localStorage.setItem("portfolio-theme", stored.mode);
    removeOldResume(window.localStorage);
  } catch (error) {
    console.error("Unable to save the settings.", error);
  }
}

// What the build writes on <html> of every prerendered page.
export function applySiteDesign(root) {
  const { settings, palette } = resolveSettings(SITE_SETTINGS);
  applyDesign(root, settings, palette);
}

// Whether this visitor sees the design every page is prerendered with. The resume layout only matters on
// the resume page.
export function followsSiteDesign({ resume = false } = {}) {
  const saved = getInitialSettings();
  return !saved.customized && !saved.dock && saved.mode === SITE_SETTINGS.mode
    && (!resume || sameValue(saved.resume, SITE_SETTINGS.resume));
}

async function callSettingsApi(method, body) {
  const response = await fetch("/api/settings", {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result?.error?.message || `Settings API returned HTTP ${response.status}.`);
  return result?.data;
}

// The local API stores the first settings this site had. The newer ones stay in the browser.
const NOT_IN_API = ["imageFit", "cardLayout", "shadowDepth", "cardGap", "tiltIntensity", "ownCorners"];

function settingsForApi(settings, reducedMotion) {
  const { mode, primary, secondary, accent, background, cardUI, animationIntensity } = settings;
  const { entranceIntensity, scrollReveal, pressFeedback, deviceSwitchTransition } = cardUI;
  return {
    theme: {
      mode, primary, secondary, accent, background,
      textColor: mode === "dark" ? "#f8fafc" : "#172033",
      mutedColor: mode === "dark" ? "#bac8da" : "#526176",
    },
    cardUI: Object.fromEntries(Object.entries(cardUI).filter(([key]) => !NOT_IN_API.includes(key))),
    animation: { entranceIntensity, scrollReveal, pressFeedback, deviceSwitchTransition, animationIntensity, reducedMotion },
  };
}

function withApiSettings(current, saved) {
  const mode = normalizeMode(saved.theme?.mode);
  const followed = [DEFAULT_CARD_UI_SETTINGS.radius, SITE_SETTINGS.experience.corners];
  const ownCorners = CORNER_KEYS.some((key) => Number.isFinite(saved.cardUI?.[key]) && !followed.includes(saved.cardUI[key]));
  return {
    ...current,
    ...MODE_COLORS[mode],
    ...saved.theme,
    mode,
    cardUI: normalizeCardUISettings({ ...saved.cardUI, ownCorners }),
    reducedMotion: saved.animation?.reducedMotion === true,
  };
}

const describeChange = (changes) => Object.entries(changes)
  .map(([group, value]) => (value && typeof value === "object" ? `${group}.${Object.keys(value)}` : group))
  .join();

// `kind` names what changed, so that a dragged slider is one step and two different settings are two.
function moveOn({ stored, past, at, kind: lastKind }, next, now, kind) {
  if (sameValue(pickDesign(stored), pickDesign(next))) return { stored: next, past, future: [], at, kind: lastKind };
  const sameStep = past.length > 0 && kind === lastKind && now - at < SAME_CHANGE_MS;
  return { stored: next, past: sameStep ? past : [...past, stored].slice(-HISTORY_LIMIT), future: [], at: now, kind };
}

export function useTheme() {
  const [{ stored, past, future }, setState] = useState(() => ({ stored: getInitialSettings(), past: [], future: [], at: 0, kind: "" }));
  const { settings, palette } = useMemo(() => resolveSettings(stored), [stored]);
  const design = useMemo(() => pickDesign(stored), [stored]);
  const apiSyncStarted = useRef(false);
  const userChangedSettings = useRef(false);

  // Together with the page's own changes, so the browser works out the new styles once and not twice, and
  // before any other effect, because some of them read the new colours.
  useLayoutEffect(() => applyDesign(document.documentElement, settings, palette), [settings, palette]);

  useEffect(() => {
    let hasStoredSettings;
    try {
      hasStoredSettings = window.localStorage.getItem(THEME_STORAGE_KEY) !== null;
    } catch {
      hasStoredSettings = false;
    }
    saveSettings(stored, settings.background);

    if (import.meta.env.MODE === "vercel") return;
    if (import.meta.env.MODE === "test" && !globalThis.__ENABLE_LOCAL_API_TESTS__) return;

    const patchCurrent = () => callSettingsApi("PATCH", settingsForApi(settings, stored.reducedMotion))
      .catch((error) => console.error("Unable to synchronize settings with the local API.", error));

    if (!apiSyncStarted.current) {
      apiSyncStarted.current = true;
      if (hasStoredSettings) {
        patchCurrent();
      } else {
        callSettingsApi("GET")
          .then((saved) => {
            if (!saved || userChangedSettings.current) return;
            setState((state) => ({ ...state, stored: withApiSettings(state.stored, saved) }));
          })
          .catch((error) => console.error("Unable to load settings from the local API.", error));
      }
      return;
    }
    const syncTimer = window.setTimeout(patchCurrent, 250);
    return () => window.clearTimeout(syncTimer);
  }, [settings, stored]);

  // `changes` holds the new values by group, or is a function that works them out from the settings as they
  // are by then. The second form is for a value that depends on the old one.
  const change = useCallback((changes) => {
    userChangedSettings.current = true;
    const now = Date.now();
    setState((state) => {
      const values = typeof changes === "function" ? changes(state.stored) : changes;
      const next = withChanges(state.stored, values);
      if (Object.keys(values).some((key) => !NOT_A_DESIGN.includes(key))) next.customized = true;
      return moveOn(state, next, now, describeChange(values));
    });
  }, []);
  const apply = useCallback((value) => {
    userChangedSettings.current = true;
    const now = Date.now();
    setState((state) => moveOn(state, { ...withDesign(state.stored, value), customized: true }, now, `design ${now}`));
  }, []);
  const reset = useCallback(() => {
    userChangedSettings.current = true;
    const now = Date.now();
    setState((state) => moveOn(state, { ...SITE_SETTINGS, dock: state.stored.dock, customized: false }, now, `reset ${now}`));
  }, []);
  const undo = useCallback(() => setState((state) => {
    if (!state.past.length) return state;
    const { dock } = state.stored;
    return { stored: { ...state.past.at(-1), dock }, past: state.past.slice(0, -1), future: [state.stored, ...state.future], at: 0, kind: "" };
  }), []);
  const redo = useCallback(() => setState((state) => {
    if (!state.future.length) return state;
    const { dock } = state.stored;
    return { stored: { ...state.future[0], dock }, past: [...state.past, state.stored], future: state.future.slice(1), at: 0, kind: "" };
  }), []);

  return { settings, design, change, apply, reset, undo, redo, canUndo: past.length > 0, canRedo: future.length > 0 };
}
