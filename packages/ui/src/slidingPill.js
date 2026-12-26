import { useLayoutEffect, useRef } from "react";
import { animates, duration, EASE_OUT, transformFrom } from "./motion";

// One way to show what is chosen, everywhere: a light pill that slides to it. The chosen item carries its
// own pill (::before in controls.css), so it looks right before any script runs and after any resize. When
// the choice changes, the new pill starts where the old one was.
export function useSlidingPill(chosen) {
  const track = useRef(null);
  const last = useRef(null);

  useLayoutEffect(() => {
    const next = track.current?.querySelector('[data-chosen="true"]') || null;
    const from = last.current;
    last.current = next;
    if (!from || !next || from === next || !next.animate || !animates("micro")) return;
    const start = transformFrom(from.getBoundingClientRect(), next.getBoundingClientRect());
    if (!start) return;
    next.animate([{ transform: start }, { transform: "none" }], {
      duration: duration(1),
      easing: EASE_OUT,
      pseudoElement: "::before",
    });
  }, [chosen]);

  return track;
}
