import { DEFAULT_THEME_SETTINGS, pickDesign } from "../config/design";

// Designs a visitor keeps in this browser, newest first.
const STORAGE_KEY = "portfolio-saved-designs";
export const SAVED_LIMIT = 20;
// A copied design holds only what differs from these.
export const BUILT_IN = pickDesign(DEFAULT_THEME_SETTINGS);

export function readSavedDesigns() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((item) => item?.name && item?.design) : [];
  } catch {
    return [];
  }
}

// False when the browser refuses, so the page can say so.
export function writeSavedDesigns(designs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(designs.slice(0, SAVED_LIMIT)));
    return true;
  } catch {
    return false;
  }
}
