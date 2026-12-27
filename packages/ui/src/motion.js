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

/* For work nobody waits for. Gives back a way to call it off. */
export function whenIdle(run) {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(run, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 200);
  return () => window.clearTimeout(id);
}

// How much of the way to go in this frame, for something that follows a goal and covers `rate` times the
// remaining distance a second. The path is the same however many frames a second the screen shows.
export const follow = (rate, seconds) => 1 - Math.exp(-rate * seconds);

/* Whether one of the 30 movements in Settings may run now, for code that starts a movement itself. */
export function animates(id) {
  if (typeof document === "undefined" || prefersReducedMotion()) return false;
  const listed = document.documentElement.dataset.anim;
  return listed === undefined || listed.split(" ").includes(id);
}

/* False while React takes over a page that arrived as finished HTML (data-page, startPage.jsx): the visitor
   has been reading it since the first paint, so nothing on it may start from the beginning again. */
export const firstLook = () => Boolean(window.folioReady) || !document.querySelector("[data-page]");

/* A shared duration in milliseconds, at the pace chosen in Settings. The steps are tokens.css's. */
const TIMES = [200, 350, 600, 850];
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
export function duration(step) {
  const pace = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--exp-pace"));
  return TIMES[step - 1] * (pace > 0 ? pace : 1);
}

/* Where `to` has to start so that it seems to come out of `from`: used to slide and to grow. */
export function transformFrom(from, to) {
  if (!from?.width || !to?.width || !to.height) return null;
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}
