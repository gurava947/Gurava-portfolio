import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { afterNextPaint } from "./motion";

describe("afterNextPaint", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("lets the browser paint before the work runs", () => {
    const run = vi.fn();
    const frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback) => frames.push(callback));
    afterNextPaint(run);
    expect(run).not.toHaveBeenCalled();
    frames.forEach((callback) => callback());
    // Still inside the frame: the browser has not painted it yet.
    expect(run).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(run).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
