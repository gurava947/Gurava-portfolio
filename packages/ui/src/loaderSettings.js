export const LOADER_STYLES = ["ring", "dots", "bar", "shapes"];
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
