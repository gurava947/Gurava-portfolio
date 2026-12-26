import { useEffect, useMemo, useRef } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";
import { follow } from "@portfolio/ui/motion";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
// Turns are in radians a second, so the globe is as fast on a 120 Hz screen as on a 60 Hz one.
const IDLE_SPIN = 0.144;
const LONGEST_FRAME = 0.05;
const TURN_PER_PIXEL = 0.006;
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
  const redraw = useRef(null);
  const animated = useAnimation("three-d");
  const inView = useInView(root);
  const motion = useRef({ ...START, spin: IDLE_SPIN, tilt: 0, goal: null, drag: null, dragged: [0, 0] });

  const words = useMemo(() => {
    const all = groups.flatMap((group, tone) => group.skills.map((skill) => ({ skill, group: group.label, tone })));
    // Each group has a side of the globe to itself, so the globe can turn to it.
    const points = all.map((_, index) => place(index, all.length)).sort((a, b) => Math.atan2(a[2], a[0]) - Math.atan2(b[2], b[0]));
    return all.map((word, index) => ({ ...word, point: points[index] }));
  }, [groups]);

  useEffect(() => {
    const members = words.filter((word) => word.group === activeGroup);
    const [x, z] = members.reduce(([sumX, sumZ], { point }) => [sumX + point[0], sumZ + point[2]], [0, 0]);
    const state = motion.current;
    state.goal = members.length ? Math.atan2(z, x) - Math.PI / 2 : null;
    if (animated || state.goal === null) return;
    state.yaw = state.goal;
    redraw.current?.();
  }, [words, activeGroup, animated]);

  useEffect(() => {
    const node = root.current;
    const items = Array.from(node.children);
    let frame = 0;
    let last = 0;
    let radius = 0;
    let reach = [];
    const shown = items.map(() => -1);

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
        item.style.transform = `translate(-50%, -50%) translate3d(${(x1 * reach[index]).toFixed(2)}px, ${(y1 * radius).toFixed(2)}px, 0) scale(${(0.66 + near * 0.5).toFixed(3)})`;
        // Brightness and order change slowly. Writing them only when they do spares most frames a repaint.
        const depth = Math.round(near * 50);
        if (depth === shown[index]) return;
        shown[index] = depth;
        item.style.setProperty("--near", (0.08 + (depth / 50) ** 2 * 0.92).toFixed(3));
        item.style.zIndex = String(depth);
      });
    };
    const tick = (now) => {
      const state = motion.current;
      const elapsed = last ? Math.min(LONGEST_FRAME, (now - last) / 1000) : 1 / 60;
      last = now;
      if (state.drag) {
        // The finger has already turned the globe. This keeps its speed, for the moment it lets go.
        const [x, y] = state.dragged;
        state.dragged = [0, 0];
        state.spin += (x / elapsed - state.spin) * follow(30, elapsed);
        state.tilt += (y / elapsed - state.tilt) * follow(30, elapsed);
      } else if (state.goal !== null) {
        // The shorter way round to the chosen group.
        const rest = Math.atan2(Math.sin(state.goal - state.yaw), Math.cos(state.goal - state.yaw));
        state.yaw += rest * follow(3.4, elapsed);
        state.pitch += (0 - state.pitch) * follow(2, elapsed);
        state.spin = 0;
        state.tilt = 0;
      } else {
        state.yaw += state.spin * elapsed;
        state.pitch += state.tilt * elapsed;
        // A flick slows back down to the idle turn.
        state.spin += (IDLE_SPIN - state.spin) * follow(1.83, elapsed);
        state.tilt -= state.tilt * follow(3.08, elapsed);
        state.pitch += (START.pitch - state.pitch) * follow(0.24, elapsed);
      }
      draw();
      frame = window.requestAnimationFrame(tick);
    };

    const onResize = () => {
      measure();
      draw();
    };

    onResize();
    redraw.current = draw;
    if (animated && inView) frame = window.requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [words, animated, inView]);

  const onPointerDown = (event) => {
    Object.assign(motion.current, { drag: { x: event.clientX, y: event.clientY }, dragged: [0, 0] });
  };
  const onPointerMove = (event) => {
    const state = motion.current;
    if (!state.drag || !animated) return;
    const x = (event.clientX - state.drag.x) * TURN_PER_PIXEL;
    const y = (event.clientY - state.drag.y) * -TURN_PER_PIXEL;
    state.yaw += x;
    state.pitch += y;
    state.dragged = [state.dragged[0] + x, state.dragged[1] + y];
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
