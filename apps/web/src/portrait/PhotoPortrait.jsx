import "../styles/portrait.css";
import { useContext, useEffect, useRef } from "react";
import photoUrl from "../assets/profile/guravaiah-kukka.webp?no-inline";
import { CAREER } from "../data/career";
import { ExperienceContext, useAnimation, useInView } from "../hooks/useAnimation";
import { arrival, leaveAmount, portraitState, sampleDots } from "./dots";

const GATHER_MS = 2100;
// The canvas is larger than the photo by this much on each side, so the dots have somewhere to fly.
const ROOM = 0.22;
const SAMPLE = 180;
// Dark to light. Drawing the dots in groups keeps the canvas from changing its colour for every one.
const GROUPS = 4;

// Set while the lights find that this device runs short of time (lights/engine.js). It can change at any moment.
const isSlow = () => document.documentElement.dataset.glass === "flat";

const readColors = () => {
  const style = window.getComputedStyle(document.documentElement);
  return ["--theme-primary", "--theme-secondary", "--theme-text"].map((name) => style.getPropertyValue(name).trim() || "#fff");
};

function dotsOf(photo, count) {
  const small = document.createElement("canvas");
  small.width = SAMPLE;
  small.height = SAMPLE;
  const context = small.getContext("2d", { willReadFrequently: true });
  context.drawImage(photo, 0, 0, SAMPLE, SAMPLE);
  return sampleDots(context.getImageData(0, 0, SAMPLE, SAMPLE), count);
}

// The photo of the owner. Dots fly in and become it, and it falls apart into dots again as it is scrolled
// away. Once it stands there nothing is drawn until the page moves, so it costs a phone nothing. A visitor
// who wants less motion, or chose the plain photo in Settings, gets it at once.
export default function PhotoPortrait({ className = "", count = 2400 }) {
  const canvasRef = useRef(null);
  const gathered = useRef(0);
  const { portrait } = useContext(ExperienceContext);
  const animated = useAnimation("particle") && portrait === "dots";
  const inView = useInView(canvasRef, "15%");

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext?.("2d");
    if (!context || !inView) return undefined;
    const slow = isSlow();
    const photo = new Image();
    let dots = null;
    let colors = [];
    let frame = 0;
    let last = 0;
    let place = { top: 0, size: 1 };
    let stopped = false;
    let whole = false;

    const measure = () => {
      const box = canvas.parentElement.getBoundingClientRect();
      place = { top: box.top + window.scrollY, size: box.width || 1 };
      const ratio = Math.min(slow ? 1.25 : 2, window.devicePixelRatio || 1);
      const side = Math.round(place.size * (1 + ROOM * 2) * ratio);
      if (canvas.width !== side) {
        canvas.width = side;
        canvas.height = side;
      }
    };

    const draw = (now) => {
      frame = 0;
      const delta = last ? Math.min(50, now - last) : 16;
      last = now;
      if (animated) gathered.current = Math.min(1, gathered.current + delta / GATHER_MS);
      else gathered.current = 1;
      const leave = animated ? leaveAmount({ gone: window.scrollY - place.top + window.innerHeight * 0.14, size: place.size, slow: isSlow() }) : 0;
      const state = portraitState(gathered.current, leave);
      const side = canvas.width;
      const size = side / (1 + ROOM * 2);
      const edge = size * ROOM;
      context.clearRect(0, 0, side, side);
      if (state.photo > 0) {
        context.globalAlpha = state.photo;
        context.drawImage(photo, edge, edge, size, size);
      }
      if (state.dots > 0) {
        const dot = Math.max(1, size / 260);
        for (let group = 0; group < GROUPS; group += 1) {
          context.globalAlpha = state.dots * (0.45 + (group / (GROUPS - 1)) * 0.55);
          context.fillStyle = colors[Math.min(2, group)];
          for (let i = 0; i < dots.count; i += 1) {
            if (Math.min(GROUPS - 1, Math.floor(dots.light[i] * GROUPS * 1.5)) !== group) continue;
            const away = state.moving ? 1 - arrival(gathered.current, dots.order[i]) : state.spread * (0.35 + dots.order[i] * 0.65);
            const turn = dots.angle[i] + away * 1.8;
            const x = dots.x[i] + Math.cos(turn) * dots.reach[i] * away;
            const y = dots.y[i] + Math.sin(turn) * dots.reach[i] * away;
            const wide = dot * (0.8 + dots.light[i] * 1.5);
            context.fillRect(edge + x * size, edge + y * size, wide, wide);
          }
        }
      }
      context.globalAlpha = 1;
      whole = state.photo === 1;
      if (state.moving) frame = window.requestAnimationFrame(draw);
      else last = 0;
    };
    const redraw = () => {
      if (dots && !frame) frame = window.requestAnimationFrame(draw);
    };
    const onScroll = () => {
      if (!whole || !isSlow()) redraw();
    };
    const onSize = () => {
      measure();
      redraw();
    };

    photo.src = photoUrl;
    photo.decode().then(() => {
      if (stopped) return;
      dots = dotsOf(photo, slow ? Math.round(count / 2) : count);
      colors = readColors();
      onSize();
    }).catch((error) => {
      if (!stopped) console.error("The portrait could not be loaded.", error);
    });

    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onSize);
    resize?.observe(document.body);
    if (animated) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      resize?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [animated, inView, count]);

  return (
    <span className={`photo-portrait ${className}`.trim()}>
      <canvas ref={canvasRef} role="img" aria-label={`Photo of ${CAREER.name}`} />
    </span>
  );
}
