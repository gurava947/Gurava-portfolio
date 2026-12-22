import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLights } from "./engine";

const projects = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, title: `Project ${i}`, collection: i % 2 ? "python" : "static", route: `/projects/p${i}` }));
const boxOf = (left, top, width, height) => () => ({ left, top, width, height, right: left + width, bottom: top + height });

let turn;
let drawn;

beforeEach(() => {
  drawn = [];
  const context = {
    createRadialGradient: () => ({ addColorStop: () => {} }),
    fillRect: () => {},
    setTransform: () => {},
    clearRect: () => { drawn = []; },
    drawImage: (_, x, y, size) => drawn.push([x + size / 2, y + size / 2]),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  vi.stubGlobal("requestAnimationFrame", (task) => { turn = task; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => { turn = null; });
  document.body.innerHTML = '<h1 data-lights="name"><span data-lights-line>AB</span></h1>';
  document.querySelector("h1").getBoundingClientRect = boxOf(100, 200, 400, 120);
  document.querySelector("span").getBoundingClientRect = boxOf(100, 200, 200, 100);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

const start = () => createLights({
  canvas: document.createElement("canvas"),
  projects,
  readColors: () => ({ dark: true, tones: ["#fff", "#fff", "#fff"] }),
  picked: () => null,
});

const run = (from, seconds, rate) => {
  for (let now = from; now < from + seconds * 1000; now += 1000 / rate) turn(now);
  return from + seconds * 1000;
};

describe("the lights engine", () => {
  it("writes the name, then lets the printed one step back until it is told to stop", () => {
    const lights = start();
    run(1000, 4, 60);
    drawn.forEach(([x, y]) => {
      expect(x).toBeGreaterThan(85);
      expect(x).toBeLessThan(315);
      expect(y).toBeGreaterThan(185);
      expect(y).toBeLessThan(315);
    });
    expect(document.querySelector("h1").hasAttribute("data-lit")).toBe(true);
    lights.dispose();
    expect(document.querySelector("h1").hasAttribute("data-lit")).toBe(false);
    expect(turn).toBeNull();
  });

  it("arrives at the same time on a 60 Hz and a 120 Hz screen", () => {
    const places = [60, 120].map((rate) => {
      const lights = start();
      run(1000, 0.6, rate);
      const seen = drawn.map((point) => [...point]);
      lights.dispose();
      return seen;
    });
    const apart = places[0].map(([x, y], i) => Math.hypot(x - places[1][i][0], y - places[1][i][1]));
    expect(apart.reduce((sum, value) => sum + value, 0) / apart.length).toBeLessThan(25);
  });

  it("gives the project of the light that was tapped, and nothing for empty space", () => {
    const lights = start();
    run(1000, 4, 60);
    const [x, y] = drawn[7];
    expect(lights.tap(x, y).project.route).toMatch(/^\/projects\/p\d+$/);
    expect(lights.tap(900, 700)).toBeNull();
    lights.dispose();
  });
});
