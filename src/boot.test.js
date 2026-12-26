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
  delete window.folioReady;
  delete window.folioPressed;
  document.head.innerHTML = '<link rel="later" href="/assets/react.js"><link rel="later" data-main href="/assets/main.js">';
  document.body.innerHTML = '<div class="site-intro"></div>';
  // Every test runs the script again on the same window, so its listeners go with the test.
  const listening = [window, document].map((target) => vi.spyOn(target, "addEventListener"));
  return () => {
    listening.forEach((spy) => {
      spy.mock.calls.forEach((call, index) => spy.mock.contexts[index].removeEventListener(...call));
      spy.mockRestore();
    });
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

  const scripts = () => [...document.querySelectorAll('script[type="module"]')].map((script) => script.getAttribute("src"));

  it("starts the scripts and the catalog after the first paint, once", () => {
    let paint;
    vi.stubGlobal("PerformanceObserver", class {
      constructor(run) { paint = run; }
      observe() {}
    });
    boot();
    expect(scripts()).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
    paint({ getEntriesByName: () => [{}] });
    window.dispatchEvent(new Event("load"));
    expect(scripts()).toHaveLength(1);
    expect(scripts()[0]).toMatch(/\/assets\/main\.js$/);
    expect(document.querySelectorAll('link[rel="modulepreload"]')).toHaveLength(2);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("waits for the paint when the page has loaded before it, but not for ever", () => {
    vi.stubGlobal("PerformanceObserver", class { observe() {} });
    boot();
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1000);
    expect(scripts()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(scripts()).toHaveLength(1);
  });

  it("starts them on load where paints are not reported, and leaves a stored catalog alone", () => {
    window.sessionStorage.setItem("practicefolio.catalog.v9", "{}");
    vi.stubGlobal("PerformanceObserver", undefined);
    boot();
    window.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(1);
    expect(scripts()).toHaveLength(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("does not keep a visitor with their own design waiting for a paint", () => {
    window.localStorage.setItem("portfolio-theme-settings", JSON.stringify({ schema: 5, mode: "light" }));
    boot();
    document.dispatchEvent(new Event("DOMContentLoaded"));
    expect(scripts()).toHaveLength(1);
  });

  it("remembers a button pressed before React is ready", () => {
    document.body.innerHTML = '<button id="early"><span>Menu</span></button><a href="#x">Link</a>';
    boot();
    document.querySelector("a").click();
    expect(window.folioPressed).toBeUndefined();
    document.querySelector("span").click();
    expect(window.folioPressed.id).toBe("early");
  });
});
