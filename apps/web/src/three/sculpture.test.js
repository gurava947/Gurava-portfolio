import { Color } from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSculpture } from "./sculpture";
import { fillForm, pointProgress } from "./forms";

const frame = { aspect: 1.6, pixelRatio: 1, size: 6, spread: 1, pointer: { x: 0, y: 0 }, pointerOn: false, scroll: 0, still: false };
const ramp = ["#f2b441", "#7fd6cf", "#f0906f"].map((hex) => new Color(hex));

// Where the vertex shader would draw each point.
function drawnAt(sculpture) {
  const { geometry, material } = sculpture.tracked[0];
  const from = geometry.attributes.position.array;
  const to = geometry.attributes.aTo.array;
  const mix = material.uniforms.uMix.value;
  return Array.from(from, (value, index) => value + (to[index] - value) * pointProgress(mix, Math.floor(index / 3)));
}

describe("the particle sculpture", () => {
  let now = 0;
  const run = (sculpture, seconds) => {
    for (let step = 0; step < seconds * 20; step += 1) {
      now += 50;
      sculpture.update(now / 1000, frame);
    }
  };

  beforeEach(() => {
    now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
  });
  afterEach(() => vi.restoreAllMocks());

  it("finishes in the new form", () => {
    const sculpture = buildSculpture({ instances: 40, ramp, additive: true });
    run(sculpture, 0.1);
    sculpture.setForm("knot", "page");
    run(sculpture, 3);
    const target = fillForm("knot", sculpture.count);
    drawnAt(sculpture).forEach((value, index) => expect(value).toBeCloseTo(target[index], 4));
  });

  it("does not jump when the form changes again halfway", () => {
    const sculpture = buildSculpture({ instances: 40, ramp, additive: true });
    run(sculpture, 0.1);
    sculpture.setForm("wave", "page");
    run(sculpture, 0.8);
    const before = drawnAt(sculpture);
    sculpture.setForm("helix", "page");
    drawnAt(sculpture).forEach((value, index) => expect(value).toBeCloseTo(before[index], 4));
  });

  it("draws fewer points when the engine asks it to", () => {
    const sculpture = buildSculpture({ instances: 40, ramp, additive: true });
    expect(sculpture.mesh.count).toBe(200);
    sculpture.mesh.count = 90;
    expect(sculpture.tracked[0].geometry.drawRange.count).toBe(90);
  });
});
