// The portrait as dots: where they belong on the photo, and how far each one is from there.

const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value, from, to) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// The same numbers on every visit, so a dot never jumps when the picture is drawn again.
function numbers(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// `count` places on the solid part of a picture, closer together where it is bright. x and y go from 0 to 1.
export function sampleDots({ data, width, height }, count) {
  const sums = new Float32Array(width * height);
  let total = 0;
  for (let i = 0; i < sums.length; i += 1) {
    const at = i * 4;
    if (data[at + 3] > 40) {
      const light = (data[at] * 0.3 + data[at + 1] * 0.59 + data[at + 2] * 0.11) / 255;
      total += (0.25 + light) * (data[at + 3] / 255);
    }
    sums[i] = total;
  }
  const size = total ? count : 0;
  const dots = { count: size, x: new Float32Array(size), y: new Float32Array(size), light: new Float32Array(size), order: new Float32Array(size), angle: new Float32Array(size), reach: new Float32Array(size) };
  const next = numbers(947);
  for (let i = 0; i < size; i += 1) {
    const wanted = next() * total;
    let low = 0;
    let high = sums.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sums[middle] > wanted) high = middle;
      else low = middle + 1;
    }
    dots.x[i] = Math.min(0.9999, ((low % width) + next()) / width);
    dots.y[i] = Math.min(0.9999, (Math.floor(low / width) + next()) / height);
    dots.light[i] = (data[low * 4] * 0.3 + data[low * 4 + 1] * 0.59 + data[low * 4 + 2] * 0.11) / 255;
    dots.order[i] = next();
    dots.angle[i] = next() * Math.PI * 2;
    dots.reach[i] = 0.12 + next() * 0.5;
  }
  return dots;
}

// How far one dot has come at time `t`. Those with a low `order` leave first, and all are home at 1.
export function arrival(t, order) {
  const own = clamp((t - order * 0.35) / 0.65);
  return 1 - (1 - own) ** 3;
}

// How much of the photo has left when `gone` of its pixels are scrolled past. On a slow device it stays whole:
// drawing two thousand dots again for each frame of a scroll is what such a phone has no time for.
export const leaveAmount = ({ gone, size, slow }) => (slow ? 0 : clamp(gone / (size * 0.8)));

// `gather` runs once from 0 to 1. `leave` follows the scroll: 0 in place, 1 gone.
// Gives how much of the photo and of the dots to show, and how far apart the dots are.
export function portraitState(gather, leave) {
  const photo = smooth(gather, 0.68, 1) * (1 - smooth(leave, 0, 0.42));
  return {
    photo,
    dots: smooth(gather, 0, 0.12) * (1 - photo) * (1 - smooth(leave, 0.65, 1)),
    spread: gather < 1 ? 1 - gather : smooth(leave, 0.05, 1),
    moving: gather < 1,
  };
}
