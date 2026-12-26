import { describe, expect, it } from "vitest";
import { CHOICES } from "../config/experience";
import { FORM_IDS, fillForm, pointProgress } from "./forms";

const COUNT = 1200;

const bounds = (points) => {
  const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  points.forEach((value, index) => {
    const axis = index % 3;
    box.min[axis] = Math.min(box.min[axis], value);
    box.max[axis] = Math.max(box.max[axis], value);
  });
  return box;
};

describe("sculpture forms", () => {
  it("has a form for every choice in Settings", () => {
    expect([...FORM_IDS].sort()).toEqual(CHOICES.form.filter((id) => id !== "auto").sort());
  });

  it("stays inside the camera's view", () => {
    FORM_IDS.forEach((id) => {
      const points = fillForm(id, COUNT);
      expect(points.every(Number.isFinite), id).toBe(true);
      expect(Math.max(...points.map(Math.abs)), id).toBeLessThan(8);
    });
  });

  // The engine draws fewer points on a slow device by taking the start of the buffer.
  it("shows the whole shape in the first third of the points", () => {
    FORM_IDS.forEach((id) => {
      const points = fillForm(id, COUNT);
      const whole = bounds(points);
      const part = bounds(points.slice(0, (COUNT / 3) * 3));
      [0, 1, 2].forEach((axis) => {
        const size = whole.max[axis] - whole.min[axis];
        expect((part.max[axis] - part.min[axis]) / size, `${id} axis ${axis}`).toBeGreaterThan(0.9);
      });
    });
  });

  it("moves every point from start to finish", () => {
    for (let i = 0; i < 50; i += 1) {
      expect(pointProgress(0, i)).toBe(0);
      expect(pointProgress(1, i)).toBe(1);
    }
  });
});
