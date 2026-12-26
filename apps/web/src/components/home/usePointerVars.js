import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "@portfolio/ui/motion";

const PROPERTIES = ["--px", "--py", "--pd"];

// Writes the pointer's position inside an element to --px and --py (-1 to 1), and its distance from
// the middle to --pd (0 to 1), for CSS to use. It skips touch input, where there is no hover, and
// visitors who asked for less motion.
export function usePointerVars() {
  const frame = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  const onPointerMove = useCallback((event) => {
    if (event.pointerType === "touch" || prefersReducedMotion()) return;
    const node = event.currentTarget;
    const { clientX, clientY } = event;
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => {
      const box = node.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = ((clientX - box.left) / box.width) * 2 - 1;
      const y = ((clientY - box.top) / box.height) * 2 - 1;
      node.style.setProperty("--px", x.toFixed(3));
      node.style.setProperty("--py", y.toFixed(3));
      node.style.setProperty("--pd", Math.min(1, Math.hypot(x, y)).toFixed(3));
    });
  }, []);

  const onPointerLeave = useCallback((event) => {
    window.cancelAnimationFrame(frame.current);
    PROPERTIES.forEach((name) => event.currentTarget.style.removeProperty(name));
  }, []);

  return { onPointerMove, onPointerLeave };
}
