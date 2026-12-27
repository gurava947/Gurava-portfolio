// The glass strands: one thread for each project light, with that light at its end. In the hero a cable of
// them comes in from the left and every strand bends up into its place in the name. Round the skill globe
// they close like an iris, and in Contact they fan out into the doorway.
//
// This file is the maths, painter.js draws. One strand is eleven numbers: four points of a curve (start,
// two handles, end), its brightness, its colour and a number that sets its own pace.

export const PER_STRAND = 11;
// How long a strand takes to run from its start to its light.
const GROW_S = 0.9;
const FADE_S = 0.24;

// Every strand, or every second or third one: by how short of time the screen is. On a phone the name is so
// narrow that half of them already fill it. 0 is none.
const PHONE = 768;
export const isNarrow = (width) => width < PHONE;
export const strandsEvery = (level, width) => (isNarrow(width) ? [2, 3] : [1, 2])[level] || 0;

const mix = (a, b, share) => a + (b - a) * share;
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => value * value * (3 - 2 * value);

// How far below the name the cable runs. lights.css keeps this much room free.
export const cableDrop = (height) => Math.min(58, Math.max(30, height * 0.13));

function cable({ out, at, x, y, seed, box, narrow }) {
  const thick = narrow ? 26 : Math.min(22, Math.max(9, box.height * 0.05));
  const level = box.top + box.height + cableDrop(box.height) + (((seed * 7.7) % 1) - 0.5) * thick;
  const from = -70;
  out[at] = from;
  out[at + 1] = level;
  out[at + 2] = mix(from, x, 0.78);
  out[at + 3] = level;
  out[at + 4] = x + (seed - 0.5) * 26;
  out[at + 5] = mix(level, y, 0.22);
}

function iris({ out, at, x, y, box }) {
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const dx = x - cx;
  const dy = y - cy;
  [[1.05, 1.5], [0.62, 1.34], [0.22, 1.12]].forEach(([turn, reach], point) => {
    const cos = Math.cos(turn) * reach;
    const sin = Math.sin(turn) * reach;
    out[at + point * 2] = cx + dx * cos - dy * sin;
    out[at + point * 2 + 1] = cy + dx * sin + dy * cos;
  });
}

function fan({ out, at, x, y, seed, box }) {
  const cx = box.left + box.width / 2 + (seed - 0.5) * 18;
  const foot = box.top + box.height * 1.02;
  out[at] = cx;
  out[at + 1] = foot;
  out[at + 2] = cx;
  out[at + 3] = mix(foot, y, 0.55);
  out[at + 4] = mix(cx, x, 0.8);
  out[at + 5] = y;
}

// `glow` is how bright a strand is at its start and at its light.
// On a phone the cable is short and close to the text, and at full light it is one white bar.
const WAYS = {
  name: { bend: cable, glow: [0.34, 0.07], narrowGlow: [0.04, 0.07] },
  ring: { bend: iris, glow: [0, 0.2] },
  door: { bend: fan, glow: [0.03, 0.16] },
};

export const hasStrands = (kind) => Boolean(WAYS[kind]);

// Leaving the hero, the name comes apart and its lights line up along one slanted thread.
export function leaving(box, header = 76) {
  return smooth(clamp((header - box.top) / (box.height * 0.95 || 1)));
}

export function slant(share, box) {
  return [box.width * mix(-0.04, 1.04, share), box.height * mix(1.02, 0.18, share)];
}

export function createStrands(count) {
  const data = new Float32Array(count * PER_STRAND);
  let kind = "";
  let strength = 0;
  let grow = 0;
  // What is on the screen, so that strands the screen can no longer afford fade instead of vanishing.
  let shown = 1;

  return {
    // Moves on by `elapsed` seconds towards the strands of `next`. True while something is still changing.
    // `every` leaves strands out when the screen has to wait for them; 0 lets go of all of them.
    step(next, elapsed, every = 1) {
      if (every) shown = every;
      const wanted = every && hasStrands(next) ? next : "";
      if (kind !== wanted) {
        strength = Math.max(0, strength - elapsed / FADE_S);
        if (strength > 0) return true;
        kind = wanted;
        grow = 0;
      }
      if (!kind) return false;
      strength = Math.min(1, strength + elapsed / FADE_S);
      grow = Math.min(1, grow + elapsed / GROW_S);
      return grow < 1 || strength < 1;
    },
    build({ spots, box, every = shown, narrow = false, time }) {
      if (!kind || !box || strength <= 0) return null;
      const { bend, glow, narrowGlow = glow } = WAYS[kind];
      const share = every || shown;
      let drawn = 0;
      for (let i = 0; i < count; i += share) {
        if (!spots.placed(i)) continue;
        const at = drawn * PER_STRAND;
        const x = spots.x[i];
        const y = spots.y[i];
        const seed = spots.seed[i];
        bend({ out: data, at, x, y, seed, box, narrow });
        data[at + 6] = x;
        data[at + 7] = y;
        data[at + 8] = strength * Math.sqrt(share);
        data[at + 9] = spots.tone[i];
        data[at + 10] = seed;
        drawn += 1;
      }
      return drawn ? { data, count: drawn, grow, time, glow: narrow ? narrowGlow : glow } : null;
    },
  };
}
