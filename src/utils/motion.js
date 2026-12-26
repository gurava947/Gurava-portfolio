export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  const root = document.documentElement;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    || root?.dataset.reducedMotion === "true"
    || root?.dataset.animation === "none";
}

/* Runs the work right after the browser has painted, so a press is seen before what it starts. */
export function afterNextPaint(run) {
  requestAnimationFrame(() => setTimeout(run));
}

// How much of the way to go in this frame, for something that follows a goal and covers `rate` times the
// remaining distance a second. The path is the same however many frames a second the screen shows.
export const follow = (rate, seconds) => 1 - Math.exp(-rate * seconds);
