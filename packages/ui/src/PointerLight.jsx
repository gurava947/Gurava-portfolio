import { useEffect, useRef } from "react";
import { follow } from "./motion";

// These carry a shine that stands where the mouse is. styles/controls.css draws it.
const SHINY = ".ui-button, .ui-round";
const INTERACTIVE = "a, button, summary, input, select, textarea, label";

// A soft light or a thin ring that trails the mouse. Phones have no pointer to follow, so it never
// shows there. The real cursor always stays visible.
export default function PointerLight({ kind }) {
  const node = useRef(null);

  useEffect(() => {
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches) return undefined;
    const target = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;
    let visible = false;

    const step = (now) => {
      const share = follow(13.4, last ? Math.min(0.05, (now - last) / 1000) : 1 / 60);
      last = now;
      position.x += (target.x - position.x) * share;
      position.y += (target.y - position.y) * share;
      node.current.style.transform = `translate3d(${position.x.toFixed(1)}px, ${position.y.toFixed(1)}px, 0)`;
      const settled = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) < 0.4;
      frame = settled ? 0 : window.requestAnimationFrame(step);
      if (settled) last = 0;
    };
    const onMove = (event) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        visible = true;
        Object.assign(position, target);
        node.current.dataset.visible = "true";
      }
      const shiny = event.target.closest?.(SHINY);
      if (shiny) {
        const box = shiny.getBoundingClientRect();
        shiny.style.setProperty("--shine-x", `${(event.clientX - box.left).toFixed(0)}px`);
        shiny.style.setProperty("--shine-y", `${(event.clientY - box.top).toFixed(0)}px`);
      }
      node.current.dataset.over = String(Boolean(event.target.closest?.(INTERACTIVE)));
      if (!frame) frame = window.requestAnimationFrame(step);
    };
    const onLeave = () => {
      visible = false;
      node.current.dataset.visible = "false";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <span className={`pointer-light is-${kind}`} ref={node} aria-hidden="true"><i /></span>;
}
