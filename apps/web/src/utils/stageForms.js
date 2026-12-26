// Whether the WebGL scene is drawing the page's shapes. The stage says so, and the small canvases that
// stand in for it listen.
let live = false;
const listeners = new Set();

export function setStageForms(next) {
  if (live === next) return;
  live = next;
  listeners.forEach((listener) => listener());
}

export const readStageForms = () => live;

export function subscribeStageForms(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
