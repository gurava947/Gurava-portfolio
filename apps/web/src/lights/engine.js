// The project lights: one point of light for every project in the library, drawn on a single canvas behind
// the page. Each part of the site gives them a formation to stand in (see formations.js), and between
// formations they fly. Every light is a small mass on a spring, stepped by real elapsed time, so the
// movement has the same speed on a 60 Hz and a 120 Hz screen.

import { createFrameGovernor } from "../utils/frameGovernor";
import { buildFormation, isReady, mixOrder } from "./formations";
import { createPainter, PER_SPOT } from "./painter";
import { createStrands, isNarrow, leaving, slant, strandsEvery } from "./strands";

// Pixels per CSS pixel. The picture gets coarser when the screen has to wait for it (frameGovernor.js).
// The lights are soft, so more than one and a half pixels cost time without looking any sharper.
const SHARPNESS = [1.5, 1.25, 1];
// One level further, the page's glass and background get plainer as well ([data-glass] in the styles).
const PLAIN_GLASS_AFTER_MS = 1500;
const STEP = 1 / 90;
const CALM_INTERVAL = 30;
const SCAN_INTERVAL = 350;
// How often a scroll asks which part of the page the lights belong to now.
const CHOOSE_INTERVAL = 90;
const PUSH_RADIUS = 96;
const NEAR = 24;
const LENS = 900;
// On a phone the lights cross the words on their way. This far from its place, in pixels, a light is as
// dim as the sky behind the words, and it brightens as it arrives.
const FAR = 110;
const DIM = 0.16;
// The printed name steps back when the lights are this near, and returns when they have left by this share.
const WRITTEN = 60;
const LEFT = 0.12;

const TONES = { python: 0, responsive: 1, static: 2 };

function readBox(node) {
  const box = node.getBoundingClientRect();
  return { left: box.left, top: box.top, width: box.width, height: box.height };
}

// The formation of an element, unless it asks for lights without strands.
const threaded = (node) => (node.dataset.lightsPlain === undefined ? node.dataset.lights : "");

// What the formation needs to know about the element it stands in.
function describe(node, box, members, projects) {
  const { lights: kind, lightsText: text = "" } = node.dataset;
  const within = (child) => {
    const inner = child.getBoundingClientRect();
    return { x: inner.left - box.left, y: inner.top - box.top, width: inner.width, height: inner.height };
  };
  return {
    kind,
    text,
    width: box.width,
    height: box.height,
    count: members.length,
    lines: kind === "name" ? [...node.querySelectorAll("[data-lights-line]")].map((child) => ({ text: child.textContent.trim(), ...within(child) })) : [],
    slots: kind === "groups" ? [...node.querySelectorAll("[data-lights-slot]")].map((child) => ({ group: child.dataset.lightsSlot, ...within(child) })) : [],
    members: kind === "groups" ? members.map((index) => projects[index].collection) : [],
  };
}

export function createLights({ canvas, projects, readColors, picked, onHover, amount = 1, pace = 1, strands: strandsOn = false }) {
  const count = projects.length;
  // The canvas may be gone by the time this file has loaded.
  const painter = count && canvas ? createPainter(canvas) : null;
  if (!painter) return null;

  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const size = new Float32Array(count).fill(1);
  const alpha = new Float32Array(count);
  const slot = new Int32Array(count).fill(-1);
  const seed = Array.from({ length: count }, (_, i) => (0.5 + i * 0.6180339887498949) % 1);
  const depth = Array.from({ length: count }, (_, i) => 0.25 + ((0.5 + i * 0.7548776662466927) % 1) * 0.75);
  const tone = projects.map((project) => TONES[project.collection] ?? 0);
  // Worked out once, because a frame has no time for it: how firmly each light is held, and its place in
  // the sky as a share of the page.
  const stiffness = Float64Array.from(seed, (own) => 30 + own * 46);
  const damping = stiffness.map((stiff) => 2 * Math.sqrt(stiff) * 0.8);
  const skyX = Float64Array.from(seed, (own) => (own * 7.31) % 1);
  const skyY = Float64Array.from(seed, (own) => (own * 13.7) % 1);
  // What the painter gets: the lights that can be seen, one after another.
  const spots = new Float32Array(count * PER_SPOT * 2);
  const strands = strandsOn ? createStrands(count) : null;
  const ends = { x, y, seed, tone, placed: (i) => slot[i] >= 0 };

  let width = 0;
  let height = 0;
  let nodes = [];
  let active = null;
  let formation = null;
  let key = "";
  let frame = 0;
  let turned = 0;
  let last = 0;
  let scanned = 0;
  let asked = 0;
  let scrolling = false;
  let scrolled = window.scrollY;
  let busyUntil = 0;
  let hovered = -1;
  let litNode = null;
  let plainer = 0;
  const pointer = { x: -999, y: -999, on: false, mouse: false };
  const root = document.documentElement;
  // Kept up to date by the browser. While one of them is open the lights behind it wait.
  const windows = document.getElementsByTagName("dialog");
  const covered = () => {
    for (let i = 0; i < windows.length; i += 1) if (windows[i].open) return true;
    return false;
  };

  // Marks the name once the lights have written it, so the printed one can step back (lights.css).
  const setLit = (node) => {
    if (litNode === node) return;
    litNode?.removeAttribute("data-lit");
    node?.setAttribute("data-lit", "");
    litNode = node;
  };

  const hover = (next) => {
    if (hovered === next) return;
    hovered = next;
    onHover?.(next < 0 ? null : { project: projects[next], x: x[next], y: y[next] });
  };

  const fit = () => {
    const ratio = Math.min(SHARPNESS[governor.level] || SHARPNESS.at(-1), window.devicePixelRatio || 1);
    // A new size empties the canvas, so it is drawn again now, also when the lights are at rest.
    if (painter.resize(width, height, ratio)) last = 0;
  };
  const governor = createFrameGovernor({
    levels: SHARPNESS.length + 1,
    learn: true,
    onChange: (level) => {
      fit();
      window.clearTimeout(plainer);
      if (level === SHARPNESS.length) plainer = window.setTimeout(() => root.setAttribute("data-glass", "flat"), PLAIN_GLASS_AFTER_MS);
    },
  });

  const resize = (event) => {
    // A phone's address bar slides away while the page scrolls. That is not worth a new canvas.
    if (event && window.innerWidth === width && Math.abs(window.innerHeight - height) < 160) return;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    fit();
    key = "";
    busyUntil = performance.now() + 600;
  };

  const recolor = () => {
    painter.recolor(readColors());
    busyUntil = performance.now() + 100;
  };

  // The element nearest the middle of the screen, once a fair share of it can be seen.
  const choose = () => {
    let best = null;
    let nearest = Infinity;
    nodes.forEach((node) => {
      const box = readBox(node);
      if (!box.width || !box.height) return;
      const seen = Math.min(height, box.top + box.height) - Math.max(0, box.top);
      if (seen < Math.min(box.height, height) * 0.42) return;
      const middle = Math.max(box.top, Math.min(box.top + box.height, height / 2));
      const distance = Math.abs(middle - height / 2) + Math.abs(box.top + box.height / 2 - height / 2) * 0.2;
      if (distance < nearest) {
        nearest = distance;
        best = { node, box };
      }
    });
    return best;
  };

  const arrange = (next, now) => {
    const members = [];
    if (next) {
      const only = next.node.dataset.lightsGroup;
      const chosen = next.node.dataset.lights === "count" ? picked() : null;
      projects.forEach((project, index) => {
        if (chosen && !chosen.has(project.id)) return;
        if (only && project.collection !== only) return;
        members.push(index);
      });
    }
    const text = next?.node.dataset.lightsText || "";
    const nextKey = next ? `${next.node.dataset.lights}|${Math.round(next.box.width)}|${Math.round(next.box.height)}|${text}|${members.length}|${isReady(next.node.dataset.lights)}` : "";
    const node = next?.node || null;
    if (node === active && nextKey === key) return;
    const moved = node !== active || !formation;
    active = node;
    key = nextKey;
    if (moved) setLit(null);
    slot.fill(-1);
    formation = next && members.length ? buildFormation(next.node.dataset.lights, describe(next.node, next.box, members, projects)) : null;
    if (formation) {
      const order = next.node.dataset.lights === "groups" ? members.map((_, i) => i) : mixOrder(members.length);
      const places = formation.at.length / 3;
      members.forEach((index, i) => { slot[index] = order[i] < places ? order[i] : -1; });
    }
    if (moved) {
      // A push to one side, so the flight curves instead of running straight at the target.
      for (let i = 0; i < count; i += 1) {
        const turn = seed[i] * Math.PI * 2;
        const kick = (180 + depth[i] * 420) * amount;
        vx[i] += Math.cos(turn) * kick;
        vy[i] += Math.sin(turn) * kick;
      }
    }
    busyUntil = now + 2600;
    hover(-1);
  };

  const step = (now) => {
    frame = window.requestAnimationFrame(step);
    if (covered()) {
      turned = 0;
      last = 0;
      busyUntil = now + 900;
      return;
    }
    if (turned) governor.sample(now - turned);
    turned = now;
    if (now < busyUntil || pointer.on || now - last >= CALM_INTERVAL) draw(now);
  };

  const draw = (now) => {
    const elapsed = last ? Math.min(0.05, (now - last) / 1000) : STEP;
    last = now;

    const at = window.scrollY;
    const moved = at - scrolled;
    scrolled = at;
    if (moved) busyUntil = Math.max(busyUntil, now + 700);
    if (moved) scrolling = true;
    const scan = now - scanned > SCAN_INTERVAL;
    if (scan) {
      nodes = [...document.querySelectorAll("[data-lights]")];
      scanned = now;
    }
    if (scan || (scrolling && now - asked >= CHOOSE_INTERVAL)) {
      scrolling = false;
      asked = now;
      arrange(choose(), now);
    }

    const box = formation && active ? readBox(active) : null;
    const time = now / 1000;
    const { spin = 0, sway = false, tilt = 0, cx = 0, cy = 0, wind = false } = formation || {};
    // A shape with a front only looks from side to side.
    const angle = sway ? Math.sin(time * spin * 1.6) * 0.42 : time * spin;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tiltCos = Math.cos(tilt);
    const tiltSin = Math.sin(tilt);
    const steps = Math.max(1, Math.round(elapsed / STEP));
    const delta = elapsed / steps / pace;
    const tall = height + 160;
    let seen = 0;
    let off = 0;
    let nearest = -1;
    let closest = NEAR;
    const narrow = isNarrow(width);
    const away = box && threaded(active) === "name" ? leaving(box) : 0;
    const water = box && formation.water ? box.top + formation.water : 0;

    for (let i = 0; i < count; i += 1) {
      const place = slot[i];
      let goalX;
      let goalY;
      let goalSize;
      let goalAlpha;
      if (place >= 0 && box) {
        let px = formation.at[place * 3];
        let py = formation.at[place * 3 + 1];
        let pz = formation.at[place * 3 + 2];
        if (spin) {
          const rx = px - cx;
          px = cx + rx * cos + pz * sin;
          pz = pz * cos - rx * sin;
          const ry = py - cy;
          py = cy + ry * tiltCos - pz * tiltSin;
          pz = pz * tiltCos + ry * tiltSin;
        }
        if (wind) py += Math.sin(px * 0.008 + time * 0.9) * 7;
        if (away) {
          const [sx, sy] = slant(seed[i], box);
          px += (sx - px) * away;
          py += (sy - py) * away;
        }
        const near = LENS / (LENS - pz);
        goalX = box.left + (spin ? cx + (px - cx) * near : px);
        goalY = box.top + (spin ? cy + (py - cy) * near : py);
        goalSize = formation.size * near;
        goalAlpha = spin ? 0.35 + 0.55 * Math.min(1, Math.max(0, near - 0.6)) : 1;
        if (narrow) {
          const distance = Math.abs(goalX - x[i]) + Math.abs(goalY - y[i] + moved);
          goalAlpha *= Math.max(DIM, 1 - Math.max(away * 3, (distance - NEAR) / FAR));
        }
        y[i] -= moved;
      } else {
        // At rest they are the night sky of the page: the near ones pass quicker than the far ones.
        const far = depth[i];
        goalX = skyX[i] * width + Math.sin(time * 0.13 + seed[i] * 40) * 14;
        goalY = ((skyY[i] * tall - at * far * 0.3) % tall + tall) % tall - 80;
        goalSize = 0.7 + far * 0.9;
        goalAlpha = 0.16 + far * 0.34;
        y[i] -= moved * far * 0.3;
        if (Math.abs(goalY - y[i]) > height * 0.7) {
          x[i] = goalX;
          y[i] = goalY;
          vx[i] = 0;
          vy[i] = 0;
        }
      }
      // Whatever a fast scroll threw off the screen comes back in from the nearest edge.
      if (y[i] < -90) y[i] = -90;
      else if (y[i] > height + 90) y[i] = height + 90;

      const stiff = stiffness[i];
      const drag = damping[i];
      let pushX = 0;
      let pushY = 0;
      if (pointer.on) {
        const dx = x[i] - pointer.x;
        const dy = y[i] - pointer.y;
        // Math.hypot is many times slower, and this runs for every light while a finger is down.
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < PUSH_RADIUS) {
          const force = ((1 - distance / PUSH_RADIUS) ** 2 * 1500 * amount) / (distance || 1);
          pushX = dx * force;
          pushY = dy * force;
          if (distance < closest && place >= 0) {
            closest = distance;
            nearest = i;
          }
        }
      }
      for (let s = 0; s < steps; s += 1) {
        vx[i] += ((goalX - x[i]) * stiff - vx[i] * drag + pushX) * delta;
        vy[i] += ((goalY - y[i]) * stiff - vy[i] * drag + pushY) * delta;
        x[i] += vx[i] * delta;
        y[i] += vy[i] * delta;
      }
      // Dimming is quicker than brightening: the words must be readable before the lights cross them.
      const ease = Math.min(1, elapsed * (goalAlpha < alpha[i] ? 12 : 5));
      size[i] += (goalSize - size[i]) * ease;
      alpha[i] += (goalAlpha - alpha[i]) * ease;
      if (i % 8 === 0) off += Math.min(200, Math.abs(goalX - x[i]) + Math.abs(goalY - y[i]));

      const shine = alpha[i] * (0.86 + 0.14 * Math.sin(time * 1.4 + seed[i] * 60));
      const reach = size[i] * (i === hovered ? 13 : 6);
      if (shine < 0.01 || y[i] < -reach || y[i] > height + reach || x[i] < -reach || x[i] > width + reach) continue;
      const to = seen * PER_SPOT;
      spots[to] = x[i];
      spots[to + 1] = y[i];
      spots[to + 2] = reach;
      spots[to + 3] = shine;
      spots[to + 4] = tone[i];
      seen += 1;
      if (!water || place < 0 || y[i] > water) continue;
      // The same light in the water below it, dimmer and never quite still.
      spots.copyWithin(to + PER_SPOT, to, to + PER_SPOT);
      spots[to + PER_SPOT] += Math.sin(time * 1.7 + y[i] * 0.09) * 3;
      spots[to + PER_SPOT + 1] = water + (water - y[i]) * 0.62;
      spots[to + PER_SPOT + 3] = shine * 0.3;
      seen += 1;
    }

    const settled = off / Math.ceil(count / 8);
    const every = strandsEvery(governor.level, width);
    let threads = null;
    if (strands) {
      if (strands.step(box ? threaded(active) : "", elapsed / pace, every)) busyUntil = Math.max(busyUntil, now + 120);
      threads = strands.build({ spots: ends, box, narrow, time: time / pace });
      // They sway and carry light, so they are drawn on every frame while they can be seen.
      if (threads) busyUntil = Math.max(busyUntil, now + 120);
    }
    painter.paint(spots, seen, threads);

    if (box && active.dataset.lights === "name") {
      if (away > LEFT) setLit(null);
      else if (settled < WRITTEN) setLit(active);
    }
    if (pointer.mouse) hover(nearest);
    // A shape that keeps moving is drawn on every frame the screen shows. The sky at rest is not.
    if (settled > 6 || spin || wind) busyUntil = Math.max(busyUntil, now + 120);
  };

  const onMove = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.on = true;
    pointer.mouse = event.pointerType === "mouse";
  };
  const onEnd = (event) => {
    if (event.type === "pointerup" && event.pointerType === "mouse") return;
    pointer.on = false;
    busyUntil = performance.now() + 900;
  };
  const onLeave = () => {
    pointer.on = false;
    hover(-1);
  };

  resize();
  recolor();
  for (let i = 0; i < count; i += 1) {
    x[i] = skyX[i] * width;
    y[i] = skyY[i] * height;
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  window.addEventListener("pointerup", onEnd, { passive: true });
  window.addEventListener("pointercancel", onEnd, { passive: true });
  root.addEventListener("mouseleave", onLeave);
  frame = window.requestAnimationFrame(step);

  return {
    recolor,
    // The page has changed: look for the new elements on the next frame.
    refresh() {
      scanned = 0;
      key = "";
      busyUntil = performance.now() + 1500;
    },
    // Lights near a tap jump away from it. Returns the project of the nearest one.
    tap(clientX, clientY) {
      let found = -1;
      let closest = NEAR + 8;
      for (let i = 0; i < count; i += 1) {
        const dx = x[i] - clientX;
        const dy = y[i] - clientY;
        const distance = Math.hypot(dx, dy);
        if (slot[i] >= 0 && distance < closest) {
          closest = distance;
          found = i;
        }
        if (distance < 190) {
          const force = ((1 - distance / 190) * 760 * amount) / (distance || 1);
          vx[i] += dx * force;
          vy[i] += dy * force;
        }
      }
      busyUntil = performance.now() + 1500;
      return found < 0 ? null : { project: projects[found], x: x[found], y: y[found] };
    },
    dispose() {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(plainer);
      painter.dispose();
      root.removeAttribute("data-glass");
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      root.removeEventListener("mouseleave", onLeave);
      setLit(null);
    },
  };
}
