import { useEffect, useRef, useSyncExternalStore } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";
import { FORM_RADIUS, fillForm, isFacing, pointProgress, pointTone } from "../../three/forms";
import { readStageForms, subscribeStageForms } from "../../utils/stageForms";

const MORPH_MS = 1500;
const REACH = 0.24;
const MAX_RATIO = 2;
// Far to near. Drawing in four brightness steps, in two colours each, keeps the canvas from changing
// state for every point.
const DEPTH_ALPHA = [0.2, 0.42, 0.7, 1];

const readColors = () => {
  const style = window.getComputedStyle(document.documentElement);
  return ["--theme-text", "--theme-primary"].map((name) => style.getPropertyValue(name).trim() || "#ffffff");
};

// One of the 3D shapes, drawn with plain canvas. It is on the page from the first paint and on devices
// without WebGL. Once the WebGL scene is running, that draws the same shape in the same place and this
// one fades out and stops.
export default function ParticleForm({ form, count = 1100 }) {
  const canvasRef = useRef(null);
  const model = useRef(null);
  const animated = useAnimation("webgl");
  const morphs = useAnimation("morph");
  const inView = useInView(canvasRef);
  const replaced = useSyncExternalStore(subscribeStageForms, readStageForms, () => false);

  useEffect(() => {
    const current = model.current;
    if (!current) {
      const from = fillForm(form, count);
      model.current = { form, from, to: Float32Array.from(from), mix: 1, yaw: 0.35, tone: Array.from({ length: count }, (_, i) => pointTone(i)) };
      return;
    }
    if (current.form === form) return;
    for (let i = 0; i < count; i += 1) {
      const t = pointProgress(current.mix, i);
      for (let axis = i * 3; axis < i * 3 + 3; axis += 1) current.from[axis] += (current.to[axis] - current.from[axis]) * t;
    }
    fillForm(form, count, current.to);
    current.form = form;
    current.mix = morphs && animated ? 0 : 1;
  }, [form, count, morphs, animated]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext?.("2d");
    if (!context || replaced) return undefined;
    let frame = 0;
    let last = 0;
    let sinceColors = Infinity;
    let colors = [];
    const pointer = { x: 9, y: 9 };
    // Reused by every frame, so the browser never has to stop and clear old ones away.
    const lefts = new Float32Array(count);
    const tops = new Float32Array(count);
    const sizes = new Float32Array(count);
    const groups = new Uint8Array(count);

    const draw = (now) => {
      const state = model.current;
      const delta = last ? Math.min(60, now - last) : 16;
      last = now;
      sinceColors += delta;
      if (sinceColors > 900) {
        colors = readColors();
        sinceColors = 0;
      }
      const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (!width || !height) return;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      state.mix = Math.min(1, state.mix + delta / MORPH_MS);
      if (isFacing(state.form)) {
        const target = Math.round(state.yaw / (Math.PI * 2)) * Math.PI * 2 + Math.sin(now / 2000) * 0.42;
        state.yaw += (target - state.yaw) * Math.min(1, delta / 320);
      } else state.yaw += delta * 0.00022;

      const cos = Math.cos(state.yaw);
      const sin = Math.sin(state.yaw);
      const tilt = isFacing(state.form) ? 0.12 : 0.32;
      const tiltCos = Math.cos(tilt);
      const tiltSin = Math.sin(tilt);
      const unit = Math.min(width, height) / (FORM_RADIUS * 2);
      for (let i = 0; i < count; i += 1) {
        const t = pointProgress(state.mix, i);
        const at = i * 3;
        const px = state.from[at] + (state.to[at] - state.from[at]) * t;
        const py = state.from[at + 1] + (state.to[at + 1] - state.from[at + 1]) * t;
        const pz = state.from[at + 2] + (state.to[at + 2] - state.from[at + 2]) * t;
        const x = px * cos + pz * sin;
        const flat = pz * cos - px * sin;
        const y = py * tiltCos - flat * tiltSin;
        const z = py * tiltSin + flat * tiltCos;
        const near = 15 / (15 - z);
        let left = (x * near * unit) / width + 0.5;
        let top = 0.5 - (y * near * unit) / height;
        const dx = left - pointer.x;
        const dy = top - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < REACH) {
          const push = ((1 - distance / REACH) ** 2 * 0.12) / (distance || 1);
          left += dx * push;
          top += dy * push;
        }
        const depth = Math.min(3, Math.max(0, Math.floor(((z + FORM_RADIUS) / (FORM_RADIUS * 2)) * 4)));
        lefts[i] = left * width;
        tops[i] = top * height;
        sizes[i] = (0.8 + state.tone[i]) * near * ratio;
        groups[i] = depth * 2 + (state.tone[i] > 0.55 ? 1 : 0);
      }
      context.clearRect(0, 0, width, height);
      for (let group = 0; group < DEPTH_ALPHA.length * 2; group += 1) {
        context.globalAlpha = DEPTH_ALPHA[group >> 1];
        context.fillStyle = colors[group % 2];
        for (let i = 0; i < count; i += 1) {
          if (groups[i] === group) context.fillRect(lefts[i], tops[i], sizes[i], sizes[i]);
        }
      }
    };

    if (!animated) {
      // Still, but complete: redrawn only when its size or the theme changes.
      const redraw = () => {
        model.current.mix = 1;
        model.current.yaw = isFacing(model.current.form) ? 0.3 : 0.5;
        sinceColors = Infinity;
        draw(performance.now());
      };
      redraw();
      const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(redraw);
      resize?.observe(canvas);
      const theme = new MutationObserver(redraw);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
      return () => {
        resize?.disconnect();
        theme.disconnect();
      };
    }
    if (!inView) return undefined;

    const loop = (now) => {
      frame = window.requestAnimationFrame(loop);
      draw(now);
    };
    const onPointer = (event) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - box.left) / box.width;
      pointer.y = (event.clientY - box.top) / box.height;
    };
    const onPointerEnd = () => {
      pointer.x = 9;
      pointer.y = 9;
    };
    // A finger that has lifted is no longer pointing at anything.
    const onLift = (event) => {
      if (event.pointerType === "touch") onPointerEnd();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    window.addEventListener("pointerup", onLift, { passive: true });
    frame = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("pointerup", onLift);
    };
  }, [animated, inView, replaced, count, form]);

  return <canvas ref={canvasRef} className="particle-form" data-replaced={replaced || undefined} aria-hidden="true" />;
}
