import { describe, expect, it } from "vitest";
import { placeAt, poseAt, ringFrames, stopAt } from "./ringPath";

describe("placeAt", () => {
  it("starts on the first card, ends on the last and never goes back", () => {
    const places = Array.from({ length: 201 }, (_, i) => placeAt(i / 200, 6));
    expect(places[0]).toBe(0);
    expect(places[200]).toBe(5);
    places.forEach((place, i) => i && expect(place).toBeGreaterThanOrEqual(places[i - 1]));
  });

  it("rests on a card for a while around its stop, so it can be read", () => {
    const stop = stopAt(2, 6);
    [-0.03, 0, 0.03].forEach((by) => expect(placeAt(stop + by, 6)).toBe(2));
  });

  it("stays on the ring before and after the scroll", () => {
    expect(placeAt(-1, 6)).toBe(0);
    expect(placeAt(4, 6)).toBe(5);
  });
});

describe("poseAt", () => {
  it("puts the chosen card in front, flat and fully lit", () => {
    expect(poseAt(0, 6)).toEqual({ x: 0, z: 0, turn: 0, light: 1 });
  });

  it("puts the opposite card at the back, dimmer than the ones beside the front", () => {
    const back = poseAt(3, 6);
    expect(back.z).toBeCloseTo(-2);
    expect(back.x).toBeCloseTo(0);
    expect(back.light).toBeLessThan(poseAt(1, 6).light);
  });

  it("never turns a card so far that its words would be mirrored", () => {
    for (let away = -5; away <= 5; away += 0.1) expect(Math.abs(poseAt(away, 6).turn)).toBeLessThan(90);
  });

  // The stylesheet makes the ring 0.93 of a card's width (card-ring.css). Cards that cross cut into each other.
  it("never lets a card cut into the ones beside it", () => {
    const half = 0.5 / 0.93;
    const ends = (away) => {
      const { x, z, turn } = poseAt(away, 6);
      const angle = (turn * Math.PI) / 180;
      return [-half, half].map((at) => [x + at * Math.cos(angle), z - at * Math.sin(angle)]);
    };
    const side = ([a, b], [c, d], [e, f]) => Math.sign((c - a) * (f - b) - (d - b) * (e - a));
    for (let away = -2; away <= 1; away += 0.02) {
      const [a, b] = ends(away);
      const [c, d] = ends(away + 1);
      expect(side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b), `at ${away.toFixed(2)}`).toBe(false);
    }
  });
});

it("gives every card frames that begin and end where the scroll begins and ends", () => {
  const frames = ringFrames(5, 6);
  expect(frames[0].offset).toBe(0);
  expect(frames.at(-1).offset).toBe(1);
  expect(frames.at(-1).opacity).toBe(1);
  expect(frames[0].opacity).toBeLessThan(1);
});
