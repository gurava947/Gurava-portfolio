import { useEffect, useState } from "react";

// The 3D scene waits for the first sign that somebody is using the page, so its 150KB never competes
// with the first paint.
const FIRST_USE_EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
const QUIET_MS = 900;

export function useFirstUse() {
  const [used, setUsed] = useState(false);
  useEffect(() => {
    if (used) return undefined;
    // Data saver on, or a device with very little memory: the page is complete without the scene.
    if (navigator.connection?.saveData || navigator.deviceMemory < 2) return undefined;
    // Starting the engine is the longest piece of work on the page. It waits for a pause, so the tap or
    // the scroll that woke it is answered first. The project lights draw the shapes until then.
    let pause = 0;
    let idle = 0;
    const start = () => setUsed(true);
    const whenQuiet = () => {
      window.clearTimeout(pause);
      window.cancelIdleCallback?.(idle);
      pause = window.setTimeout(() => {
        if (window.requestIdleCallback) idle = window.requestIdleCallback(start, { timeout: 2000 });
        else start();
      }, QUIET_MS);
    };
    FIRST_USE_EVENTS.forEach((name) => window.addEventListener(name, whenQuiet, { passive: true }));
    return () => {
      window.clearTimeout(pause);
      window.cancelIdleCallback?.(idle);
      FIRST_USE_EVENTS.forEach((name) => window.removeEventListener(name, whenQuiet));
    };
  }, [used]);
  return used;
}
