import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_EXPERIENCE } from "../../config/experience";
import { ExperienceContext } from "../../hooks/useAnimation";
import SiteIntro from "./SiteIntro";

const show = (experience = {}) => render(
  <ExperienceContext.Provider value={{ ...DEFAULT_EXPERIENCE, ...experience }}><SiteIntro name="A Name" /></ExperienceContext.Provider>,
);
const opening = () => document.querySelector(".site-intro");

beforeEach(() => {
  vi.useFakeTimers();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});
afterEach(() => vi.useRealTimers());

describe("the opening", () => {
  it("plays once per visit and then leaves the page", () => {
    const first = show();
    expect(opening()).not.toBeNull();
    act(() => vi.advanceTimersByTime(2000));
    expect(opening()).toBeNull();
    first.unmount();
    show();
    expect(opening()).toBeNull();
  });

  it("does not play on other pages, or when the visitor asked for less motion", () => {
    window.history.replaceState(null, "", "/resume");
    show().unmount();
    window.history.replaceState(null, "", "/");
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    show();
    expect(opening()).toBeNull();
    vi.unstubAllGlobals();
  });
});
