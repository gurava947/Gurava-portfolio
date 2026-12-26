// How the resume page is laid out.
export const RESUME_CHOICES = {
  layout: ["cards", "tree", "horizontal"],
  surface: ["theme", "soft", "glass", "contrast"],
  projects: ["cards", "tree", "list"],
  density: ["comfortable", "compact"],
};

export const DEFAULT_RESUME = Object.freeze({ layout: "cards", surface: "soft", projects: "cards", density: "comfortable" });

export function normalizeResume(value) {
  const next = { ...DEFAULT_RESUME };
  Object.entries(RESUME_CHOICES).forEach(([key, ids]) => {
    if (ids.includes(value?.[key])) next[key] = value[key];
  });
  return next;
}

// Until December 2026 the resume kept each of these under a key of its own.
const OLD_KEYS = {
  layout: "practicefolio.resume-layout-mode.v1",
  surface: "practicefolio.resume-surface.v1",
  projects: "practicefolio.resume-project-layout.v1",
  density: "practicefolio.resume-project-density.v1",
};

export function readOldResume(storage) {
  return normalizeResume(Object.fromEntries(Object.entries(OLD_KEYS).map(([key, name]) => [key, storage.getItem(name)])));
}

export function removeOldResume(storage) {
  Object.values(OLD_KEYS).forEach((name) => storage.removeItem(name));
}
