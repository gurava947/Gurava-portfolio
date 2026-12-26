import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SkillGlobe from "./SkillGlobe";

const groups = [{ label: "One", skills: ["A", "B", "C", "D"] }, { label: "Two", skills: ["E", "F", "G", "H"] }];
let turn;

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (task) => { turn = task; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { turn = null; });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(report) { this.report = report; }
    observe() { this.report([{ isIntersecting: true }]); }
    disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const run = (from, seconds, rate) => {
  const frames = Math.round(seconds * rate);
  for (let i = 1; i <= frames; i += 1) turn(from + (i * 1000) / rate);
  return from + seconds * 1000;
};
const wordAt = (index) => document.querySelectorAll(".skill-globe span")[index].style.transform.match(/translate3d\((-?[\d.]+)px, (-?[\d.]+)px/).slice(1).map(Number);

// The test page's own pointer events carry no position.
const point = (type, x) => fireEvent(document.querySelector(".skill-globe"), new MouseEvent(type, { clientX: x, clientY: 100, bubbles: true }));

// Where the first word stands after two seconds of turning, and after a flick that has died down.
const journey = (rate) => {
  const view = render(<SkillGlobe groups={groups} activeGroup="" onPick={() => {}} />);
  act(() => { turn(1000); });
  const now = run(1000, 2, rate);
  const idle = wordAt(0);
  // A finger that moves 300px a second for a fifth of a second. A faster screen reports it more often.
  point("pointerdown", 100);
  for (let i = 1; i <= rate / 5; i += 1) {
    point("pointermove", 100 + (i * 300) / rate);
    turn(now + (i * 1000) / rate);
  }
  point("pointerup", 160);
  run(now + 200, 1, rate);
  const flicked = wordAt(0);
  view.unmount();
  return { idle, flicked };
};

describe("the skills globe", () => {
  it.each([90, 120, 144])("turns as far on a %i Hz screen as on a 60 Hz one", (rate) => {
    const usual = journey(60);
    const fast = journey(rate);
    ["idle", "flicked"].forEach((moment) => {
      expect(Math.hypot(fast[moment][0] - usual[moment][0], fast[moment][1] - usual[moment][1]), moment).toBeLessThan(4);
    });
  });

  it("only touches the styles that changed", () => {
    render(<SkillGlobe groups={groups} activeGroup="" onPick={() => {}} />);
    act(() => { turn(1000); });
    const words = [...document.querySelectorAll(".skill-globe span")];
    const written = words.map((word) => vi.spyOn(word.style, "setProperty"));
    const frames = 120;
    run(1000, 1, frames);
    // One slow turn changes the depth of a word by a few steps a second, not on all 120 frames.
    written.forEach((write) => expect(write.mock.calls.length).toBeLessThan(frames / 3));
  });
});
