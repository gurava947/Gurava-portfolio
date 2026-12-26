import { useEffect } from "react";
import { MOTION_LEVELS } from "../../config/experience";
import { useAnimation } from "../../hooks/useAnimation";
import PointerLight from "@portfolio/ui/PointerLight";

const SPARKS = 12;
// Places where a burst of sparks would get in the way of what the visitor is doing.
const QUIET = "input, textarea, select, iframe, [contenteditable], .settings-page, .settings-dock, dialog";

function burst(x, y, amount) {
  const holder = document.createElement("div");
  holder.className = "sparks";
  holder.setAttribute("aria-hidden", "true");
  holder.style.translate = `${x}px ${y}px`;
  document.body.append(holder);
  const animations = Array.from({ length: SPARKS }, (_, index) => {
    const spark = document.createElement("i");
    spark.dataset.tone = String(index % 3);
    holder.append(spark);
    const angle = (index / SPARKS) * Math.PI * 2 + Math.random() * 0.5;
    const reach = (34 + Math.random() * 46) * amount;
    return spark.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + 14}px) scale(0)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 260, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)", fill: "forwards" }).finished;
  });
  Promise.allSettled(animations).then(() => holder.remove());
}

// Everything that sits behind or above every page: the reading progress bar, the moving colour, the
// film grain, the light on the pointer and the sparks. All of it is decoration.
export default function Backdrop({ experience }) {
  const { amount } = MOTION_LEVELS[experience.motion];
  const hover = useAnimation("hover");
  const progress = useAnimation("progress");
  const gradient = useAnimation("gradient-bg");
  const grain = useAnimation("grain");
  const particle = useAnimation("particle");

  useEffect(() => {
    if (!particle || !Element.prototype.animate) return undefined;
    const onClick = (event) => {
      // A keyboard "click" has no position to burst from.
      if (!event.detail || event.target.closest?.(QUIET)) return;
      burst(event.clientX, event.clientY, amount);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [particle, amount]);

  return (
    <>
      {gradient && experience.light === "pools" && <span className="backdrop-colour" aria-hidden="true"><i /><i /></span>}
      {experience.light === "beam" && <span className="backdrop-beam" aria-hidden="true"><i /><i /></span>}
      {grain && <span className="backdrop-grain" aria-hidden="true" />}
      {progress && <span className="scroll-progress" aria-hidden="true" />}
      {hover && experience.pointer !== "none" && <PointerLight key={experience.pointer} kind={experience.pointer} />}
    </>
  );
}
