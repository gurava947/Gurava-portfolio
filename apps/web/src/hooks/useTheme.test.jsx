import { act, render, renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getEffectVariables } from "../config/cardEffects";
import { SITE_SETTINGS, THEME_STORAGE_KEY, followsSiteDesign, pickDesign, useTheme } from "./useTheme";

const root = document.documentElement;
const saved = () => JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));
const css = (name) => root.style.getPropertyValue(name);

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete globalThis.__ENABLE_LOCAL_API_TESTS__;
  window.localStorage.clear();
});

describe("useTheme default mode", () => {
  it("starts dark, moves an older saved theme to dark once, and then keeps the visitor's choice", () => {
    expect(renderHook(() => useTheme()).result.current.settings.mode).toBe("dark");

    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ schema: 2, mode: "light" }));
    const { result } = renderHook(() => useTheme());
    expect(result.current.settings.mode).toBe("dark");

    act(() => result.current.change({ mode: "light" }));
    expect(renderHook(() => useTheme()).result.current.settings.mode).toBe("light");
  });
});

describe("useTheme on the page", () => {
  it("has put the new theme on the page before anything that draws in its colours looks", () => {
    const seen = [];
    let change;
    function Drawing({ mode }) {
      useEffect(() => { seen.push([mode, root.dataset.theme]); }, [mode]);
      return null;
    }
    function Page() {
      const theme = useTheme();
      useEffect(() => { change = theme.change; });
      return <Drawing mode={theme.settings.mode} />;
    }
    render(<Page />);
    act(() => change({ mode: "light" }));
    expect(seen).toEqual([["dark", "dark"], ["light", "light"]]);
  });

  it("lets the colours of a new theme arrive at once, and only the switch itself slides", () => {
    document.body.innerHTML = '<p></p><button class="theme-toggle"></button>';
    const move = (selector, more) => ({ effect: { target: document.querySelector(selector) }, finish: vi.fn(), ...more });
    const colour = move("p", { transitionProperty: "color" });
    const slide = move("button", { transitionProperty: "transform" });
    const keyframes = move("p");
    document.getAnimations = () => [colour, slide, keyframes];
    root.dataset.theme = "dark";
    const { result, unmount } = renderHook(() => useTheme());
    act(() => result.current.change({ cardUI: { hoverScale: 1.04 } }));
    expect(colour.finish).not.toHaveBeenCalled();
    act(() => result.current.change({ mode: "light" }));
    expect(colour.finish).toHaveBeenCalledOnce();
    expect(slide.finish).not.toHaveBeenCalled();
    expect(keyframes.finish).not.toHaveBeenCalled();
    unmount();
    delete document.getAnimations;
    document.body.innerHTML = "";
  });
});

describe("useTheme settings synchronization", () => {
  it("debounces rapid preference changes into one API update", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);
    globalThis.__ENABLE_LOCAL_API_TESTS__ = true;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ mode: "light" }));

    const { result } = renderHook(() => useTheme());
    await act(async () => { await Promise.resolve(); });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.change({ mode: "dark" });
      result.current.change({ mode: "light" });
      result.current.change({ cardUI: { hoverScale: 1.04 } });
    });

    await act(async () => { vi.advanceTimersByTime(249); });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(1);
      await Promise.resolve();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe("/api/settings");
    expect(fetchMock.mock.calls[1][1].method).toBe("PATCH");
  });

  it("persists loader preferences locally without sending them to the settings API", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);
    globalThis.__ENABLE_LOCAL_API_TESTS__ = true;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ mode: "light" }));

    const { result } = renderHook(() => useTheme());
    await act(async () => { await Promise.resolve(); });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.change({ loader: { enabled: true, style: "dots", speed: "fast", labels: false } });
    });

    expect(document.documentElement.dataset.loaderStyle).toBe("dots");
    expect(document.documentElement.dataset.loaderSpeed).toBe("fast");
    expect(document.documentElement.dataset.loaderLabels).toBe("false");

    await act(async () => {
      vi.advanceTimersByTime(250);
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const sentBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(sentBody).not.toHaveProperty("loader");
    expect(sentBody.cardUI).not.toHaveProperty("imageFit");
    const saved = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));
    expect(saved.loader).toEqual({ enabled: true, style: "dots", speed: "fast", labels: false });
  });

  it("persists card effects locally and keeps them out of the settings API", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);
    globalThis.__ENABLE_LOCAL_API_TESTS__ = true;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ mode: "light" }));

    const { result } = renderHook(() => useTheme());
    await act(async () => { await Promise.resolve(); });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.change({ effects: { intensity: "strong", projects: "tilt", certificates: "foil" } });
    });

    expect(document.documentElement.dataset.cardFxEnabled).toBe("true");
    expect(document.documentElement.dataset.cardFxIntensity).toBe("strong");

    await act(async () => {
      vi.advanceTimersByTime(250);
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const sentBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(sentBody).not.toHaveProperty("effects");
    const saved = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));
    expect(saved.effects).toEqual({
      enabled: true,
      intensity: "strong",
      projects: "tilt",
      certificates: "foil",
    });
  });

  it("hydrates saved shelf motion and keeps it out of the settings API", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);
    globalThis.__ENABLE_LOCAL_API_TESTS__ = true;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({
      mode: "light",
      motion: { preset: "depth", intensity: "strong", duration: 480, delay: 90 },
    }));

    const { result } = renderHook(() => useTheme());

    expect(result.current.settings.motion).toEqual({
      preset: "depth",
      intensity: "strong",
      duration: 480,
      delay: 90,
    });
    expect(document.documentElement.dataset.shelfMotion).toBe("depth");

    await act(async () => { await Promise.resolve(); });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sentBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sentBody).not.toHaveProperty("motion");
  });

  it("persists shelf motion locally and keeps it out of the settings API", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {} }),
    });
    vi.stubGlobal("fetch", fetchMock);
    globalThis.__ENABLE_LOCAL_API_TESTS__ = true;
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ mode: "light" }));

    const { result } = renderHook(() => useTheme());
    await act(async () => { await Promise.resolve(); });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.change({ motion: { preset: "glass", intensity: "strong", duration: 200, delay: 0 } });
    });

    expect(document.documentElement.dataset.shelfMotion).toBe("glass");

    await act(async () => {
      vi.advanceTimersByTime(250);
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const sentBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(sentBody).not.toHaveProperty("motion");
    const saved = JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));
    expect(saved.motion).toEqual({ preset: "glass", intensity: "strong", duration: 200, delay: 0 });
  });
});

describe("changing a setting", () => {
  it("changes several groups in one step, and undo takes them all back", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.change({ cardUI: { cardLayout: "poster" }, experience: { tilt: 12 } }));
    expect(result.current.settings.cardUI.cardLayout).toBe("poster");
    expect(result.current.settings.experience.tilt).toBe(12);

    act(() => result.current.undo());
    expect(result.current.design).toEqual(pickDesign(SITE_SETTINGS));
    expect(result.current.canUndo).toBe(false);
    act(() => result.current.redo());
    expect(result.current.settings.cardUI.cardLayout).toBe("poster");
  });

  it("does not lose a change made before the last one was drawn", () => {
    const { result } = renderHook(() => useTheme());
    const { change } = result.current;
    act(() => {
      change(({ experience }) => ({ experience: { off: [...experience.off, "grain"] } }));
      change(({ experience }) => ({ experience: { off: [...experience.off, "glow"] } }));
      change({ three3d: { colors: { primary: "#ff0000" } } });
      change({ three3d: { colors: { accent: "#00ff00" } } });
    });
    expect(result.current.settings.experience.off).toEqual(["glow", "grain"]);
    expect(result.current.settings.three3d.colors).toEqual({ primary: "#ff0000", secondary: "", accent: "#00ff00" });
  });

  it("undoes a dragged slider in one go, and two settings one at a time", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTheme());
    [20, 40, 80].forEach((glass) => act(() => result.current.change({ experience: { glass } })));
    act(() => result.current.change({ experience: { glow: 10 } }));
    act(() => result.current.undo());
    expect(result.current.settings.experience).toMatchObject({ glass: 80, glow: SITE_SETTINGS.experience.glow });
    act(() => result.current.undo());
    expect(result.current.settings.experience.glass).toBe(SITE_SETTINGS.experience.glass);
  });

  it("can undo a reset", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.change({ experience: { palette: "rose" } }));
    act(() => result.current.reset());
    expect(result.current.settings.experience.palette).toBe(SITE_SETTINGS.experience.palette);
    expect(saved().customized).toBe(false);
    act(() => result.current.undo());
    expect(result.current.settings.experience.palette).toBe("rose");
    expect(saved().customized).toBe(true);
  });
});

describe("one value in one place", () => {
  it("gives cards the round corners of the site until they have their own", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.change({ experience: { corners: 30 } }));
    expect(css("--portfolio-card-radius-top-left")).toBe("30px");

    act(() => result.current.change({ cardUI: { ownCorners: true, topLeftRadius: 4 } }));
    act(() => result.current.change({ experience: { corners: 10 } }));
    expect(css("--portfolio-card-radius-top-left")).toBe("4px");
    expect(css("--exp-corners")).toBe("10px");
  });

  it("uses one tilt for every card", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.change({ experience: { tilt: 3 } }));
    expect(result.current.settings.cardUI.tiltIntensity).toBe(3);
    expect(getEffectVariables(result.current.settings.effects)["--fx-tilt"]).toBe("3deg");
    expect(saved().cardUI).not.toHaveProperty("tiltIntensity");
    expect(saved().effects).not.toHaveProperty("tilt");
  });

  it("lets glass, shadow, motion and the moving gradient decide the values that had no control", () => {
    const { result } = renderHook(() => useTheme());
    expect([css("--theme-card-opacity"), css("--theme-border-opacity"), css("--theme-shadow-opacity")]).toEqual(["14%", "20%", "25%"]);
    expect([root.dataset.animation, root.dataset.animatedBlobs]).toEqual(["smooth", "true"]);
    act(() => result.current.change({ experience: { glass: 100, motion: "off", off: ["gradient-bg"] }, cardUI: { shadowDepth: "none" } }));
    expect([css("--theme-card-opacity"), css("--theme-border-opacity"), css("--theme-shadow-opacity")]).toEqual(["6%", "28%", "0%"]);
    expect([root.dataset.animation, root.dataset.animatedBlobs]).toEqual(["none", "false"]);
  });

  it("keeps a card colour that is hard to read, and shows it in a tone that can be read", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.change({ cardUI: { backgroundColor: "#ffffff", textColor: "#fafafa" } }));
    expect(saved().cardUI).toMatchObject({ backgroundColor: "#ffffff", textColor: "#fafafa" });
    expect(css("--portfolio-card-background")).toBe("#ffffff");
    expect(css("--portfolio-card-custom-text-color")).toMatch(/^#[0-7]/);
    act(() => result.current.change({ cardUI: { backgroundColor: "#000000" } }));
    expect(css("--portfolio-card-custom-text-color")).toBe("#fafafa");
  });
});

describe("settings saved by an earlier version", () => {
  it("keeps card corners and tilt that were set apart", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({
      schema: 5, customized: true, mode: "dark", cardUI: { topLeftRadius: 2, tiltIntensity: 11 }, experience: SITE_SETTINGS.experience,
    }));
    const { settings } = renderHook(() => useTheme()).result.current;
    expect(settings.cardUI).toMatchObject({ ownCorners: true, topLeftRadius: 2, tiltIntensity: 11 });
    expect(settings.experience.tilt).toBe(11);
  });

  it("brings over the resume layout once, without counting it as a design of their own", () => {
    window.localStorage.setItem("practicefolio.resume-layout-mode.v1", "tree");
    window.localStorage.setItem("practicefolio.resume-surface.v1", "soft");
    expect([followsSiteDesign(), followsSiteDesign({ resume: true })]).toEqual([true, false]);

    const { result } = renderHook(() => useTheme());
    expect(result.current.settings.resume).toEqual({ layout: "tree", surface: "soft", projects: "cards", density: "comfortable" });
    expect(saved()).toMatchObject({ customized: false, resume: { layout: "tree" } });
    expect(window.localStorage.getItem("practicefolio.resume-layout-mode.v1")).toBeNull();
    expect(renderHook(() => useTheme()).result.current.settings.resume.layout).toBe("tree");
  });
});
