// The particle sculpture: one THREE.Points object that changes form as the visitor scrolls. The GPU
// does the movement, so a frame costs one draw call and a few uniforms, whatever the point count.

import * as THREE from "three";
import { FORM_RADIUS, fillForm, isFacing, pointDelay, pointProgress, pointTone } from "./forms";

const POINTS_PER_INSTANCE = 5;
const MORPH_SECONDS = 1.9;
// Beside the hero text the points can be bright. Everywhere else they are behind words.
const BEHIND_TEXT = 0.4;

const VERTEX = `
  attribute vec3 aTo;
  attribute float aDelay;
  attribute float aTone;
  uniform float uMix;
  uniform float uTime;
  uniform float uSize;
  uniform float uSpread;
  uniform vec2 uPointer;
  uniform float uPush;
  varying float vTone;
  varying float vFade;
  void main() {
    float t = clamp((uMix - aDelay) / 0.55, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(position, aTo, t);
    float swirl = sin(t * 3.14159265);
    p += swirl * 0.9 * vec3(sin(aTone * 40.0), cos(aTone * 31.0), sin(aTone * 23.0));
    p += 0.07 * uSpread * vec3(sin(uTime * 0.9 + aTone * 50.0), cos(uTime * 0.8 + aTone * 37.0), sin(uTime * 0.7 + aTone * 29.0));
    vec4 viewed = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * viewed;
    vec2 away = clip.xy / clip.w - uPointer;
    float push = uPush * (1.0 - smoothstep(0.0, 0.42, length(away)));
    viewed.xy += normalize(away + 0.0001) * push * 0.9;
    gl_Position = projectionMatrix * viewed;
    gl_PointSize = uSize * (0.55 + aTone * 0.9) * (15.0 / max(1.0, -viewed.z));
    vTone = aTone;
    vFade = smoothstep(26.0, 8.0, -viewed.z);
  }
`;

const FRAGMENT = `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOpacity;
  varying float vTone;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.12, d);
    if (disc < 0.01) discard;
    vec3 color = vTone < 0.62 ? mix(uColorA, uColorB, smoothstep(0.2, 0.62, vTone)) : mix(uColorB, uColorC, smoothstep(0.62, 1.0, vTone));
    gl_FragColor = vec4(color, disc * uOpacity * (0.25 + 0.75 * vFade));
    #include <colorspace_fragment>
  }
`;

export function sculptureCount(instances) {
  return instances * POINTS_PER_INSTANCE;
}

export function buildSculpture({ instances, ramp, additive, form = "core", place = "hero" }) {
  const count = sculptureCount(instances);
  const from = fillForm(form, count);
  const to = Float32Array.from(from);
  const delays = new Float32Array(count);
  const tones = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    delays[i] = pointDelay(i);
    tones[i] = pointTone(i);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(from, 3));
  geometry.setAttribute("aTo", new THREE.BufferAttribute(to, 3));
  geometry.setAttribute("aDelay", new THREE.BufferAttribute(delays, 1));
  geometry.setAttribute("aTone", new THREE.BufferAttribute(tones, 1));
  const uniforms = {
    uMix: { value: 1 },
    uTime: { value: 0 },
    uSize: { value: 4 },
    uSpread: { value: 1 },
    uPointer: { value: new THREE.Vector2(9, 9) },
    uPush: { value: 0 },
    uColorA: { value: ramp[0] },
    uColorB: { value: ramp[1] },
    uColorC: { value: ramp[2] },
    uOpacity: { value: additive ? 0.75 : 0.62 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  const root = new THREE.Group();
  root.add(points);

  let currentForm = form;
  let currentPlace = place;
  let lastNow = null;
  let push = 0;
  let drawn = count;
  let anchorNode = null;
  let yaw = 0.35;
  let facing = isFacing(form) ? 1 : 0;
  let lastTime = null;
  const brightest = uniforms.uOpacity.value;

  // Where the shape sits. Beside the hero text on a wide screen, below it on a phone, centred elsewhere.
  // A section can also give the shape an element of its own to stand in, and it then follows that
  // element: `viewHeight` is how many world units the canvas is tall.
  const anchor = (aspect, viewHeight) => {
    const narrow = aspect < 0.85;
    if (anchorNode?.isConnected && viewHeight) {
      const box = anchorNode.getBoundingClientRect();
      const unit = viewHeight / window.innerHeight;
      if (box.width && box.height) {
        return {
          x: (box.left + box.width / 2 - window.innerWidth / 2) * unit,
          y: (window.innerHeight / 2 - box.top - box.height / 2) * unit,
          scale: (Math.min(box.width, box.height) * unit) / (FORM_RADIUS * 2),
        };
      }
    }
    if (currentPlace === "hero") return narrow ? { x: 0, y: -2.3, scale: 0.72 } : { x: Math.min(4.6, aspect * 2.4), y: 0.1, scale: 1 };
    return narrow ? { x: 0, y: 0, scale: 0.78 } : { x: 0, y: 0, scale: 1.25 };
  };

  const setForm = (next, nextPlace = currentPlace, instant = false, node = null) => {
    currentPlace = nextPlace;
    anchorNode = node;
    if (next === currentForm) return;
    // Start from where the points are now, so a change of mind halfway does not jump.
    const mix = uniforms.uMix.value;
    if (mix > 0) {
      for (let i = 0; i < count; i += 1) {
        const t = pointProgress(mix, i);
        for (let axis = i * 3; axis < i * 3 + 3; axis += 1) from[axis] += (to[axis] - from[axis]) * t;
      }
      geometry.attributes.position.needsUpdate = true;
    }
    fillForm(next, count, to);
    geometry.attributes.aTo.needsUpdate = true;
    currentForm = next;
    uniforms.uMix.value = instant ? 1 : 0;
  };

  return {
    root,
    tracked: [points],
    kind: "sculpture",
    count,
    setForm,
    // Faded out completely, so there is nothing to draw until the next section asks for a shape.
    get hidden() { return currentPlace === "rest" && uniforms.uOpacity.value < 0.01; },
    // The engine drives density through `mesh.count` for every style.
    mesh: {
      get count() { return drawn; },
      set count(value) {
        drawn = value;
        geometry.setDrawRange(0, value);
      },
    },
    update(time, { aspect, viewHeight, pixelRatio, size, spread, pointer, pointerOn, scroll, still }) {
      // Real time, not scene time: the form still has to change when the motion speed is set to 0.
      const now = performance.now() / 1000;
      const delta = lastNow === null ? 0 : Math.min(0.1, now - lastNow);
      const first = lastNow === null;
      lastNow = now;
      const spot = anchor(aspect, viewHeight);
      const ease = still || first ? 1 : 1 - Math.exp(-3 * delta);
      root.position.x += (spot.x - root.position.x) * ease;
      root.position.y += (spot.y - root.position.y) * ease;
      root.scale.setScalar(root.scale.x + (spot.scale - root.scale.x) * ease);
      uniforms.uMix.value = still ? 1 : Math.min(1, uniforms.uMix.value + delta / MORPH_SECONDS);
      const opacity = currentPlace === "hero" || anchorNode ? brightest : currentPlace === "rest" ? 0 : brightest * BEHIND_TEXT;
      uniforms.uOpacity.value += (opacity - uniforms.uOpacity.value) * ease;
      uniforms.uTime.value = time;
      // A shape in a small slot gets smaller points, or it would fill in.
      uniforms.uSize.value = size * 0.62 * pixelRatio * Math.min(1, 0.45 + root.scale.x * 0.55);
      uniforms.uSpread.value = spread;
      uniforms.uPointer.value.set(pointer.x, pointer.y);
      push += ((pointerOn ? 1 : 0) - push) * ease;
      uniforms.uPush.value = push;
      const turned = lastTime === null ? 0 : (time - lastTime) * 0.16;
      lastTime = time;
      const front = isFacing(currentForm);
      if (front) {
        // The nearest full turn, so the drawing comes to face the reader without unwinding.
        const target = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2 + Math.sin(time * 0.5) * 0.42;
        yaw += (target - yaw) * ease;
      } else yaw += turned;
      facing += ((front ? 1 : 0) - facing) * ease;
      root.rotation.y = yaw + scroll * 0.0011 * (1 - facing) + pointer.x * 0.22;
      root.rotation.x = 0.32 - facing * 0.2 + Math.sin(time * 0.21) * 0.1 - pointer.y * 0.16;
    },
  };
}
