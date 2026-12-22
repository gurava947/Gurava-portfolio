// The shapes the particle sculpture morphs between, one per home section. Pure maths, no WebGL.
//
// Every form fills `count` points from low-discrepancy sequences, so the first n points of a buffer
// always describe the whole shape. The engine relies on that when it draws fewer points on a slow device.

const TAU = Math.PI * 2;
const GOLDEN = 0.6180339887498949;
const PLASTIC = 0.7548776662466927;

const u = (i) => (0.5 + i * GOLDEN) % 1;
const v = (i) => (0.5 + i * PLASTIC) % 1;
const w = (i) => (0.5 + i * 0.5698402909980532) % 1;

function onSphere(i, radius) {
  const y = 1 - 2 * v(i);
  const ring = Math.sqrt(Math.max(0, 1 - y * y));
  const angle = TAU * u(i);
  return [Math.cos(angle) * ring * radius, y * radius, Math.sin(angle) * ring * radius];
}

const FORMS = {
  // A shell around a dense centre, crossed by one bright belt.
  core(i) {
    if (i % 5 === 0) return onSphere(i, 1.5 * Math.cbrt(w(i)));
    if (i % 5 === 1) {
      const angle = TAU * u(i);
      const radius = 5 + (v(i) - 0.5) * 0.7;
      return [Math.cos(angle) * radius, Math.sin(angle) * 1.5, Math.sin(angle) * radius];
    }
    return onSphere(i, 3.7);
  },
  // Five plates: the same five layers as the hero stack.
  layers(i) {
    // The plate takes i % 5, so the place on the plate has to come from i / 5. Using i for both lines
    // the points up in stripes.
    const plate = i % 5;
    const j = Math.floor(i / 5);
    const edge = w(j) < 0.34;
    let x = (u(j) - 0.5) * 7;
    let z = (v(j) - 0.5) * 7;
    if (edge) {
      if (j % 2) x = Math.sign(x || 1) * 3.5;
      else z = Math.sign(z || 1) * 3.5;
    }
    return [x, (plate - 2) * 1.55, z];
  },
  // A rolling surface.
  wave(i) {
    const x = (u(i) - 0.5) * 15;
    const z = (v(i) - 0.5) * 9;
    return [x, Math.sin(x * 0.75) * 0.9 + Math.cos(z * 0.9 + x * 0.3) * 0.8, z];
  },
  // A (2, 3) torus knot.
  knot(i) {
    const t = TAU * u(i);
    const ring = 2.7 + Math.cos(3 * t) * 1.15;
    const tube = 0.42;
    const around = TAU * v(i);
    return [
      Math.cos(2 * t) * ring + Math.cos(around) * tube,
      Math.sin(2 * t) * ring + Math.sin(around) * tube,
      Math.sin(3 * t) * 1.5 + Math.sin(around * 2) * tube,
    ];
  },
  // Two strands with rungs.
  helix(i) {
    const t = u(i);
    const y = (t - 0.5) * 10;
    const angle = t * TAU * 2.1;
    if (i % 4 === 0) {
      const rung = Math.round(t * 22) / 22;
      const across = (v(i) - 0.5) * 2;
      const turn = rung * TAU * 2.1;
      return [Math.cos(turn) * 2 * across, (rung - 0.5) * 10, Math.sin(turn) * 2 * across];
    }
    const strand = i % 2 ? Math.PI : 0;
    const wobble = (w(i) - 0.5) * 0.28;
    return [Math.cos(angle + strand) * (2 + wobble), y + wobble, Math.sin(angle + strand) * (2 + wobble)];
  },
  // A small planet with three tilted rings.
  orbit(i) {
    if (i % 3 === 0) return onSphere(i, 1.7);
    const ring = i % 9 < 4 ? 0 : i % 9 < 6 ? 1 : 2;
    const angle = TAU * u(i);
    const radius = 3 + ring * 0.95 + (v(i) - 0.5) * 0.3;
    const tilt = 0.35 + ring * 0.42;
    const side = Math.sin(angle) * radius;
    return [Math.cos(angle) * radius, side * Math.sin(tilt), side * Math.cos(tilt)];
  },
};

export const FORM_IDS = Object.keys(FORMS);

export function fillForm(id, count, target = new Float32Array(count * 3)) {
  const form = FORMS[id] || FORMS.core;
  for (let i = 0; i < count; i += 1) {
    const [x, y, z] = form(i);
    target[i * 3] = x;
    target[i * 3 + 1] = y;
    target[i * 3 + 2] = z;
  }
  return target;
}

// How far one point has travelled at `progress`. Points leave at slightly different times, which is
// what makes a change of form flow instead of snapping. The vertex shader holds the same formula.
export function pointProgress(progress, i) {
  const start = v(i) * 0.45;
  const t = Math.min(1, Math.max(0, (progress - start) / 0.55));
  return t * t * (3 - 2 * t);
}

export const pointDelay = (i) => v(i) * 0.45;
export const pointTone = (i) => w(i);
