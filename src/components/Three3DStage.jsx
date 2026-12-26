import "../styles/three-3d-stage.css";
import { useEffect, useRef, useState } from "react";
import { isThree3dActive, normalizeThree3d } from "../config/three3d";
import { setStageForms } from "../utils/stageForms";

/* The band, measured from the viewport middle, that decides which surface the stage is serving. Two
   45% insets leave a narrow strip across the centre of the screen: the surface crossing it is the one
   the reader is actually looking at, and the two surfaces either side of a boundary cannot both claim
   it, which is what makes the modulation settle instead of flicker while scrolling. */
const SURFACE_ROOT_MARGIN = "-45% 0px -45% 0px";
const SURFACE_RESCAN_MS = 400;

/* The first sign that somebody is using the page. The site-level stage waits for one, so the engine's
   150KB never competes with the first paint. */
const FIRST_USE_EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
const QUIET_MS = 900;

function useFirstUse(waiting) {
  const [used, setUsed] = useState(!waiting);
  useEffect(() => {
    if (used) return undefined;
    // Data saver on, or a device with very little memory: the page is complete without the stage.
    if (navigator.connection?.saveData || navigator.deviceMemory < 2) return undefined;
    /* Starting the engine is the longest piece of work on the page. It waits for a pause, so the tap or
       the scroll that woke it is answered first. The project lights draw the shapes until then. */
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

/* The React host for the 3D stage.

   Its whole job is to keep the engine out of the page until a style is asked for. While the setting
   is `off` this renders nothing at all — no canvas, no effect, and crucially no `import()` — so the
   Three.js/GSAP chunk is never requested and the flat design is untouched. */
export default function Three3DStage({
  settings,
  projects = [],
  palette,
  reducedMotion = false,
  onStats,
  fallback = null,
  className = "",
  observeSurfaces = false,
  surface = null,
  waitForUse = false,
  form = "auto",
  restBetween = false,
}) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [unsupported, setUnsupported] = useState(false);
  /* Bumped when the engine has actually arrived, so the effects that need a live stage — surface
     observation and the stats poll — can wait for it instead of racing the dynamic import. */
  const [readyAt, setReadyAt] = useState(0);
  const normalized = normalizeThree3d(settings);
  const used = useFirstUse(waitForUse);
  const active = normalized.style !== "off" && used;
  const latest = useRef(null);
  latest.current = { settings: normalized, projects, palette, reducedMotion, onStats, form, restBetween };

  /* The engine compares its own settings, so it is driven by the values rather than by prop
     identity: the App passes a freshly built palette object on every render, and reacting to that
     would push a redundant update — and one more composited frame while paused — through the stage. */
  const revision = JSON.stringify([
    normalized,
    palette || null,
    reducedMotion,
    projects.length,
  ]);

  useEffect(() => {
    if (!active || unsupported) return undefined;
    let cancelled = false;
    let stage = null;

    import("../three/stage3d")
      // Reading the engine in and building the scene are two long steps, so input can get in between.
      .then((engine) => new Promise((resolve) => { window.setTimeout(resolve, 0, engine); }))
      .then((engine) => {
        if (cancelled) return;
        stage = engine.createThree3DStage({
          canvas: canvasRef.current,
          projects: latest.current.projects,
          palette: latest.current.palette,
          settings: latest.current.settings,
          reducedMotion: latest.current.reducedMotion,
          ...(latest.current.form === "auto" ? {} : { form: latest.current.form }),
        });
        if (!stage) {
          setUnsupported(true);
          return;
        }
        stageRef.current = stage;
        setReadyAt((value) => value + 1);
        latest.current.onStats?.(stage.getStats());
      })
      .catch(() => {
        if (!cancelled) setUnsupported(true);
      });

    return () => {
      cancelled = true;
      stage?.dispose();
      if (stageRef.current === stage) stageRef.current = null;
    };
  }, [active, unsupported]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const current = latest.current;
    stage.update(current.settings, {
      palette: current.palette,
      reducedMotion: current.reducedMotion,
      ...(current.projects.length ? { projects: current.projects } : {}),
    });
    current.onStats?.(stage.getStats());
  }, [active, revision]);

  /* Which surface of the page the stage should be serving. Only the site-level instance does this —
     the studio preview has no page around it, and observing the document from inside a dialog would
     make the preview answer to whatever happens to be behind the overlay.

     Observed, not measured on scroll, for the same reason the studio's section chips are: a handler
     on scroll runs layout on every frame of a flick. The scan re-runs when the DOM changes because
     the surfaces are not all present at mount — the catalogue paints after first frame and a route
     swap replaces the region wholesale — and the debounce keeps a busy paint from re-attaching the
     observer once per inserted node. */
  useEffect(() => {
    if (!active || unsupported || !observeSurfaces || !readyAt) return undefined;
    if (typeof IntersectionObserver === "undefined") return undefined;
    let observer = null;
    let timer = 0;
    const inView = new Set();

    const apply = (entries) => {
      let chosen = null;
      let deepest = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.intersectionRatio < deepest) return;
        deepest = entry.intersectionRatio;
        chosen = entry.target;
      });
      // Scrolling back up reports only the section that left. The one still there takes over.
      if (!chosen) chosen = [...inView].filter((node) => node.isConnected).at(-1);
      if (!chosen) return;
      const surfaceId = chosen.dataset.three3dSurface;
      const chosenForm = latest.current.form === "auto" ? chosen.dataset.three3dForm : latest.current.form;
      stageRef.current?.setSurface(surfaceId);
      const slot = chosen.closest("section")?.querySelector("[data-three3d-anchor]") || null;
      const place = surfaceId === "hero" ? "hero" : latest.current.restBetween ? "rest" : "page";
      if (chosenForm) stageRef.current?.setForm?.(chosenForm, place, slot);
    };

    const attach = () => {
      if (!stageRef.current) return;
      const nodes = Array.from(document.querySelectorAll("[data-three3d-surface]"));
      if (!nodes.length) return;
      observer?.disconnect();
      inView.clear();
      observer = new IntersectionObserver(apply, { rootMargin: SURFACE_ROOT_MARGIN, threshold: [0, 0.5, 1] });
      nodes.forEach((node) => observer.observe(node));
    };

    const rescan = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(attach, SURFACE_RESCAN_MS);
    };

    attach();
    const mutations = typeof MutationObserver === "undefined"
      ? null
      : new MutationObserver(rescan);
    mutations?.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      mutations?.disconnect();
      observer?.disconnect();
    };
  }, [active, unsupported, observeSurfaces, readyAt, form]);

  // The page draws its own small version of a shape until this one is on screen (ParticleForm.jsx).
  const drawsForms = active && !unsupported && observeSurfaces && readyAt > 0 && normalized.style === "sculpture";
  useEffect(() => {
    if (!drawsForms) return undefined;
    setStageForms(true);
    return () => setStageForms(false);
  }, [drawsForms]);

  /* A stage that is not watching the page still has to be told which surface it is modelling — the
     studio preview asks for the landing profile, so the presence dials show the visitor what they are
     actually setting rather than the sparse fallback every undeclared route gets. */
  useEffect(() => {
    if (!active || unsupported || !readyAt || observeSurfaces || !surface) return;
    stageRef.current?.setSurface(surface);
  }, [active, unsupported, readyAt, observeSurfaces, surface]);

  /* The governor decides once a second, from a window of frames, so a panel that wants to show what
     it decided polls at the same rate rather than on every frame. Nothing runs unless a listener was
     handed in: the site-level stage passes none, so the visitor who never opened the studio pays
     nothing for this. */
  useEffect(() => {
    if (!active || unsupported || !readyAt || !onStats) return undefined;
    const interval = window.setInterval(() => {
      const stage = stageRef.current;
      if (stage) latest.current.onStats?.(stage.getStats());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [active, unsupported, readyAt, onStats]);

  if (!active) return null;
  if (unsupported) return fallback;

  return (
    <div className={`three-3d-stage${className ? ` ${className}` : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className="three-3d-canvas" />
      {normalized.scrim && <span className="three-3d-scrim" />}
    </div>
  );
}
