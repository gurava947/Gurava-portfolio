import { afterEach, describe, expect, it, vi } from "vitest";
import { createPainter } from "./painter";

const SPOTS = new Float32Array([10, 20, 6, 0.5, 0, 30, 40, 8, 1, 2]);

// A stand-in for the graphics card: it notes what it was asked to do.
function graphics({ compiles = true } = {}) {
  const calls = [];
  const note = (name) => (...args) => { calls.push([name, ...args]); };
  const gl = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (/^[A-Z_0-9]+$/.test(key)) return key;
      if (key === "getShaderParameter" || key === "getProgramParameter") return () => compiles;
      if (key === "getAttribLocation") return (_, name) => name;
      if (key === "getUniformLocation") return (_, name) => name;
      if (/^create/.test(key)) return () => ({});
      return note(key);
    },
  });
  return { gl, calls };
}

const contexts = (found) => vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation((kind) => found[kind] || null);
const plain = () => {
  const drawn = [];
  return {
    drawn,
    createRadialGradient: () => ({ addColorStop: () => {} }),
    fillRect: () => {},
    getImageData: () => ({ data: [255, 0, 0, 255] }),
    setTransform: () => {},
    clearRect: () => { drawn.length = 0; },
    drawImage: (_, x, y, size) => drawn.push([x + size / 2, y + size / 2, size / 2]),
  };
};

const ready = (painter) => {
  painter.recolor({ dark: true, tones: ["#f00", "#0f0", "#00f"] });
  painter.resize(400, 800, 1.5);
  painter.paint(SPOTS, 2);
};

describe("the painter of the lights", () => {
  afterEach(() => vi.restoreAllMocks());

  it("hands all lights to the graphics card in one go", () => {
    const { gl, calls } = graphics();
    contexts({ webgl: gl, "2d": plain() });
    const canvas = document.createElement("canvas");
    ready(createPainter(canvas));
    expect([canvas.width, canvas.height]).toEqual([600, 1200]);
    expect(calls.filter(([name]) => name === "drawArrays")).toEqual([["drawArrays", "POINTS", 0, 2]]);
    const [, , sent] = calls.find(([name]) => name === "bufferData");
    expect([...sent.slice(0, 10)]).toEqual([...SPOTS]);
  });

  it("draws every strand in one more go, and none on a card that cannot repeat a shape", () => {
    const strands = { data: new Float32Array(33), count: 3, grow: 1, time: 2, glow: [0.3, 0.1] };
    [true, false].forEach((repeats) => {
      const { gl, calls } = graphics();
      const drawn = [];
      gl.getExtension = () => (repeats ? { vertexAttribDivisorANGLE: () => {}, drawArraysInstancedANGLE: (...args) => drawn.push(args) } : null);
      contexts({ webgl: gl, "2d": plain() });
      const painter = createPainter(document.createElement("canvas"));
      ready(painter);
      painter.paint(SPOTS, 2, strands);
      expect(drawn.map((args) => args.at(-1))).toEqual(repeats ? [3] : []);
      expect(calls.filter(([name]) => name === "drawArrays").at(-1)).toEqual(["drawArrays", "POINTS", 0, 2]);
      vi.restoreAllMocks();
    });
  });

  it("adds the lights up on a dark page and lays them over a light one", () => {
    const { gl, calls } = graphics();
    contexts({ webgl: gl, "2d": plain() });
    const painter = createPainter(document.createElement("canvas"));
    ready(painter);
    expect(calls.filter(([name]) => name === "blendFunc").at(-1)).toEqual(["blendFunc", "ONE", "ONE"]);
    painter.recolor({ dark: false, tones: ["#f00", "#0f0", "#00f"] });
    expect(calls.filter(([name]) => name === "blendFunc").at(-1)).toEqual(["blendFunc", "ONE", "ONE_MINUS_SRC_ALPHA"]);
  });

  it("starts again after the system has taken the graphics card away", () => {
    const { gl, calls } = graphics();
    contexts({ webgl: gl, "2d": plain() });
    const canvas = document.createElement("canvas");
    const painter = createPainter(canvas);
    ready(painter);
    const lost = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(lost);
    expect(lost.defaultPrevented).toBe(true);
    calls.length = 0;
    painter.paint(SPOTS, 2);
    expect(calls).toEqual([]);
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    painter.paint(SPOTS, 2);
    expect(calls.some(([name]) => name === "linkProgram")).toBe(true);
    expect(calls.filter(([name]) => name === "drawArrays")).toHaveLength(1);
  });

  it("draws them one by one where there is no graphics card", () => {
    const context = plain();
    contexts({ "2d": context });
    const canvas = document.createElement("canvas");
    ready(createPainter(canvas));
    expect([canvas.width, canvas.height]).toEqual([600, 1200]);
    expect(context.drawn).toEqual([[10, 20, 6], [30, 40, 8]]);
  });

  it("gives nothing when the page cannot draw at all", () => {
    contexts({});
    expect(createPainter(document.createElement("canvas"))).toBeNull();
    contexts({ webgl: graphics({ compiles: false }).gl, "2d": plain() });
    expect(createPainter(document.createElement("canvas"))).toBeNull();
  });
});
