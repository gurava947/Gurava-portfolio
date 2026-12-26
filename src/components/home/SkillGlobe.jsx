import { useEffect, useMemo, useRef } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const IDLE_SPIN = 0.0024;
const START = { yaw: 0.5, pitch: -0.25 };

// Evenly spaced points on a sphere.
function place(index, total) {
  const y = 1 - (2 * (index + 0.5)) / total;
  const ring = Math.sqrt(1 - y * y);
  const angle = index * GOLDEN_ANGLE;
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
}

// Every skill on a globe that turns by itself and can be dragged. Plain HTML words, no canvas. The
// cards beside it hold the same skills as text, so this one is hidden from screen readers.
export default function SkillGlobe({ groups, activeGroup, onPick }) {
  const root = useRef(null);
  const animated = useAnimation("three-d");
  const inView = useInView(root);
  const motion = useRef({ ...START, spin: IDLE_SPIN, tilt: 0, drag: null });

  const words = useMemo(() => {
    const all = groups.flatMap((group, tone) => group.skills.map((skill) => ({ skill, group: group.label, tone })));
    // Neighbours in the list belong to the same group, so step through it to mix the groups up.
    return all.map((_, index) => all[(index * 11) % all.length]).map((word, index) => ({ ...word, point: place(index, all.length) }));
  }, [groups]);

  useEffect(() => {
    const node = root.current;
    const items = Array.from(node.children);
    let frame = 0;
    let radius = 0;
    let reach = [];

    // Read once per size, not once per frame. A long skill gets a narrower path, so it stays inside.
    const measure = () => {
      const half = node.clientWidth / 2;
      radius = half * 0.84;
      reach = items.map((item) => Math.max(0, Math.min(radius, half - item.offsetWidth * 0.58)));
    };
    const draw = () => {
      const { yaw, pitch } = motion.current;
      const [sinY, cosY, sinP, cosP] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
      items.forEach((item, index) => {
        const [x, y, z] = words[index].point;
        const x1 = x * cosY + z * sinY;
        const z1 = z * cosY - x * sinY;
        const y1 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;
        const near = (z2 + 1) / 2;
        item.style.transform = `translate(-50%, -50%) translate3d(${(x1 * reach[index]).toFixed(1)}px, ${(y1 * radius).toFixed(1)}px, 0) scale(${(0.66 + near * 0.5).toFixed(3)})`;
        item.style.setProperty("--near", (0.25 + near * 0.75).toFixed(3));
        item.style.zIndex = String(Math.round(near * 100));
      });
    };
    const tick = () => {
      const state = motion.current;
      if (!state.drag) {
        state.yaw += state.spin;
        state.pitch += state.tilt;
        // A flick slows back down to the idle turn.
        state.spin += (IDLE_SPIN - state.spin) * 0.03;
        state.tilt *= 0.95;
        state.pitch += (START.pitch - state.pitch) * 0.004;
      }
      draw();
      frame = window.requestAnimationFrame(tick);
    };

    const onResize = () => {
      measure();
      draw();
    };

    onResize();
    if (animated && inView) frame = window.requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [words, animated, inView]);

  const onPointerDown = (event) => {
    motion.current.drag = { x: event.clientX, y: event.clientY };
  };
  const onPointerMove = (event) => {
    const state = motion.current;
    if (!state.drag || !animated) return;
    state.spin = (event.clientX - state.drag.x) * 0.006;
    state.tilt = (event.clientY - state.drag.y) * -0.006;
    state.yaw += state.spin;
    state.pitch += state.tilt;
    state.drag = { x: event.clientX, y: event.clientY };
  };
  const stopDrag = () => { motion.current.drag = null; };

  return (
    <div
      className={`skill-globe${activeGroup ? " has-active" : ""}`}
      ref={root}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onPointerLeave={stopDrag}
    >
      {words.map((word) => (
        <span
          key={word.skill}
          data-tone={word.tone}
          className={word.group === activeGroup ? "is-active" : undefined}
          onClick={() => onPick(word.group)}
        >
          {word.skill}
        </span>
      ))}
    </div>
  );
}
