import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SITE_SETTINGS } from "../../hooks/useTheme";
import SiteStage from "./SiteStage";

const loaded = vi.fn();
vi.mock("../Three3DStage", () => ({
  default: function Stage() {
    loaded();
    return <canvas />;
  },
}));

const site = () => render(<SiteStage settings={SITE_SETTINGS} projects={[]} />).container;
const pass = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

describe("the 3D scene behind the pages", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    loaded.mockClear();
  });

  it("starts in the first pause after a scroll or a tap, not during it", async () => {
    const container = site();
    await pass(5000);
    expect(container).toBeEmptyDOMElement();

    window.dispatchEvent(new Event("scroll"));
    await pass(700);
    window.dispatchEvent(new Event("pointerdown"));
    await pass(700);
    expect(container).toBeEmptyDOMElement();

    await pass(400);
    vi.useRealTimers();
    await vi.waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
  });

  it("is never fetched on a phone, where the lights draw the shapes", async () => {
    vi.stubGlobal("matchMedia", (query) => ({ matches: query.includes("max-width"), addEventListener() {}, removeEventListener() {} }));
    const container = site();
    window.dispatchEvent(new Event("scroll"));
    await pass(5000);
    expect(container).toBeEmptyDOMElement();
    expect(loaded).not.toHaveBeenCalled();
  });
});
