import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const source = readFileSync("src/boot.js", "utf8");
const root = document.documentElement;
// The build ships this file as a classic script, so the test runs it as one.
const boot = () => window.eval(source);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  root.removeAttribute("data-opening");
  root.removeAttribute("data-own-design");
  root.dataset.theme = "dark";
  root.removeAttribute("style");
  document.body.innerHTML = '<div class="site-intro"></div>';
  return () => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  };
});

describe("the script that runs before the first paint", () => {
  it("plays the opening once per visit and then clears it away", () => {
    boot();
    expect(root).toHaveAttribute("data-opening");
    vi.advanceTimersByTime(3000);
    expect(root).not.toHaveAttribute("data-opening");
    expect(document.querySelector(".site-intro")).toBeNull();
    boot();
    expect(root).not.toHaveAttribute("data-opening");
  });

  it("skips the opening on other pages and when the device asks for less motion", () => {
    window.history.replaceState(null, "", "/resume");
    boot();
    expect(root).not.toHaveAttribute("data-opening");

    window.sessionStorage.clear();
    window.history.replaceState(null, "", "/");
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    boot();
    expect(root).not.toHaveAttribute("data-opening");
  });

  it("holds the page back for a visitor with a design of their own, in their colour", () => {
    window.localStorage.setItem("portfolio-theme-settings", JSON.stringify({ schema: 5, mode: "light", background: "#f1f5fb" }));
    boot();
    expect(root).toHaveAttribute("data-own-design");
    expect(root).not.toHaveAttribute("data-opening");
    expect(root.style.getPropertyValue("--theme-background")).toBe("#f1f5fb");
  });

  it("shows the page at once to everyone else, even with unreadable settings", () => {
    window.localStorage.setItem("portfolio-theme-settings", JSON.stringify({ schema: 5, mode: "dark", customized: false }));
    boot();
    expect(root).not.toHaveAttribute("data-own-design");
    window.localStorage.setItem("portfolio-theme-settings", "{broken");
    boot();
    expect(root).not.toHaveAttribute("data-own-design");
  });

  it("asks for the catalog early, unless this visit already has it", () => {
    boot();
    vi.advanceTimersByTime(50);
    expect(fetch).toHaveBeenCalledTimes(1);
    window.sessionStorage.setItem("practicefolio.catalog.v9", "{}");
    boot();
    vi.advanceTimersByTime(50);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
