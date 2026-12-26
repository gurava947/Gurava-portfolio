import { describe, expect, it } from "vitest";
import { createFrameGovernor } from "./frameGovernor";

const LEVELS = 5;

// A screen that shows a frame only on its own beat, and a device that needs `costs[level]` ms to make one.
function play({ rate, costs, seconds, governor, from = 0, odd = () => 0 }) {
  const beat = 1000 / rate;
  let now = from;
  let frames = 0;
  while (now < from + seconds * 1000) {
    const beats = Math.max(1, Math.ceil((costs[governor.level] + odd(frames)) / beat - 0.001));
    now += beats * beat;
    frames += 1;
    governor.sample(beats * beat, now);
  }
  return { now, interval: Math.max(1, Math.ceil(costs[governor.level] / beat - 0.001)) * beat };
}

const start = (options = {}) => {
  const seen = [];
  const governor = createFrameGovernor({ levels: LEVELS, onChange: (level) => seen.push(level), ...options });
  return { governor, seen };
};

describe("the frame governor", () => {
  it.each([90, 120, 144])("gives up detail until a %i Hz screen gets a new picture on every beat", (rate) => {
    const { governor } = start();
    const beat = 1000 / rate;
    // Full detail takes a little longer than one beat now and then, half of it fits.
    const costs = [beat * 0.98, beat * 0.95, beat * 0.6, beat * 0.5, beat * 0.4];
    const { interval } = play({ rate, costs, seconds: 6, governor, odd: (frame) => (frame % 3 ? 0 : beat * 0.3) });
    expect(governor.level).toBeGreaterThan(0);
    expect(interval).toBeCloseTo(beat, 3);
    expect(governor.refreshMs).toBeCloseTo(beat, 1);
  });

  it("keeps full detail on a 60 Hz screen for work that would be too much at 120", () => {
    const { governor, seen } = start();
    play({ rate: 60, costs: [12, 10, 8, 6, 4], seconds: 6, governor });
    expect(governor.level).toBe(0);
    expect(seen).toEqual([]);
  });

  it("does not take one early frame for a faster screen", () => {
    const { governor, seen } = start();
    for (let i = 1; i <= 400; i += 1) governor.sample(i % 50 ? 1000 / 60 : 5, i * 16.7);
    expect(governor.refreshMs).toBeCloseTo(1000 / 60, 1);
    expect(seen).toEqual([]);
  });

  it("finds out that constant half speed was its own doing", () => {
    const { governor } = start();
    const first = play({ rate: 120, costs: [4, 4, 4, 4, 4], seconds: 2, governor });
    // The page gets heavier: every frame now misses exactly one beat, unless detail goes.
    const { interval } = play({ rate: 120, costs: [12, 12, 7, 6, 4], seconds: 6, governor, from: first.now });
    expect(interval).toBeCloseTo(1000 / 120, 3);
    expect(governor.level).toBe(2);
  });

  it("gives the detail back when the screen itself has slowed down, and does not try again", () => {
    const { governor, seen } = start();
    const light = [4, 4, 4, 4, 4];
    let { now } = play({ rate: 120, costs: light, seconds: 2, governor });
    ({ now } = play({ rate: 60, costs: light, seconds: 6, governor, from: now }));
    expect(governor.level).toBe(0);
    expect(governor.refreshMs).toBeCloseTo(1000 / 60, 1);
    const tried = seen.length;
    // Phones go back to 120 while a finger is down, then rest at 60 again.
    ({ now } = play({ rate: 120, costs: light, seconds: 2, governor, from: now }));
    expect(governor.refreshMs).toBeCloseTo(1000 / 120, 1);
    play({ rate: 60, costs: light, seconds: 4, governor, from: now });
    expect(seen).toHaveLength(tried);
    expect(governor.level).toBe(0);
  });

  it("leaves constant stutter within two seconds", () => {
    const { governor } = start();
    const { interval } = play({ rate: 60, costs: [70, 60, 50, 30, 14], seconds: 2, governor });
    expect(interval).toBeCloseTo(1000 / 60, 3);
  });

  it("does not swing between two amounts", () => {
    const { governor, seen } = start();
    play({ rate: 120, costs: [11, 7, 6, 5, 4], seconds: 30, governor, odd: (frame) => (frame % 4 ? 0 : -4) });
    expect(governor.level).toBe(1);
    expect(seen.length).toBeLessThan(8);
  });

  it("ignores the gap a hidden tab leaves", () => {
    const { governor, seen } = start();
    for (let i = 0; i < 200; i += 1) governor.sample(i % 10 ? 1000 / 60 : 5000, i * 100);
    expect(seen).toEqual([]);
  });

  it("learns the screen's pace before it adds detail, so work that is slow from the start is noticed", () => {
    const { governor } = start({ learn: true });
    const { interval } = play({ rate: 120, costs: [12, 12, 7, 6, 4], seconds: 8, governor });
    expect(governor.refreshMs).toBeCloseTo(1000 / 120, 1);
    expect(interval).toBeCloseTo(1000 / 120, 3);
    expect(governor.level).toBe(2);
  });

  it("goes straight to full detail after that where there is time for it", () => {
    const { governor, seen } = start({ learn: true });
    expect(governor.level).toBe(LEVELS - 1);
    play({ rate: 60, costs: [12, 10, 8, 6, 4], seconds: 1, governor });
    expect(governor.level).toBe(0);
    expect(seen).toEqual([0]);
  });

  it("can start low and be let go", () => {
    const { governor, seen } = start({ start: 3 });
    expect(governor.level).toBe(3);
    governor.release();
    expect(governor.level).toBe(0);
    expect(seen).toEqual([0]);
  });
});
