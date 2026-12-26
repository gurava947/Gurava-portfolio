// The ball game: the name is written in lights again, and each one is a brick. Loaded when somebody
// presses Start.

import { buildFormation, mixOrder } from "./formations";
import { strokeText } from "./letters";
import { follow } from "@portfolio/ui/motion";

// The longest the ball flies between two looks at what it hits.
const STEP = 1 / 120;
const BALLS = 3;
const BALL = 7;
const SERVE_MS = 700;

// The name on lines of its own, in the upper half of the playing field.
function layOut(names, width, height, count) {
  const natural = names.map((name) => strokeText(name).width);
  const tall = Math.min((height * 0.5) / (names.length * 1.32), (width * 0.9) / Math.max(...natural));
  const lines = names.map((text, index) => ({
    text,
    width: natural[index] * tall,
    height: tall,
    x: (width - natural[index] * tall) / 2,
    y: height * 0.07 + index * tall * 1.32,
  }));
  return buildFormation("name", { lines, count });
}

export function createGame({ canvas, projects, names, colors, onChange }) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const count = projects.length;
  const order = mixOrder(count);
  const tones = { python: 0, responsive: 1, static: 2 };
  const gone = new Float32Array(count);
  const flyX = new Float32Array(count);
  const flyY = new Float32Array(count);
  const keys = new Set();
  const paddle = { x: 0, width: 100, goal: 0 };
  const ball = { x: 0, y: 0, vx: 0, vy: 0 };
  let width = 0;
  let height = 0;
  let bricks = null;
  let frame = 0;
  let last = 0;
  let balls = BALLS;
  let hits = 0;
  let serveAt = 0;
  let state = "playing";

  const report = (extra = {}) => onChange({ state, hits, balls, ...extra });

  const speed = () => Math.min(620, Math.max(330, height * 0.95)) * (1 + (hits / count) * 0.35);

  const serve = (now) => {
    serveAt = now + SERVE_MS;
    ball.vx = 0;
    ball.vy = 0;
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const share = width ? paddle.x / width : 0.5;
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    bricks = layOut(names, width, height, count);
    paddle.width = Math.max(84, width * 0.15);
    paddle.x = share * width;
    paddle.goal = paddle.x;
  };

  const strike = (index, now) => {
    const reach = (bricks.size / 0.27) * 1.7;
    const cx = bricks.at[index * 3];
    const cy = bricks.at[index * 3 + 1];
    for (let i = 0; i < count; i += 1) {
      if (gone[i]) continue;
      const dx = bricks.at[i * 3] - cx;
      const dy = bricks.at[i * 3 + 1] - cy;
      if (Math.hypot(dx, dy) > reach) continue;
      gone[i] = now;
      flyX[i] = ball.vx * 0.35 + (Math.random() - 0.5) * 240;
      flyY[i] = ball.vy * 0.35 + (Math.random() - 0.5) * 240;
      hits += 1;
    }
    const project = projects[order[index]];
    if (hits >= count) state = "won";
    report({ title: project.title });
  };

  const move = (now, seconds) => {
    const slide = (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0);
    if (slide) paddle.goal = Math.min(width, Math.max(0, paddle.goal + slide * width * 1.1 * seconds));
    paddle.x += (paddle.goal - paddle.x) * follow(29.8, seconds);
    paddle.x = Math.min(width - paddle.width / 2, Math.max(paddle.width / 2, paddle.x));
    const floor = height - 26;

    if (serveAt) {
      ball.x = paddle.x;
      ball.y = floor - BALL - 6;
      if (now < serveAt) return;
      serveAt = 0;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
      ball.vx = Math.cos(angle) * speed();
      ball.vy = Math.sin(angle) * speed();
    }
    ball.x += ball.vx * seconds;
    ball.y += ball.vy * seconds;
    if (ball.x < BALL) { ball.x = BALL; ball.vx = Math.abs(ball.vx); }
    if (ball.x > width - BALL) { ball.x = width - BALL; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < BALL) { ball.y = BALL; ball.vy = Math.abs(ball.vy); }
    if (ball.vy > 0 && ball.y > floor - BALL && ball.y < floor + 14 && Math.abs(ball.x - paddle.x) < paddle.width / 2 + BALL) {
      // Where it lands on the paddle decides where it goes.
      const angle = -Math.PI / 2 + ((ball.x - paddle.x) / (paddle.width / 2)) * 1.05;
      ball.vx = Math.cos(angle) * speed();
      ball.vy = Math.sin(angle) * speed();
      ball.y = floor - BALL;
    }
    if (ball.y > height + 30) {
      balls -= 1;
      if (balls <= 0) state = "lost";
      else serve(now);
      report();
      return;
    }
    const touch = BALL + bricks.size * 1.1;
    for (let i = 0; i < count; i += 1) {
      if (gone[i]) continue;
      const dx = ball.x - bricks.at[i * 3];
      const dy = ball.y - bricks.at[i * 3 + 1];
      const distance = Math.hypot(dx, dy);
      if (distance > touch) continue;
      const nx = dx / (distance || 1);
      const ny = dy / (distance || 1);
      const into = ball.vx * nx + ball.vy * ny;
      if (into < 0) {
        ball.vx -= 2 * into * nx;
        ball.vy -= 2 * into * ny;
        // Never nearly level, or it would bounce between the walls for ever.
        if (Math.abs(ball.vy) < speed() * 0.24) ball.vy = Math.sign(ball.vy || 1) * speed() * 0.24;
      }
      strike(i, now);
      break;
    }
  };

  const draw = (now) => {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < count; i += 1) {
      const age = gone[i] ? (now - gone[i]) / 1000 : 0;
      if (age > 0.8) continue;
      context.globalAlpha = 1 - age / 0.8;
      context.fillStyle = colors.tones[tones[projects[order[i]].collection] ?? 0];
      context.beginPath();
      context.arc(bricks.at[i * 3] + flyX[i] * age, bricks.at[i * 3 + 1] + flyY[i] * age + 420 * age * age, bricks.size * 1.15 * (1 + age), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.fillStyle = colors.text;
    context.beginPath();
    context.roundRect(paddle.x - paddle.width / 2, height - 26, paddle.width, 10, 5);
    context.fill();
    context.fillStyle = colors.ball;
    context.beginPath();
    context.arc(ball.x, ball.y, BALL, 0, Math.PI * 2);
    context.fill();
  };

  const loop = (now) => {
    const elapsed = last ? Math.min(0.05, (now - last) / 1000) : STEP;
    last = now;
    // Whole steps of a fixed length would not add up to a frame at 90 or 144 Hz, and the ball would jerk.
    const steps = Math.max(1, Math.ceil(elapsed / STEP - 0.01));
    for (let i = 0; i < steps && state === "playing"; i += 1) move(now, elapsed / steps);
    draw(now);
    if (state === "playing") frame = window.requestAnimationFrame(loop);
  };

  const play = () => {
    last = 0;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(loop);
  };

  const pause = (paused) => {
    if (state !== "playing" && state !== "paused") return;
    state = paused ? "paused" : "playing";
    if (paused) window.cancelAnimationFrame(frame);
    else play();
    report();
  };

  const onPointer = (event) => {
    paddle.goal = event.clientX - canvas.getBoundingClientRect().left;
  };
  const onKey = (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if (event.type === "keydown") keys.add(event.key);
      else keys.delete(event.key);
      event.preventDefault();
    } else if (event.key === " " && event.type === "keydown") {
      event.preventDefault();
      pause(state === "playing");
    }
  };
  const onHide = () => { if (document.hidden) pause(true); };

  resize();
  if (!bricks) return null;
  const watcher = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { resize(); draw(performance.now()); });
  watcher?.observe(canvas);
  canvas.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("pointerdown", onPointer, { passive: true });
  canvas.addEventListener("keydown", onKey);
  canvas.addEventListener("keyup", onKey);
  document.addEventListener("visibilitychange", onHide);
  serve(performance.now());
  play();
  report();

  return {
    pause,
    dispose() {
      window.cancelAnimationFrame(frame);
      watcher?.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("keydown", onKey);
      canvas.removeEventListener("keyup", onKey);
      document.removeEventListener("visibilitychange", onHide);
    },
  };
}
