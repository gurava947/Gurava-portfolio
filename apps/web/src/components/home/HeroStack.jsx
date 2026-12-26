import "../../styles/hero-stack.css";
import { useEffect, useRef, useState } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";
import { usePointerVars } from "./usePointerVars";

const STEP_MS = 4200;
const SWIPE_PX = 36;

// A full-stack app drawn as five glass trays. Choosing a tray pulls it forward and says how that layer
// was used in a real project. Until someone touches it, it steps through the layers on its own.
// The design settings can also show it as a turning ring or a fanned deck; that is all in the CSS,
// driven by --tray (its place in the list) and --order (how far it is behind the active one).
export default function HeroStack({ layers }) {
  // `turn` counts steps without wrapping, so the ring always turns the short way round.
  const [turn, setTurn] = useState(0);
  const [touched, setTouched] = useState(false);
  const root = useRef(null);
  const swipe = useRef(null);
  const animated = useAnimation("three-d");
  const inView = useInView(root);
  const pointer = usePointerVars();
  const total = layers.length;
  const activeIndex = ((turn % total) + total) % total;
  const active = layers[activeIndex];

  useEffect(() => {
    if (!animated || !inView || touched) return undefined;
    const timer = window.setInterval(() => setTurn((value) => value + 1), STEP_MS);
    return () => window.clearInterval(timer);
  }, [animated, inView, touched]);

  const choose = (index) => {
    setTouched(true);
    setTurn((value) => {
      const current = ((value % total) + total) % total;
      let step = index - current;
      if (step > total / 2) step -= total;
      if (step < -total / 2) step += total;
      return value + step;
    });
  };

  const onPointerDown = (event) => {
    swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) < SWIPE_PX || Math.abs(x) < Math.abs(event.clientY - start.y)) return;
    choose((activeIndex + (x < 0 ? 1 : -1) + total) % total);
  };

  return (
    <div
      className="hero-stack"
      ref={root}
      {...pointer}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { swipe.current = null; }}
      onFocus={() => setTouched(true)}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setTouched(true); }}
    >
      <div className="hero-stack-view">
        <span className="hero-rings" aria-hidden="true"><i /><i /></span>
        <div className="hero-stack-sway">
          <ol className="hero-stack-trays" aria-label="Layers of an app I can build" style={{ "--turn": turn, "--total": total }}>
            {layers.map((layer, index) => (
              <li
                key={layer.id}
                className={`hero-tray${index === activeIndex ? " is-active" : ""}`}
                style={{ "--tray": index, "--order": (index - activeIndex + total) % total }}
              >
                <span className="hero-tray-top" aria-hidden="true" />
                <span className="hero-tray-side" aria-hidden="true" />
                <button
                  type="button"
                  className="hero-tray-front"
                  aria-pressed={index === activeIndex}
                  onClick={() => choose(index)}
                >
                  <span className="hero-tray-label">{layer.label}</span>
                  <span className="hero-tray-tools">{layer.tools.join(", ")}</span>
                  <span className="hero-tray-light" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* Every detail is laid out in the same place and only the active one shows, so the page never
          moves when the layer changes. */}
      <div className="hero-stack-details">
        {layers.map((layer, index) => (
          <p className={`hero-stack-detail${index === activeIndex ? " is-active" : ""}`} key={layer.id}>
            <strong>{layer.label}.</strong> {layer.detail} <span>Used in {layer.project}.</span>
          </p>
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">{touched ? `${active.label}. ${active.detail}` : ""}</p>
    </div>
  );
}
