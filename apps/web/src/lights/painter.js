// Puts the lights on the canvas. The graphics card draws all of them in one go, and all their glass strands
// in another, which leaves the page nearly the whole frame for itself. Without one the lights are drawn as
// small pictures, one after another, and the strands are left out.
//
// `spots` holds five numbers for each light: x, y, radius, brightness, and which of the three colours.
// `strands` comes from strands.js.

import { PER_STRAND } from "./strands";

export const PER_SPOT = 5;
// Pieces a strand is made of. Fewer would show corners where it bends up into the name.
const PIECES = 22;
const HALF_WIDTH = 1.5;

// How a light fades: a bright middle, a rim in its own colour, and a halo. Shares of the radius.
const CORE = 0.17;
const RIM = 0.26;
const HALO_ON_DARK = 0.42;
const HALO_ON_LIGHT = 0.2;

const VERTEX = `
attribute vec4 spot;
attribute float tone;
uniform vec2 page;
uniform float ratio;
uniform vec3 tones[3];
varying vec3 color;
varying float shine;
void main() {
  gl_Position = vec4(spot.x / page.x * 2.0 - 1.0, 1.0 - spot.y / page.y * 2.0, 0.0, 1.0);
  gl_PointSize = spot.z * 2.0 * ratio;
  color = tones[int(tone + 0.5)];
  shine = spot.w;
}`;

const FRAGMENT = `
precision mediump float;
uniform float halo;
uniform float dark;
varying vec3 color;
varying float shine;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float fade = max(0.0, 1.0 - max(0.0, d - ${RIM}) / ${(1 - RIM).toFixed(2)});
  float strength = d < ${RIM} ? mix(1.0, halo, clamp((d - ${CORE}) / ${(RIM - CORE).toFixed(2)}, 0.0, 1.0)) : halo * fade;
  vec3 light = mix(color, vec3(1.0), dark * max(0.0, 1.0 - d / ${CORE})) * fade;
  gl_FragColor = vec4(light * strength, strength) * shine;
}`;

// A ribbon along a curve. `corner` is how far along it a point lies, and on which side.
const STRAND_VERTEX = `
attribute vec2 corner;
attribute vec4 from;
attribute vec4 to;
attribute vec3 look;
uniform vec2 page;
uniform vec3 tones[3];
uniform vec2 glow;
uniform float grow;
uniform float time;
varying vec3 color;
varying float shine;
varying float side;
void main() {
  float t = corner.x;
  float s = 1.0 - t;
  vec2 a = from.xy; vec2 b = from.zw; vec2 c = to.xy; vec2 d = to.zw;
  vec2 at = s * s * s * a + 3.0 * s * s * t * b + 3.0 * s * t * t * c + t * t * t * d;
  vec2 way = 3.0 * s * s * (b - a) + 6.0 * s * t * (c - b) + 3.0 * t * t * (d - c);
  vec2 across = normalize(vec2(-way.y, way.x) + vec2(0.0001));
  at += across * (sin(t * 7.0 + time * 0.8 + look.z * 40.0) * 3.4 * s + corner.y * ${HALF_WIDTH.toFixed(1)});
  gl_Position = vec4(at.x / page.x * 2.0 - 1.0, 1.0 - at.y / page.y * 2.0, 0.0, 1.0);
  float head = grow * 1.25;
  float seen = 1.0 - smoothstep(head - 0.25, head, t);
  float pulse = pow(max(0.0, 1.0 - 9.0 * abs(fract(time * (0.1 + look.z * 0.08) + look.z * 9.0) - t)), 2.0);
  color = mix(tones[int(look.y + 0.5)], vec3(1.0), 0.18 * s);
  shine = look.x * seen * (mix(glow.x, glow.y, smoothstep(0.25, 0.95, t)) + pulse * 0.16);
  side = corner.y;
}`;

const STRAND_FRAGMENT = `
precision mediump float;
varying vec3 color;
varying float shine;
varying float side;
void main() {
  gl_FragColor = vec4(color, 1.0) * shine * (1.0 - abs(side));
}`;

const fitCanvas = (canvas, width, height, ratio) => {
  const [across, down] = [Math.round(width * ratio), Math.round(height * ratio)];
  if (canvas.width === across && canvas.height === down) return false;
  canvas.width = across;
  canvas.height = down;
  return true;
};

// Any CSS colour as three numbers from 0 to 1.
function toNumbers(colors) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  return colors.flatMap((color) => {
    if (!context) return [1, 1, 1];
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => value / 255);
  });
}

function buildProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([kind, source]) => {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const BYTES = Float32Array.BYTES_PER_ELEMENT;
const places = (gl, program, names) => Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));

// A program with a buffer of its own. `fields` are [name, how many numbers, where they start].
function layer(gl, { vertex, fragment, fields, stride, uniforms }) {
  const program = buildProgram(gl, vertex, fragment);
  if (!program) return null;
  const buffer = gl.createBuffer();
  const attributes = fields.map(([name, numbers, from]) => ({ at: gl.getAttribLocation(program, name), numbers, from }));
  return {
    program,
    where: places(gl, program, uniforms),
    use() {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      attributes.forEach(({ at, numbers, from }) => {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, numbers, gl.FLOAT, false, stride * BYTES, from * BYTES);
      });
    },
    attributes,
    drop() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function strandLayer(gl) {
  const many = gl.getExtension("ANGLE_instanced_arrays");
  const strand = many && layer(gl, {
    vertex: STRAND_VERTEX,
    fragment: STRAND_FRAGMENT,
    fields: [["from", 4, 0], ["to", 4, 4], ["look", 3, 8]],
    stride: PER_STRAND,
    uniforms: ["page", "tones", "glow", "grow", "time"],
  });
  if (!strand) return null;
  const corners = gl.createBuffer();
  const corner = gl.getAttribLocation(strand.program, "corner");
  const ribbon = Array.from({ length: PIECES + 1 }, (_, piece) => [piece / PIECES, -1, piece / PIECES, 1]).flat();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ribbon), gl.STATIC_DRAW);
  return {
    ...strand,
    paint({ data, count, grow, time, glow }) {
      gl.useProgram(strand.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      strand.use();
      strand.attributes.forEach(({ at }) => many.vertexAttribDivisorANGLE(at, 1));
      gl.uniform2f(strand.where.glow, glow[0], glow[1]);
      gl.uniform1f(strand.where.grow, grow);
      gl.uniform1f(strand.where.time, time);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * PER_STRAND), gl.STREAM_DRAW);
      many.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, (PIECES + 1) * 2, count);
      strand.attributes.forEach(({ at }) => {
        many.vertexAttribDivisorANGLE(at, 0);
        gl.disableVertexAttribArray(at);
      });
      gl.disableVertexAttribArray(corner);
    },
    drop() {
      strand.drop();
      gl.deleteBuffer(corners);
    },
  };
}

function cardPainter(canvas, gl) {
  let light = null;
  let strand = null;
  let lost = false;
  let colors = null;
  let page = null;

  const setUp = () => {
    light = layer(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      fields: [["spot", 4, 0], ["tone", 1, 4]],
      stride: PER_SPOT,
      uniforms: ["page", "ratio", "tones", "halo", "dark"],
    });
    if (!light) return false;
    strand = strandLayer(gl);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    return true;
  };
  const applyColors = () => {
    if (!colors || lost) return;
    gl.useProgram(light.program);
    gl.uniform3fv(light.where.tones, colors.numbers);
    gl.uniform1f(light.where.halo, colors.dark ? HALO_ON_DARK : HALO_ON_LIGHT);
    gl.uniform1f(light.where.dark, colors.dark ? 1 : 0);
    gl.blendFunc(gl.ONE, colors.dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    if (!strand) return;
    gl.useProgram(strand.program);
    gl.uniform3fv(strand.where.tones, colors.numbers);
  };
  const applyPage = () => {
    if (!page || lost) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(light.program);
    gl.uniform2f(light.where.page, page.width, page.height);
    gl.uniform1f(light.where.ratio, page.ratio);
    if (!strand) return;
    gl.useProgram(strand.program);
    gl.uniform2f(strand.where.page, page.width, page.height);
  };
  // Phones take the graphics card away from pages in the background.
  const onLost = (event) => {
    event.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = !setUp();
    applyColors();
    applyPage();
  };

  if (!setUp()) return null;
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  return {
    recolor({ dark, tones }) {
      colors = { dark, numbers: toNumbers(tones) };
      applyColors();
    },
    resize(width, height, ratio) {
      const changed = fitCanvas(canvas, width, height, ratio);
      page = { width, height, ratio };
      applyPage();
      return changed;
    },
    paint(spots, count, strands) {
      if (lost) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (strands) strand?.paint(strands);
      light.use();
      gl.bufferData(gl.ARRAY_BUFFER, spots.subarray(0, count * PER_SPOT), gl.STREAM_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      light.drop();
      strand?.drop();
    },
  };
}

// A soft disc with a bright middle. Drawing a picture is much cheaper than drawing a gradient each time.
function paintLight(color, dark) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, dark ? "#ffffff" : color);
  glow.addColorStop(CORE, color);
  glow.addColorStop(RIM, `color-mix(in srgb, ${color} ${(dark ? HALO_ON_DARK : HALO_ON_LIGHT) * 100}%, transparent)`);
  glow.addColorStop(1, "transparent");
  context.fillStyle = glow;
  context.fillRect(0, 0, 64, 64);
  return canvas;
}

function plainPainter(canvas, context) {
  let sprites = [];
  let mode = "source-over";
  let page = { width: 0, height: 0, ratio: 1 };
  return {
    recolor({ dark, tones }) {
      mode = dark ? "lighter" : "source-over";
      sprites = tones.map((color) => paintLight(color, dark));
    },
    resize(width, height, ratio) {
      page = { width, height, ratio };
      return fitCanvas(canvas, width, height, ratio);
    },
    paint(spots, count) {
      context.setTransform(page.ratio, 0, 0, page.ratio, 0, 0);
      context.clearRect(0, 0, page.width, page.height);
      context.globalCompositeOperation = mode;
      for (let at = 0; at < count * PER_SPOT; at += PER_SPOT) {
        const reach = spots[at + 2];
        context.globalAlpha = spots[at + 3];
        context.drawImage(sprites[spots[at + 4]], spots[at] - reach, spots[at + 1] - reach, reach * 2, reach * 2);
      }
      context.globalAlpha = 1;
    },
    dispose() {},
  };
}

export function createPainter(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false });
  if (gl) return cardPainter(canvas, gl);
  const context = canvas.getContext("2d");
  return context && plainPainter(canvas, context);
}
