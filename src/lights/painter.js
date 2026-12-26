// Puts the lights on the canvas. The graphics card draws all of them in one go, which leaves the page
// nearly the whole frame for itself. Without one they are drawn as small pictures, one after another.
//
// `spots` holds five numbers for each light: x, y, radius, brightness, and which of the three colours.

export const PER_SPOT = 5;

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

function buildProgram(gl) {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([kind, source]) => {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function cardPainter(canvas, gl) {
  let program = null;
  let buffer = null;
  let where = {};
  let lost = false;
  let colors = null;
  let page = null;

  const setUp = () => {
    program = buildProgram(gl);
    if (!program) return false;
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const bytes = Float32Array.BYTES_PER_ELEMENT;
    [["spot", 4, 0], ["tone", 1, 4]].forEach(([name, numbers, from]) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, numbers, gl.FLOAT, false, PER_SPOT * bytes, from * bytes);
    });
    where = Object.fromEntries(["page", "ratio", "tones", "halo", "dark"].map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    return true;
  };
  const applyColors = () => {
    if (!colors || lost) return;
    gl.uniform3fv(where.tones, colors.numbers);
    gl.uniform1f(where.halo, colors.dark ? HALO_ON_DARK : HALO_ON_LIGHT);
    gl.uniform1f(where.dark, colors.dark ? 1 : 0);
    gl.blendFunc(gl.ONE, colors.dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
  };
  const applyPage = () => {
    if (!page || lost) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(where.page, page.width, page.height);
    gl.uniform1f(where.ratio, page.ratio);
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
    paint(spots, count) {
      if (lost) return;
      gl.bufferData(gl.ARRAY_BUFFER, spots.subarray(0, count * PER_SPOT), gl.STREAM_DRAW);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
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
