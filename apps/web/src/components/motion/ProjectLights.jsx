import "../../styles/lights.css";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { MOTION_LEVELS } from "../../config/experience";
import { useAnimation } from "../../hooks/useAnimation";
import { readPicked, subscribePicked } from "../../lights/picked";

// A tap on one of these already does something.
const TAKEN = "a, button, input, select, textarea, label, summary, iframe, canvas, dialog, [role=\"option\"], [contenteditable]";
const LABEL_MS = 6000;

function readColors() {
  const root = document.documentElement;
  const style = window.getComputedStyle(root);
  const color = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  return {
    dark: root.dataset.theme !== "light",
    tones: [color("--theme-primary", "#9a92ff"), color("--theme-secondary", "#c8ccff"), color("--theme-accent", "#6f9bff")],
  };
}

const whenIdle = (task) => {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(task, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 200);
  return () => window.clearTimeout(id);
};

// One light for every project, behind every page. Elements with a data-lights attribute give them a
// formation: the name in the hero, the shelves, the door in Contact, the number of search results. The
// same projects are listed as ordinary links on /projects, so nothing here is the only way to anything.
export default function ProjectLights({ projects, palette, experience, page, onOpen }) {
  const running = useAnimation("particle");
  const strands = experience.strands === "on";
  const canvasRef = useRef(null);
  const engine = useRef(null);
  const [label, setLabel] = useState(null);
  const { amount } = MOTION_LEVELS[experience.motion];
  const pace = 100 / experience.speed;
  const wanted = experience.lights === "pages" || (experience.lights === "home" && page === "/");
  const on = running && wanted && projects.length > 0;

  useEffect(() => {
    if (!on) return undefined;
    let cancelled = false;
    let stopWatching = null;
    const cancelIdle = whenIdle(() => {
      import("../../lights/engine").then(({ createLights }) => {
        if (cancelled) return;
        engine.current = createLights({
          canvas: canvasRef.current,
          projects,
          readColors,
          picked: readPicked,
          amount,
          pace,
          strands,
          onHover: (found) => setLabel(found && { ...found, hovering: true }),
        });
        stopWatching = subscribePicked(() => engine.current?.refresh());
      });
    });
    return () => {
      cancelled = true;
      cancelIdle();
      stopWatching?.();
      engine.current?.dispose();
      engine.current = null;
      setLabel(null);
    };
  }, [on, projects, amount, pace, strands]);

  useEffect(() => {
    engine.current?.recolor();
  }, [palette]);

  useEffect(() => {
    setLabel(null);
    engine.current?.refresh();
  }, [page]);

  const pick = useEffectEvent((event) => {
    if (!engine.current || !event.detail || event.target.closest?.(TAKEN)) return;
    const found = engine.current.tap(event.clientX, event.clientY);
    if (!found) {
      setLabel(null);
      return;
    }
    // A mouse has already seen the title. A finger covers it, so the first tap shows it.
    if (event.pointerType === "mouse") onOpen(null, found.project.route);
    else setLabel(found);
  });

  useEffect(() => {
    if (!on) return undefined;
    const onClick = (event) => pick(event);
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [on]);

  useEffect(() => {
    if (!label || label.hovering) return undefined;
    const timer = window.setTimeout(() => setLabel(null), LABEL_MS);
    const close = () => setLabel(null);
    window.addEventListener("scroll", close, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", close);
    };
  }, [label]);

  if (!on) return null;
  return (
    <>
      <canvas className="project-lights" ref={canvasRef} aria-hidden="true" />
      {label && (
        <a
          className={`light-label${label.hovering ? " is-hovering" : ""}`}
          href={label.project.route}
          style={{ "--x": `${label.x}px`, "--y": `${label.y}px` }}
          onClick={(event) => {
            setLabel(null);
            onOpen(event, label.project.route);
          }}
          aria-hidden={label.hovering || undefined}
          tabIndex={label.hovering ? -1 : undefined}
        >
          {label.project.title}
          <small>{label.project.collectionLabel}</small>
        </a>
      )}
    </>
  );
}
