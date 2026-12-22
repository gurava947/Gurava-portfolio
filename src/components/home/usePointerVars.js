import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../utils/motion";

// Writes the pointer's position inside an element to --px and --py (-1 to 1) for CSS to use. It skips
// touch input, where there is no hover, and visitors who asked for less motion.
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
      node.style.setProperty("--px", (((clientX - box.left) / box.width) * 2 - 1).toFixed(3));
      node.style.setProperty("--py", (((clientY - box.top) / box.height) * 2 - 1).toFixed(3));
    });
  }, []);

  const onPointerLeave = useCallback((event) => {
    window.cancelAnimationFrame(frame.current);
    event.currentTarget.style.removeProperty("--px");
    event.currentTarget.style.removeProperty("--py");
  }, []);

  return { onPointerMove, onPointerLeave };
}
