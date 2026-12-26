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

// A point on a line drawn as [x, y] corners. `t` runs 0 to 1 along its whole length.
function alongLine(corners, t) {
  const lengths = corners.slice(1).map(([x, y], index) => Math.hypot(x - corners[index][0], y - corners[index][1]));
  let left = t * lengths.reduce((sum, length) => sum + length, 0);
  let index = 0;
  while (index < lengths.length - 1 && left > lengths[index]) {
    left -= lengths[index];
    index += 1;
  }
  const share = Math.min(1, left / lengths[index]);
  const [fromX, fromY] = corners[index];
  const [toX, toY] = corners[index + 1];
  return [fromX + (toX - fromX) * share, fromY + (toY - fromY) * share];
}

// Gives a flat drawing a thickness, so it still reads as an object when it turns.
const thicken = ([x, y], i, width, depth) => [x + (w(i) - 0.5) * width, y + (v(i) - 0.5) * width, (((i * 0.37) % 1) - 0.5) * depth];

const BRACKETS = [
  [[-2.5, 2.2], [-4.4, 0], [-2.5, -2.2]],
  [[2.5, 2.2], [4.4, 0], [2.5, -2.2]],
  [[0.95, 2.7], [-0.95, -2.7]],
];
const BUBBLE = [[-3.6, 2.6], [3.6, 2.6], [3.6, -1.4], [-0.6, -1.4], [-2.2, -3], [-2.2, -1.4], [-3.6, -1.4], [-3.6, 2.6]];
const CHART_BARS = [1.6, 2.7, 3.7, 5.2];
const CHART_LINE = [[-4, -0.6], [-1.6, 1], [0.4, 0.6], [3.4, 3.5]];

const FORMS = {
  // A hollow ball with a little dust inside. The hero's shape.
  sphere(i) {
    return onSphere(i, i % 8 === 0 ? 3.9 * Math.cbrt(w(i)) : 3.75 + w(i) * 0.3);
  },
  // One thin ring standing upright, with a trail of dust. The hero's shape behind a written name.
  halo(i) {
    const angle = TAU * u(i);
    const loose = i % 6 === 0;
    const radius = 4.1 + (v(i) - 0.5) * (loose ? 1.7 : 0.14);
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, (w(i) - 0.5) * (loose ? 1.6 : 0.2)];
  },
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
  // Code brackets with a slash: </>.
  brackets(i) {
    const j = Math.floor(i / 3);
    return thicken(alongLine(BRACKETS[i % 3], u(j)), j, 0.46, 1.3).map((value) => value * 0.92);
  },
  // A cube, brightest along its edges.
  cube(i) {
    const j = Math.floor(i / 3);
    const half = 2.6;
    const point = [(u(j) - 0.5) * 2 * half, (v(j) - 0.5) * 2 * half, (w(j) - 0.5) * 2 * half];
    const axis = i % 3;
    const side = (value) => (value < 0 ? -half : half);
    point[(axis + 1) % 3] = side(point[(axis + 1) % 3]);
    if (j % 3) point[(axis + 2) % 3] = side(point[(axis + 2) % 3]) + (((j * 0.37) % 1) - 0.5) * 0.3;
    return point;
  },
  // A chat bubble with three dots.
  bubble(i) {
    const j = Math.floor(i / 4);
    if (i % 4) return thicken(alongLine(BUBBLE, u(Math.floor(i / 4) * 3 + (i % 4))), i, 0.34, 1.2);
    const angle = TAU * u(j);
    const radius = 0.52 * Math.sqrt(v(j));
    return [((j % 3) - 1) * 1.8 + Math.cos(angle) * radius, 0.6 + Math.sin(angle) * radius, (w(j) - 0.5) * 1.2];
  },
  // Three stacked drums, the usual drawing of a database.
  database(i) {
    const j = Math.floor(i / 3);
    const angle = TAU * u(j);
    const middle = ((i % 3) - 1) * 2.05;
    const part = j % 5;
    if (part === 0) {
      const radius = 2.7 * Math.sqrt(v(j));
      return [Math.cos(angle) * radius, middle + 0.75, Math.sin(angle) * radius];
    }
    const y = part < 3 ? 0.75 : part === 3 ? -0.75 : (v(j) - 0.5) * 1.5;
    return [Math.cos(angle) * 2.7, middle + y, Math.sin(angle) * 2.7];
  },
  // The endless loop of build, test and release.
  infinity(i) {
    const t = TAU * u(i);
    const scale = 3.9 / (1 + Math.sin(t) ** 2);
    const around = TAU * v(i);
    const tube = 0.5;
    return [
      Math.cos(t) * scale + Math.cos(around) * tube * 0.5,
      Math.sin(t) * Math.cos(t) * scale * 1.25 + Math.sin(around) * tube,
      Math.sin(t) * 0.9 + Math.cos(around) * tube,
    ];
  },
  // Four rising bars under a line that climbs over them.
  chart(i) {
    const j = Math.floor(i / 5);
    if (i % 5 === 4) return thicken(alongLine(CHART_LINE, u(j)), j, 0.26, 0.5);
    const bar = i % 5;
    const height = CHART_BARS[bar];
    const point = [(u(j) - 0.5) * 1.3, v(j) * height, (w(j) - 0.5) * 1.3];
    if (j % 3 === 0) point[0] = Math.sign(point[0] || 1) * 0.65;
    else if (j % 3 === 1) point[2] = Math.sign(point[2] || 1) * 0.65;
    else point[1] = height;
    return [(bar - 1.5) * 2 + point[0], point[1] - 3.4, point[2]];
  },
  // A net of straight threads, twisted until it is narrow in the middle.
  hourglass(i) {
    const threads = 28;
    const angle = (TAU * (i % threads)) / threads;
    const along = v(i);
    const twist = i % 2 ? 2.2 : -2.2;
    const [low, high] = [angle - twist / 2, angle + twist / 2];
    return [
      (Math.cos(low) * (1 - along) + Math.cos(high) * along) * 3.3,
      (along - 0.5) * 8.2,
      (Math.sin(low) * (1 - along) + Math.sin(high) * along) * 3.3,
    ];
  },
  // A wide band that runs across and turns over once in the middle.
  loop(i) {
    const along = u(i);
    const turn = TAU * Math.min(1, Math.max(0, (along - 0.22) / 0.56));
    const [x, y] = [(along - 0.5) * 7.6 - Math.sin(turn) * 1.5, (1 - Math.cos(turn)) * 1.9 - 1.9];
    return [x, y, (v(i) - 0.5) * 2.6 + (along - 0.5) * 3];
  },
  // A sheet of crossing threads, pulled into a curve like a net in the wind.
  net(i) {
    const threads = 22;
    const across = i % 2 === 0;
    const thread = ((Math.floor(i / 2) % threads) + 0.5) / threads;
    const [s, t] = across ? [u(i), thread] : [thread, u(i)];
    const x = (s - 0.5) * 9;
    const y = (t - 0.5) * 6.4;
    return [x, y + Math.sin(s * TAU * 0.8) * 0.9, Math.cos((s - 0.5) * Math.PI) * 2.4 + Math.sin(t * TAU * 0.9 + s * 3) * 0.7 - 1.4];
  },
  // Rings spreading over still water, highest near the middle.
  water(i) {
    const radius = 5.2 * Math.sqrt(0.02 + 0.98 * v(i));
    const angle = TAU * u(i);
    const height = Math.cos(radius * 3.4) * 0.95 * Math.exp(-radius * 0.28);
    return [Math.cos(angle) * radius, height, Math.sin(angle) * radius];
  },
};

export const FORM_IDS = Object.keys(FORMS);

// Drawings with a front. They sway towards the reader; everything else can turn all the way round.
const FACING = new Set(["brackets", "bubble", "infinity", "chart", "halo", "net"]);
export const isFacing = (id) => FACING.has(id);

// Half the height of the tallest form. Whoever draws one scales it to fit from this.
export const FORM_RADIUS = 4.4;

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
