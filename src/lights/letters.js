// Letters as single strokes, for writing with points of light. Each glyph is one or more lines in a box
// that is 1 tall and `w` wide, with y running down. Spreading the points evenly along the strokes means
// every point is used, whatever the word: 463 projects write a name with exactly 463 lights.

const TAU = Math.PI * 2;

// Part of an ellipse as a line. Angles are in degrees, 0 is right and 90 is down.
function arc(cx, cy, rx, ry, from, to) {
  const steps = Math.max(6, Math.ceil(Math.abs(to - from) / 12));
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = ((from + ((to - from) * step) / steps) / 360) * TAU;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
  });
}

const GLYPHS = {
  A: [0.8, [[0, 1], [0.4, 0], [0.8, 1]], [[0.15, 0.64], [0.65, 0.64]]],
  B: [0.68, [[0, 0], [0, 1]], [[0, 0], [0.36, 0], ...arc(0.36, 0.24, 0.26, 0.24, -90, 90), [0, 0.48]], [[0.36, 0.48], ...arc(0.38, 0.74, 0.3, 0.26, -90, 90), [0, 1]]],
  C: [0.8, arc(0.44, 0.5, 0.44, 0.5, -48, -312)],
  D: [0.76, [[0, 0], [0, 1]], [[0, 0], [0.28, 0], ...arc(0.28, 0.5, 0.48, 0.5, -90, 90), [0, 1]]],
  E: [0.6, [[0.6, 0], [0, 0], [0, 1], [0.6, 1]], [[0, 0.49], [0.5, 0.49]]],
  F: [0.58, [[0.58, 0], [0, 0], [0, 1]], [[0, 0.49], [0.48, 0.49]]],
  G: [0.88, [...arc(0.44, 0.5, 0.44, 0.5, -46, -360), [0.52, 0.5]]],
  H: [0.72, [[0, 0], [0, 1]], [[0.72, 0], [0.72, 1]], [[0, 0.48], [0.72, 0.48]]],
  I: [0.08, [[0.04, 0], [0.04, 1]]],
  J: [0.52, [[0.52, 0], [0.52, 0.72], ...arc(0.26, 0.72, 0.26, 0.28, 0, 170)]],
  K: [0.7, [[0, 0], [0, 1]], [[0.66, 0], [0, 0.6]], [[0.24, 0.4], [0.7, 1]]],
  L: [0.56, [[0, 0], [0, 1], [0.56, 1]]],
  M: [0.92, [[0, 1], [0, 0], [0.46, 0.72], [0.92, 0], [0.92, 1]]],
  N: [0.74, [[0, 1], [0, 0], [0.74, 1], [0.74, 0]]],
  O: [0.9, arc(0.45, 0.5, 0.45, 0.5, -90, 270)],
  P: [0.66, [[0, 1], [0, 0], [0.38, 0], ...arc(0.38, 0.27, 0.28, 0.27, -90, 90), [0, 0.54]]],
  Q: [0.9, arc(0.45, 0.5, 0.45, 0.5, -90, 270), [[0.56, 0.7], [0.88, 1.04]]],
  R: [0.7, [[0, 1], [0, 0], [0.4, 0], ...arc(0.4, 0.27, 0.28, 0.27, -90, 90), [0, 0.54]], [[0.36, 0.54], [0.7, 1]]],
  S: [0.7, [...arc(0.35, 0.26, 0.32, 0.26, -28, -270), ...arc(0.35, 0.75, 0.35, 0.25, -88, 155)]],
  T: [0.72, [[0, 0], [0.72, 0]], [[0.36, 0], [0.36, 1]]],
  U: [0.74, [[0, 0], [0, 0.62], ...arc(0.37, 0.62, 0.37, 0.38, 180, 0), [0.74, 0]]],
  V: [0.8, [[0, 0], [0.4, 1], [0.8, 0]]],
  W: [1.1, [[0, 0], [0.28, 1], [0.55, 0.24], [0.82, 1], [1.1, 0]]],
  X: [0.74, [[0, 0], [0.74, 1]], [[0.74, 0], [0, 1]]],
  Y: [0.76, [[0, 0], [0.38, 0.5], [0.76, 0]], [[0.38, 0.5], [0.38, 1]]],
  Z: [0.7, [[0, 0], [0.7, 0], [0, 1], [0.7, 1]]],
  0: [0.7, arc(0.35, 0.5, 0.35, 0.5, -90, 270)],
  1: [0.32, [[0, 0.2], [0.26, 0], [0.26, 1]]],
  2: [0.66, [...arc(0.33, 0.29, 0.31, 0.29, -170, 28), [0, 1], [0.66, 1]]],
  3: [0.66, arc(0.31, 0.25, 0.28, 0.25, -155, 90), arc(0.31, 0.75, 0.34, 0.25, -90, 155)],
  4: [0.74, [[0.54, 1], [0.54, 0], [0, 0.7], [0.74, 0.7]]],
  5: [0.66, [[0.6, 0], [0.1, 0], [0.05, 0.46], ...arc(0.32, 0.68, 0.34, 0.32, -130, 145)]],
  6: [0.68, [[0.54, 0], [0.16, 0.36], ...arc(0.34, 0.68, 0.34, 0.32, -152, 208)]],
  7: [0.64, [[0, 0], [0.64, 0], [0.22, 1]]],
  8: [0.68, arc(0.34, 0.24, 0.28, 0.24, -90, 270), arc(0.34, 0.74, 0.34, 0.26, -90, 270)],
  9: [0.68, [...arc(0.34, 0.32, 0.34, 0.32, 28, 388), [0.14, 1]]],
  "-": [0.4, [[0, 0.52], [0.4, 0.52]]],
};

const GAP = 0.3;
const SPACE = 0.42;

const strip = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

// The strokes of one line of text, and how wide the line is when its letters are 1 tall.
export function strokeText(text) {
  const strokes = [];
  let at = 0;
  let width = 0;
  [...strip(text)].forEach((letter) => {
    const glyph = GLYPHS[letter];
    if (!glyph) {
      at += SPACE;
      return;
    }
    const [w, ...lines] = glyph;
    lines.forEach((line) => strokes.push(line.map(([x, y]) => [x + at, y])));
    width = at + w;
    at = width + GAP;
  });
  return { strokes, width };
}

// Puts `count` points at equal distances along a set of strokes. `lines` is what strokeText returns,
// with an optional place for each line: { strokes, x, y, scaleX, scaleY }.
export function spreadAlong(lines, count, target = new Float32Array(count * 2)) {
  const parts = [];
  let total = 0;
  lines.forEach(({ strokes, x = 0, y = 0, scaleX = 1, scaleY = 1 }) => strokes.forEach((stroke) => {
    for (let i = 1; i < stroke.length; i += 1) {
      const ax = x + stroke[i - 1][0] * scaleX;
      const ay = y + stroke[i - 1][1] * scaleY;
      const bx = x + stroke[i][0] * scaleX;
      const by = y + stroke[i][1] * scaleY;
      const length = Math.hypot(bx - ax, by - ay);
      if (!length) continue;
      parts.push({ ax, ay, bx, by, length, from: total });
      total += length;
    }
  }));
  let part = 0;
  for (let i = 0; i < count && parts.length; i += 1) {
    const at = ((i + 0.5) / count) * total;
    while (part < parts.length - 1 && at > parts[part].from + parts[part].length) part += 1;
    const { ax, ay, bx, by, length, from } = parts[part];
    const share = (at - from) / length;
    target[i * 2] = ax + (bx - ax) * share;
    target[i * 2 + 1] = ay + (by - ay) * share;
  }
  return { points: target, spacing: count ? total / count : 0 };
}
