import { describe, expect, it } from "vitest";
import { DEFAULT_LOADER_SETTINGS, normalizeLoaderSettings } from "./loaderSettings";

describe("normalizeLoaderSettings", () => {
  it("keeps valid values and falls back for invalid preferences", () => {
    expect(normalizeLoaderSettings()).toEqual(DEFAULT_LOADER_SETTINGS);
    expect(normalizeLoaderSettings({ enabled: "no", style: "spiral", speed: "warp", labels: "yes" }))
      .toEqual(DEFAULT_LOADER_SETTINGS);
    expect(normalizeLoaderSettings({ enabled: false, style: "bar", speed: "calm", labels: false }))
      .toEqual({ enabled: false, style: "bar", speed: "calm", labels: false });
  });
});
