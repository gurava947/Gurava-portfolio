import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGame } from "./game";

const projects = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, title: `Project ${i}`, collection: "python" }));
let turn;
let ball;

beforeEach(() => {
  const context = {
    clearRect: () => {}, setTransform: () => {}, beginPath: () => {}, fill: () => {}, roundRect: () => {},
    // The ball is the last disc drawn in each frame.
    arc: (x, y) => { ball = [x, y]; },
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 600, height: 500 });
  vi.spyOn(performance, "now").mockReturnValue(1000);
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  vi.stubGlobal("requestAnimationFrame", (task) => { turn = task; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { turn = null; });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the ball game", () => {
  it.each([60, 90, 120, 144])("moves the ball by the same amount in every frame at %i Hz", (rate) => {
    const game = createGame({ canvas: document.createElement("canvas"), projects, names: ["AB"], colors: { tones: ["#fff"], text: "#fff", ball: "#fff" }, onChange: () => {} });
    const heights = [];
    // It is served after 0.7 seconds and then flies straight up from the paddle.
    for (let i = 0; i * (1000 / rate) < 900; i += 1) {
      const now = 1000 + (i * 1000) / rate;
      turn(now);
      if (now > 1730) heights.push(ball[1]);
    }
    const moves = heights.slice(1).map((y, i) => heights[i] - y);
    const usual = moves.reduce((sum, value) => sum + value, 0) / moves.length;
    expect(usual * rate).toBeGreaterThan(300);
    moves.forEach((value) => expect(Math.abs(value - usual)).toBeLessThan(usual * 0.05));
    game.dispose();
  });
});
