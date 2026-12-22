// Where the project lights stand for each part of the site. Pure maths: a formation takes the size of the
// element it stands in and returns one place per light, in pixels from that element's top left corner.
// `z` is towards the reader. The engine turns, projects and draws.

import { spreadAlong, strokeText } from "./letters";

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
// Fewer lights than this cannot write a number anyone could read, so they stand in a row to be counted.
export const FEWEST_FOR_DIGITS = 14;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const u = (i) => (0.5 + i * 0.6180339887498949) % 1;
const v = (i) => (0.5 + i * 0.7548776662466927) % 1;

function flat(points, count) {
  const at = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    at[i * 3] = points[i * 2];
    at[i * 3 + 1] = points[i * 2 + 1];
  }
  return at;
}

// Words, each in a box of its own: { text, x, y, width, height }.
function words({ lines, count }) {
  const placed = lines.map(({ text, x, y, width, height }) => {
    const { strokes, width: natural } = strokeText(text);
    return { strokes, x, y, scaleX: natural ? width / natural : 0, scaleY: height };
  });
  const { points, spacing } = spreadAlong(placed, count);
  return { at: flat(points, count), size: clamp(spacing * 0.27, 1.15, 3.6) };
}

// A number as wide as its digits need, at the left of the box.
function number({ text, width, height, count }) {
  if (count < FEWEST_FOR_DIGITS) {
    const step = Math.min(34, width / Math.max(1, count));
    const at = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      at[i * 3] = step * (i + 0.5);
      at[i * 3 + 1] = height / 2;
    }
    return { at, size: 6 };
  }
  const natural = strokeText(text).width;
  return words({ lines: [{ text, x: 0, y: 0, width: Math.min(width, natural * height * 0.8), height }], count });
}

// One disc for each group, every light the same distance from its neighbours, so the area is the count.
function groups({ slots, members }) {
  const at = new Float32Array(members.length * 3);
  const sizes = new Map();
  members.forEach((group) => sizes.set(group, (sizes.get(group) || 0) + 1));
  const step = slots.reduce((least, slot) => {
    const size = sizes.get(slot.group) || 1;
    return Math.min(least, (Math.min(slot.width, slot.height) / 2 - 6) / Math.sqrt(size));
  }, 40);
  const next = new Map();
  members.forEach((group, i) => {
    const slot = slots.find((item) => item.group === group) || slots[0];
    const place = next.get(group) || 0;
    next.set(group, place + 1);
    const radius = step * Math.sqrt(place + 0.5);
    at[i * 3] = slot.x + slot.width / 2 + Math.cos(place * GOLDEN_ANGLE) * radius;
    at[i * 3 + 1] = slot.y + slot.height / 2 + Math.sin(place * GOLDEN_ANGLE) * radius;
  });
  return { at, size: clamp(step * 0.3, 1.4, 4.2) };
}

// The frame of an open door, and its light falling on the floor in front.
function door({ width, height, count }) {
  const at = new Float32Array(count * 3);
  const frame = Math.round(count * 0.62);
  const floor = height * 0.86;
  const { points } = spreadAlong([{ strokes: [[[0, floor], [0, 0], [width, 0], [width, floor]]] }], frame);
  for (let i = 0; i < count; i += 1) {
    if (i < frame) {
      const inner = i % 3 === 0 ? 7 : 0;
      at[i * 3] = points[i * 2] + (points[i * 2] < width / 2 ? inner : -inner);
      at[i * 3 + 1] = points[i * 2 + 1] + inner;
    } else {
      const depth = Math.sqrt(v(i));
      const half = width * (0.5 + depth * 0.75);
      at[i * 3] = width / 2 + (u(i) - 0.5) * 2 * half;
      at[i * 3 + 1] = floor + depth * (height - floor) * 1.6;
      at[i * 3 + 2] = depth * 120;
    }
  }
  return { at, size: 1.9 };
}

// A wide tilted ring that turns.
function ring({ width, height, count }) {
  const at = new Float32Array(count * 3);
  const radius = Math.min(width, height * 1.5) / 2;
  for (let i = 0; i < count; i += 1) {
    const angle = TAU * u(i);
    const reach = radius * (1 + (v(i) - 0.5) * 0.14);
    at[i * 3] = width / 2 + Math.cos(angle) * reach;
    at[i * 3 + 1] = height / 2 + (v(i * 3 + 1) - 0.5) * 8;
    at[i * 3 + 2] = Math.sin(angle) * reach;
  }
  return { at, size: 1.8, spin: 0.16, tilt: 0.36, cx: width / 2, cy: height / 2 };
}

// A line across the box that rolls like a rope.
function line({ width, height, count }) {
  const at = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    at[i * 3] = ((i + 0.5) / count) * width;
    at[i * 3 + 1] = height / 2 + (v(i) - 0.5) * 3;
  }
  return { at, size: 1.5, roll: Math.min(16, height / 2) };
}

// A line down the box, for the timeline.
function thread({ width, height, count }) {
  const at = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    at[i * 3] = width / 2 + (v(i) - 0.5) * (i % 4 ? 3 : 26);
    at[i * 3 + 1] = ((i + 0.5) / count) * height;
  }
  return { at, size: 1.5 };
}

const FORMATIONS = { name: words, count: number, groups, door, ring, line, thread };

export const FORMATION_IDS = Object.keys(FORMATIONS);

export function buildFormation(kind, box) {
  return FORMATIONS[kind]?.(box) || null;
}

// A shuffle that is the same every time. Neighbouring lights then come from different shelves, so a word
// is written in a mix of colours. `count` lights, each given one place.
export function mixOrder(count) {
  if (count < 3) return Array.from({ length: count }, (_, i) => i);
  const common = (a, b) => (b ? common(b, a % b) : a);
  let step = Math.round(count * 0.382);
  while (common(step, count) !== 1) step += 1;
  return Array.from({ length: count }, (_, i) => (i * step) % count);
}
