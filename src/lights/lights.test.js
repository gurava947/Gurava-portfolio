import { beforeAll, describe, expect, it, vi } from "vitest";
import { buildFormation, FEWEST_FOR_DIGITS, FORMATION_IDS, isReady, mixOrder } from "./formations";
import { spreadAlong, strokeText } from "./letters";

const box = {
  width: 600,
  height: 300,
  count: 463,
  text: "463",
  lines: [{ text: "Guravaiah", x: 0, y: 0, width: 600, height: 80 }, { text: "Kukka", x: 200, y: 110, width: 400, height: 80 }],
  slots: [{ group: "python", x: 0, y: 0, width: 300, height: 300 }, { group: "static", x: 320, y: 100, width: 120, height: 120 }],
  members: Array.from({ length: 463 }, (_, i) => (i < 400 ? "python" : "static")),
};

const pointsOf = ({ at }) => Array.from({ length: at.length / 3 }, (_, i) => [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]]);

describe("the project lights", () => {
  beforeAll(() => vi.waitFor(() => expect(isReady("form")).toBe(true)));

  it("never places a light twice, and leaves none out where every project is meant", () => {
    FORMATION_IDS.forEach((kind) => {
      const points = pointsOf(buildFormation(kind, { ...box, text: kind === "form" ? "cube" : box.text }));
      expect(points.length, kind).toBeLessThanOrEqual(463);
      expect(points.length, kind).toBeGreaterThan(60);
      expect(points.flat().every(Number.isFinite), kind).toBe(true);
      if (["name", "groups", "door", "ring", "form"].includes(kind)) expect(points, kind).toHaveLength(463);
    });
  });

  it("keeps single lights apart where there is little room", () => {
    const small = buildFormation("count", { ...box, width: 200, height: 84 });
    const points = pointsOf(small);
    expect(points.length).toBeLessThan(463);
    expect(Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1])).toBeGreaterThan(3);
  });

  it("writes the name inside its lines, evenly spaced", () => {
    const points = pointsOf(buildFormation("name", box));
    points.forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(-0.01);
      expect(x).toBeLessThanOrEqual(600.01);
      expect(y).toBeLessThanOrEqual(190.01);
    });
    const { points: line, spacing } = spreadAlong([strokeText("I")], 5);
    expect(line[3] - line[1]).toBeCloseTo(spacing, 5);
  });

  it("knows every letter and digit, whatever name is configured", () => {
    [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].forEach((letter) => expect(strokeText(letter).strokes.length, letter).toBeGreaterThan(0));
    expect(strokeText("É").strokes).toEqual(strokeText("E").strokes);
  });

  it("stands a few results in a row to be counted instead of writing a digit", () => {
    const row = pointsOf(buildFormation("count", { ...box, text: "3", count: 3 }));
    expect(new Set(row.map(([, y]) => y)).size).toBe(1);
    const digits = pointsOf(buildFormation("count", { ...box, text: String(FEWEST_FOR_DIGITS), count: FEWEST_FOR_DIGITS }));
    expect(new Set(digits.map(([, y]) => Math.round(y))).size).toBeGreaterThan(3);
  });

  it("keeps each shelf in its own disc", () => {
    const points = pointsOf(buildFormation("groups", box));
    points.slice(400).forEach(([x, y]) => expect(Math.hypot(x - 380, y - 160)).toBeLessThanOrEqual(60));
    points.slice(0, 400).forEach(([x, y]) => expect(Math.hypot(x - 150, y - 150)).toBeLessThanOrEqual(150));
  });

  it("shuffles without losing or repeating a place", () => {
    [1, 2, 27, 100, 463].forEach((count) => expect(new Set(mixOrder(count)).size).toBe(count));
  });
});
