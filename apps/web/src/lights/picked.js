// Which projects the visitor is looking at right now. The Projects page says so while someone searches,
// and the lights write how many there are. `null` means all of them.
let ids = null;
const listeners = new Set();

export function setPicked(next) {
  if (ids === next) return;
  ids = next;
  listeners.forEach((listener) => listener());
}

export const readPicked = () => ids;

export function subscribePicked(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
