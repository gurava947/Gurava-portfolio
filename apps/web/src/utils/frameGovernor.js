// Decides how much detail an animation can afford on the screen it runs on.
//
// It is given the time between frames and learns the screen's own pace from them: 16.7 ms at 60 Hz, 11.1
// at 90, 8.3 at 120, 6.9 at 144. When frames come later than that, it moves to the next `level` (0 is
// full detail). When they have been on time for a while it moves back, but never to a level that has
// already proved too much, so the picture does not swing between two amounts.
//
// Every frame arriving at half the pace can mean two things: the work just misses each beat, or the
// screen has slowed down by itself, as phones do to save power. One short try at the lowest level tells
// which. If the pace stays, it is the screen's own, the detail comes back, and it is remembered.
//
// A page that is too heavy from its first frame never shows the screen's real pace. With `learn` it begins
// at the lowest level, for less than a second, and adds the detail once the pace is known.

const WINDOW = 24;
const WINDOW_WHEN_FAR = 8;
const WARM_UP_MS = 500;
// The change itself costs a frame or two, which say nothing about the new level.
const SKIP_AFTER_CHANGE = 4;
const LATE = 1.2;
const FAR = 2.2;
const ON_TIME = 1.08;
const CLIMB_AFTER_MS = 1200;
// Shorter is not a frame that was shown. Longer is a tab that was hidden.
const SHORTEST_MS = 3.5;
const LONGEST_MS = 250;

const near = (a, b) => Math.abs(a - b) < b * 0.1;

export function createFrameGovernor({ levels, start = 0, learn = false, onChange }) {
  const last = levels - 1;
  const recent = new Float32Array(WINDOW);
  const ownPaces = [];
  let level = learn ? last : start;
  let learning = learn;
  let refreshMs = 1000 / 60;
  let meanMs = 0;
  let lastMs = 0;
  let count = 0;
  let sum = 0;
  let skip = 0;
  let seenMs = 0;
  let goodMs = 0;
  let lateWindows = 0;
  let tooMuch = -1;
  let climbed = false;
  let trial = null;

  const move = (next) => {
    count = 0;
    sum = 0;
    goodMs = 0;
    lateWindows = 0;
    if (next === level) return;
    level = next;
    skip = SKIP_AFTER_CHANGE;
    onChange?.(level);
  };

  const judge = () => {
    const sorted = recent.slice(0, count).sort();
    const quick = sorted[Math.floor(count * 0.2)];
    const steady = sorted[Math.floor(count * 0.8)] < quick * 1.12;
    const windowMs = sum;
    meanMs = sum / count;
    count = 0;
    sum = 0;

    if (learning) {
      learning = false;
      if (quick < refreshMs * 0.9) refreshMs = quick;
      move(start);
      return;
    }
    if (trial) {
      const { from, pace } = trial;
      trial = null;
      if (quick < pace * 0.9) {
        tooMuch = Math.max(tooMuch, from);
      } else {
        ownPaces.push(quick);
        refreshMs = quick;
        move(from);
        return;
      }
    }
    if (quick < refreshMs * 0.9) refreshMs = quick;

    if (meanMs > refreshMs * LATE) {
      goodMs = 0;
      if (climbed) {
        climbed = false;
        tooMuch = Math.max(tooMuch, level);
        move(level + 1);
      } else if (steady && (level === last || ownPaces.some((pace) => near(quick, pace)))) {
        refreshMs = quick;
        lateWindows = 0;
      } else if (steady) {
        trial = { from: level, pace: quick };
        move(last);
      } else {
        lateWindows += 1;
        const far = meanMs > refreshMs * FAR;
        if (level === last || (!far && lateWindows < 2)) return;
        tooMuch = Math.max(tooMuch, level);
        move(level + (far ? Math.ceil((last - level) / 2) : 1));
      }
      return;
    }
    lateWindows = 0;
    climbed = false;
    if (meanMs > refreshMs * ON_TIME) return;
    goodMs += windowMs;
    if (goodMs < CLIMB_AFTER_MS || level === 0 || level - 1 <= tooMuch) return;
    move(level - 1);
    climbed = true;
  };

  return {
    get level() { return level; },
    get refreshMs() { return refreshMs; },
    get meanMs() { return meanMs; },
    get lastMs() { return lastMs; },
    get targetMs() { return refreshMs * LATE; },
    sample(ms) {
      if (ms < SHORTEST_MS || ms > LONGEST_MS) return;
      lastMs = ms;
      // A page that is still loading is slow for reasons of its own.
      seenMs += ms;
      if (seenMs < WARM_UP_MS) return;
      if (skip > 0) {
        skip -= 1;
        return;
      }
      recent[count] = ms;
      count += 1;
      sum += ms;
      if (count === WINDOW || (count === WINDOW_WHEN_FAR && sum / count > refreshMs * FAR)) judge();
    },
    // Hands all the detail back, for somebody who switches the governor off.
    release() {
      learning = false;
      tooMuch = -1;
      trial = null;
      climbed = false;
      move(0);
    },
  };
}
