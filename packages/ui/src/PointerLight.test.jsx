import { fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PointerLight from "./PointerLight";

let turn;

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (task) => { turn = task; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { turn = null; });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});

afterEach(() => vi.unstubAllGlobals());

const move = (x) => {
  const event = new MouseEvent("pointermove", { clientX: x, clientY: 0, bubbles: true });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  fireEvent(document.body, event);
};

const leftAfter = (rate, seconds) => {
  const view = render(<PointerLight kind="ring" />);
  move(0);
  turn(1000);
  move(1000);
  const frames = Math.round(rate * seconds);
  for (let i = 0; i <= frames; i += 1) turn?.(5000 + (i * 1000) / rate);
  const at = Number(view.container.firstChild.style.transform.match(/translate3d\((-?[\d.]+)px/)[1]);
  view.unmount();
  return at;
};

describe("the light that follows the mouse", () => {
  it.each([90, 120, 144])("trails it by the same time on a %i Hz screen as on a 60 Hz one", (rate) => {
    const usual = leftAfter(60, 0.1);
    expect(usual).toBeGreaterThan(400);
    expect(usual).toBeLessThan(950);
    expect(Math.abs(leftAfter(rate, 0.1) - usual)).toBeLessThan(40);
  });
});
