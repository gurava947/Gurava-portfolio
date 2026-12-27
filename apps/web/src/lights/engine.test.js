import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLights } from "./engine";

const projects = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, title: `Project ${i}`, collection: i % 2 ? "python" : "static", route: `/projects/p${i}` }));
const boxOf = (left, top, width, height) => () => ({ left, top, width, height, right: left + width, bottom: top + height });

let turn;
let drawn;
let shone;

beforeEach(() => {
  drawn = [];
  shone = [];
  const context = {
    createRadialGradient: () => ({ addColorStop: () => {} }),
    fillRect: () => {},
    setTransform: () => {},
    clearRect: () => { drawn = []; shone = []; },
    drawImage(_, x, y, size) {
      drawn.push([x + size / 2, y + size / 2]);
      shone.push(this.globalAlpha);
    },
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation((kind) => (kind === "2d" ? context : null));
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

  it("takes the name apart as it leaves the screen, and the printed one comes back", () => {
    const lights = start();
    const now = run(1000, 4, 60);
    const name = document.querySelector("h1");
    name.getBoundingClientRect = boxOf(100, -60, 400, 200);
    run(now, 3, 60);
    expect(name.hasAttribute("data-lit")).toBe(false);
    lights.dispose();
  });

  it("stands still while a window covers the page", () => {
    const lights = start();
    let now = run(1000, 1, 60);
    document.body.insertAdjacentHTML("beforeend", "<dialog open></dialog>");
    const before = drawn;
    now = run(now, 1, 60);
    expect(drawn).toBe(before);
    document.querySelector("dialog").remove();
    run(now, 0.1, 60);
    expect(drawn).not.toBe(before);
    lights.dispose();
  });

  it("dims the lights that fly over the words of a phone, until they have arrived", () => {
    vi.stubGlobal("innerWidth", 390);
    document.querySelector("h1").getBoundingClientRect = boxOf(10, 200, 370, 120);
    document.querySelector("span").getBoundingClientRect = boxOf(10, 200, 370, 100);
    const lights = start();
    let now = run(1000, 4, 60);
    const average = () => shone.reduce((sum, value) => sum + value, 0) / shone.length;
    const arrived = average();
    // The next place is far down the page, with the words in between.
    document.querySelector("h1").getBoundingClientRect = boxOf(10, 700, 370, 120);
    now = run(now, 0.25, 60);
    expect(average()).toBeLessThan(arrived * 0.7);
    run(now, 4, 60);
    expect(average()).toBeGreaterThan(arrived * 0.9);
    lights.dispose();
  });

  it("mirrors the shelves in the water under them", () => {
    document.body.innerHTML = '<div data-lights="groups"><span data-lights-slot="python"></span><span data-lights-slot="static"></span></div>';
    const [map, left, right] = document.querySelectorAll("div, span");
    map.getBoundingClientRect = boxOf(100, 200, 600, 260);
    left.getBoundingClientRect = boxOf(100, 200, 300, 240);
    right.getBoundingClientRect = boxOf(400, 200, 300, 240);
    const lights = start();
    run(1000, 5, 60);
    const water = 446;
    expect(drawn.filter(([, y]) => y < water)).toHaveLength(60);
    expect(drawn.filter(([, y]) => y > water)).toHaveLength(60);
    lights.dispose();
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

  it("builds a shape as soon as its points have been fetched", async () => {
    document.body.innerHTML = '<div data-lights="form" data-lights-text="cube"></div>';
    document.querySelector("div").getBoundingClientRect = boxOf(100, 200, 300, 300);
    const inside = () => drawn.filter(([x, y]) => x > 90 && x < 410 && y > 190 && y < 510).length;
    const lights = start();
    let now = run(1000, 1, 60);
    await vi.waitFor(() => {
      now = run(now, 3, 60);
      expect(inside()).toBe(projects.length);
    });
    lights.dispose();
  });

  it.each([90, 120, 144])("gets a coarser picture when a %i Hz screen has to wait for it", (rate) => {
    vi.stubGlobal("devicePixelRatio", 2);
    const canvas = document.createElement("canvas");
    const lights = createLights({ canvas, projects, readColors: () => ({ dark: true, tones: ["#fff", "#fff", "#fff"] }), picked: () => null });
    // It starts coarse, learns the pace of the screen, and is sharp within a second.
    const coarse = canvas.width;
    run(1000, 1, rate);
    const sharp = canvas.width;
    expect(sharp).toBeGreaterThan(coarse);
    run(2000, 1, rate);
    expect(canvas.width).toBe(sharp);
    // Every third frame misses a beat for as long as the picture is this sharp.
    let now = 3000;
    for (let i = 0; i < rate * 4; i += 1) {
      now += (1000 / rate) * (canvas.width === sharp && i % 3 === 0 ? 2 : 1);
      if (i % 20 === 0) window.dispatchEvent(new Event("scroll"));
      turn(now);
    }
    expect(canvas.width).toBeLessThan(sharp);
    lights.dispose();
  });

  it("draws a turning shape on every frame, and a resting sky less often", () => {
    const frames = (from, seconds) => {
      let count = 0;
      const rate = 120;
      for (let i = 0; i < seconds * rate; i += 1) {
        const before = drawn;
        turn(from + (i * 1000) / rate);
        if (drawn !== before) count += 1;
      }
      return count / seconds;
    };
    const node = document.querySelector("h1");
    node.dataset.lights = "ring";
    const lights = start();
    run(1000, 9, 60);
    expect(frames(10000, 1)).toBeGreaterThan(115);
    node.remove();
    lights.refresh();
    run(11000, 12, 60);
    expect(frames(23000, 1)).toBeLessThan(70);
    lights.dispose();
  });

  it("does not spend time on lights nobody can see", () => {
    const lights = start();
    run(1000, 4, 60);
    expect(drawn).toHaveLength(60);
    // The name has scrolled away above the screen, and its lights with it.
    document.querySelector("h1").getBoundingClientRect = boxOf(100, -4000, 400, 120);
    vi.stubGlobal("scrollY", 4200);
    turn(5010);
    expect(drawn.length).toBeLessThan(60);
    drawn.forEach(([, y]) => expect(y).toBeGreaterThan(-60));
    lights.dispose();
  });

  it("does not measure every place on the page again for each frame of a scroll", () => {
    document.body.insertAdjacentHTML("beforeend", '<div data-lights="ring"></div>');
    const far = document.querySelector("div");
    far.getBoundingClientRect = vi.fn(boxOf(100, 3000, 300, 300));
    const lights = start();
    let now = run(1000, 2, 120);
    far.getBoundingClientRect.mockClear();
    for (let i = 0; i < 120; i += 1) {
      vi.stubGlobal("scrollY", i * 8);
      turn(now);
      now += 1000 / 120;
    }
    expect(far.getBoundingClientRect.mock.calls.length).toBeGreaterThan(7);
    expect(far.getBoundingClientRect.mock.calls.length).toBeLessThan(20);
    lights.dispose();
  });

  it("asks for plainer glass only after a lasting shortage, never for a short try", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("devicePixelRatio", 2);
    const root = document.documentElement;
    const lights = start();
    let now = run(1000, 2, 120);
    // The screen slows down by itself. The engine tries less detail for a moment and finds out.
    now = run(now, 0.4, 60);
    vi.advanceTimersByTime(400);
    now = run(now, 3, 60);
    vi.advanceTimersByTime(3000);
    expect(root.hasAttribute("data-glass")).toBe(false);
    // Nothing it can give up is enough.
    for (let i = 0; i < 400; i += 1) {
      now += i % 2 ? 1000 / 60 : 50;
      turn(now);
      vi.advanceTimersByTime(33);
    }
    expect(root.getAttribute("data-glass")).toBe("flat");
    lights.dispose();
    expect(root.hasAttribute("data-glass")).toBe(false);
    vi.useRealTimers();
  });

  it("gives the project of the light that was tapped, and nothing for empty space", () => {
    const lights = start();
    run(1000, 4, 60);
    const [x, y] = drawn[7];
    expect(lights.tap(x, y).project.route).toMatch(/^\/projects\/p\d+$/);
    expect(lights.tap(900, 700)).toBeNull();
    lights.dispose();
  });

  // The page can drop the canvas while this file is still on its way.
  it("does nothing when its canvas is already gone", () => {
    expect(createLights({ canvas: null, projects: [{ route: "/projects/p1" }], readColors: () => ({ dark: true, tones: [] }) })).toBeNull();
  });
});
