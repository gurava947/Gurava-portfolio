import { describe, expect, it } from "vitest";
import { cableDrop, createStrands, hasStrands, leaving, PER_STRAND, strandsEvery } from "./strands";

const box = { left: 100, top: 150, width: 800, height: 300 };
const count = 6;
const spots = {
  x: new Float32Array([120, 300, 500, 700, 850, 400]),
  y: new Float32Array([200, 210, 320, 400, 180, 260]),
  seed: [0.1, 0.3, 0.5, 0.7, 0.9, 0.2],
  tone: [0, 1, 2, 0, 1, 2],
  placed: (i) => i !== 5,
};
const strand = (built, i) => [...built.data.slice(i * PER_STRAND, (i + 1) * PER_STRAND)];
const grown = (kind) => {
  const strands = createStrands(count);
  for (let i = 0; i < 40; i += 1) strands.step(kind, 0.05);
  return strands;
};

describe("the glass strands", () => {
  it("are fewer on a phone, fewer again when frames come late, and gone after that", () => {
    expect([0, 1, 2, 3].map((level) => strandsEvery(level, 1440))).toEqual([1, 2, 0, 0]);
    expect([0, 1, 2, 3].map((level) => strandsEvery(level, 390))).toEqual([2, 3, 0, 0]);
  });

  it("run in from the left below the name and end exactly at their lights", () => {
    const built = grown("name").build({ spots, box, time: 0 });
    expect(built.count).toBe(5);
    for (let i = 0; i < built.count; i += 1) {
      const [fromX, fromY, , , , , x, y] = strand(built, i);
      expect(fromX).toBeLessThan(0);
      expect(Math.abs(fromY - (box.top + box.height + cableDrop(box.height)))).toBeLessThan(12);
      expect([x, y]).toEqual([spots.x[i], spots.y[i]]);
    }
  });

  it("take 0.9 seconds to arrive, whatever the pace of the screen", () => {
    [30, 60, 144].forEach((rate) => {
      const strands = createStrands(count);
      let seconds = 0;
      while (strands.step("name", 1 / rate) && seconds < 5) seconds += 1 / rate;
      expect(seconds).toBeGreaterThan(0.84);
      expect(seconds).toBeLessThan(0.96);
    });
  });

  it("let go of one shape before they take the next, and stay away where there is none", () => {
    const strands = grown("name");
    strands.step("ring", 0.1);
    expect(strands.build({ spots, box, time: 0 }).glow[0]).toBeGreaterThan(0.3);
    for (let i = 0; i < 20; i += 1) strands.step("ring", 0.05);
    expect(strands.build({ spots, box, time: 0 }).glow[0]).toBe(0);
    for (let i = 0; i < 20; i += 1) strands.step("count", 0.05);
    expect(strands.build({ spots, box, time: 0 })).toBeNull();
    expect(hasStrands("count")).toBe(false);
  });

  it("leaves strands out when the screen has to wait for them", () => {
    expect(grown("name").build({ spots, box, every: 2, time: 0 }).count).toBe(3);
  });

  it("fade away instead of vanishing when the screen can no longer afford them", () => {
    const strands = grown("name");
    const full = strands.build({ spots, box, every: 2, time: 0 }).data[8];
    strands.step("name", 0.1, 0);
    const fading = strands.build({ spots, box, every: 0, time: 0 });
    expect(fading.data[8]).toBeLessThan(full);
    expect(fading.data[8]).toBeGreaterThan(0);
    strands.step("name", 0.3, 0);
    expect(strands.build({ spots, box, every: 0, time: 0 })).toBeNull();
  });

  it("are dimmer on a phone, where the whole cable runs through a few pixels", () => {
    const strands = grown("name");
    const start = (narrow) => strands.build({ spots, box, narrow, time: 0 }).glow[0];
    expect(start(true)).toBeLessThan(start(false) / 2);
  });

  it("lie side by side on a phone instead of on top of each other", () => {
    const phone = { left: 10, top: 80, width: 370, height: 120 };
    const strands = grown("name");
    const levels = (narrow) => {
      const built = strands.build({ spots, box: phone, narrow, time: 0 });
      return Array.from({ length: built.count }, (_, i) => strand(built, i)[1]);
    };
    const spread = (all) => Math.max(...all) - Math.min(...all);
    expect(spread(levels(true))).toBeGreaterThan(spread(levels(false)) * 2);
    // The lowest one stays in the room lights.css keeps free under the name.
    expect(Math.max(...levels(true))).toBeLessThan(phone.top + phone.height + cableDrop(phone.height) + 14);
  });

  it("takes the name apart only once it leaves the top of the screen", () => {
    expect(leaving({ top: 150, height: 300 })).toBe(0);
    expect(leaving({ top: -80, height: 300 })).toBeGreaterThan(0.3);
    expect(leaving({ top: -400, height: 300 })).toBe(1);
  });
});
