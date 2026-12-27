import { describe, expect, it } from "vitest";
import { contrastRatio } from "../utils/stageColor";
import { ANIMATION_CATALOG } from "./animationCatalog";
import { DESIGN_WORLDS } from "./designWorlds";
import {
  ANIMATION_IDS,
  DEFAULT_EXPERIENCE,
  PALETTES,
  getExperienceAttributes,
  isAnimationOn,
  normalizeExperience,
  resolvePalette,
} from "./experience";

describe("animations", () => {
  it("lists all thirty in Settings, once each", () => {
    const listed = ANIMATION_CATALOG.flatMap((group) => group.items.map((item) => item.id));
    expect(listed).toHaveLength(30);
    expect([...listed].sort()).toEqual([...ANIMATION_IDS].sort());
  });

  it("turns one off alone, and all of them off with the motion level", () => {
    const some = normalizeExperience({ off: ["grain"] });
    expect(isAnimationOn(some, "grain")).toBe(false);
    expect(isAnimationOn(some, "hover")).toBe(true);
    expect(getExperienceAttributes({ motion: "off" })["data-anim"]).toBe("");
  });
});

describe("the menu", () => {
  it("stands at the side unless the other place is chosen", () => {
    expect(getExperienceAttributes({})["data-exp-menu"]).toBe("side");
    expect(getExperienceAttributes({ menu: "top" })["data-exp-menu"]).toBe("top");
    expect(getExperienceAttributes({ menu: "ceiling" })["data-exp-menu"]).toBe("side");
  });
});

describe("normalizeExperience", () => {
  it("replaces anything it does not know with the default", () => {
    expect(normalizeExperience({ palette: "nope", speed: "fast", off: ["nope"], glass: 9999, colors: { primary: "red" } }))
      .toEqual({ ...DEFAULT_EXPERIENCE, glass: 100 });
    expect(normalizeExperience(null)).toEqual(DEFAULT_EXPERIENCE);
  });
});

describe("resolvePalette", () => {
  const readable = (colors, mode) => {
    const text = mode === "dark" ? "#aabfc0" : "#526176";
    expect(contrastRatio(text, colors.background)).toBeGreaterThanOrEqual(4.5);
    ["primary", "secondary", "accent"].forEach((key) => {
      expect(contrastRatio(colors[key], colors.background), key).toBeGreaterThanOrEqual(4.5);
    });
    expect(contrastRatio(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
  };

  it("keeps every palette readable in both themes", () => {
    Object.keys(PALETTES).filter((id) => id !== "signature").forEach((palette) => {
      ["dark", "light"].forEach((mode) => readable(resolvePalette({ palette }, mode), mode));
    });
  });

  it("corrects custom colours that would hide the text", () => {
    const colors = { primary: "#101010", secondary: "#808080", accent: "#0000ff", background: "#777777" };
    ["dark", "light"].forEach((mode) => readable(resolvePalette({ palette: "custom", colors }, mode), mode));
  });
});

describe("ready-made designs", () => {
  it("uses only values Settings knows", () => {
    DESIGN_WORLDS.forEach((world) => {
      const normalized = normalizeExperience(world.experience);
      Object.entries(world.experience).forEach(([key, value]) => {
        if (key === "off") expect([...normalized.off].sort(), world.id).toEqual([...value].sort());
        else expect(normalized[key], `${world.id} ${key}`).toEqual(value);
      });
    });
  });
});
