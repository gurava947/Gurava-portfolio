import { describe, expect, it } from "vitest";
import { arrival, leaveAmount, portraitState, sampleDots } from "./dots";

// Four by four: the right half is the person, and its lower part is brighter.
const picture = () => {
  const data = new Uint8ClampedArray(4 * 4 * 4);
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) data.set([y * 60, y * 60, y * 60, x < 2 ? 0 : 255], (y * 4 + x) * 4);
  }
  return { data, width: 4, height: 4 };
};

describe("sampleDots", () => {
  it("puts dots on the person only, and the same ones every time", () => {
    const dots = sampleDots(picture(), 200);
    expect(dots.count).toBe(200);
    for (let i = 0; i < dots.count; i += 1) {
      expect(dots.x[i]).toBeGreaterThanOrEqual(0.5);
      expect(dots.x[i]).toBeLessThan(1);
    }
    expect(sampleDots(picture(), 200).x).toEqual(dots.x);
  });

  it("puts more of them where the face catches the light", () => {
    const dots = sampleDots(picture(), 400);
    const lower = dots.y.filter((y) => y >= 0.5).length;
    expect(lower).toBeGreaterThan(220);
  });

  it("gives none for an empty picture", () => {
    expect(sampleDots({ data: new Uint8ClampedArray(64), width: 4, height: 4 }, 50).count).toBe(0);
  });
});

describe("portraitState", () => {
  it("starts as loose dots, becomes the photo, and falls apart when it is scrolled away", () => {
    expect(portraitState(0, 0)).toMatchObject({ photo: 0, spread: 1, moving: true });
    expect(portraitState(1, 0)).toMatchObject({ photo: 1, spread: 0, moving: false });
    expect(portraitState(1, 0.5).photo).toBe(0);
    expect(portraitState(1, 0.5).spread).toBeGreaterThan(0.2);
    expect(portraitState(1, 1)).toMatchObject({ photo: 0, dots: 0 });
  });

  it("follows the scroll, and stays whole on a device that runs short of time", () => {
    expect(leaveAmount({ gone: 0, size: 400, slow: false })).toBe(0);
    expect(leaveAmount({ gone: 160, size: 400, slow: false })).toBeCloseTo(0.5);
    expect(leaveAmount({ gone: 900, size: 400, slow: false })).toBe(1);
    expect(leaveAmount({ gone: 160, size: 400, slow: true })).toBe(0);
  });

  it("brings every dot home by the end, some earlier than others", () => {
    expect(arrival(1, 0)).toBe(1);
    expect(arrival(1, 1)).toBe(1);
    expect(arrival(0.5, 0)).toBeGreaterThan(arrival(0.5, 1));
  });
});
