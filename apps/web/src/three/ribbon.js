// A stream of light: one bent strip whose fragment shader draws a few dozen fine strands running along
// it. It crosses the page from top to bottom, and scrolling pushes it along its own path.

import * as THREE from "three";

const VERTEX = `
  uniform float uTime;
  uniform float uScroll;
  uniform float uSide;
  uniform float uWidth;
  varying vec2 vUv;
  varying float vPinch;
  vec2 centre(float s) {
    float x = sin(s * 5.2 + uScroll) * 4.2 + sin(s * 9.1 - uScroll * 0.7 + 1.7 + uTime * 0.12) * 1.3 + uSide;
    return vec2(x, (0.5 - s) * 22.0);
  }
  void main() {
    float s = position.x + 0.5;
    vec2 here = centre(s);
    vec2 along = normalize(centre(s + 0.004) - here);
    vec2 across = vec2(-along.y, along.x);
    // Narrow where the strands meet, wide where they fan out.
    float pinch = 0.16 + 1.5 * pow(abs(sin(s * 4.6 + uScroll * 0.6 + uTime * 0.05)), 1.5);
    vec3 p = vec3(here + across * position.y * uWidth * pinch, sin(s * 7.0 + uScroll) * 1.4);
    vUv = vec2(s, position.y + 0.5);
    vPinch = pinch;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vPinch;
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    float strands = 0.0;
    for (int layer = 0; layer < 3; layer++) {
      float l = float(layer);
      float wobble = sin(vUv.x * (9.0 + l * 4.0) + uTime * 0.5 + l * 2.0) * 0.025;
      float lane = (vUv.y + wobble) * (17.0 + l * 21.0);
      float seed = hash(floor(lane) + l * 57.0);
      float line = smoothstep(0.16 + seed * 0.26, 0.0, abs(fract(lane) - 0.5));
      float flow = 0.3 + 0.7 * smoothstep(-0.2, 1.0, sin(vUv.x * (6.0 + seed * 11.0) - uTime * (0.5 + seed) + seed * 40.0));
      strands += line * flow * (0.2 + 0.8 * seed);
    }
    float edge = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float middle = (vUv.y - 0.5) * 3.0;
    float haze = exp(-middle * middle) * 0.34;
    float gathered = 0.55 / (0.32 + vPinch);
    float tint = 0.5 + 0.5 * sin(vUv.y * 7.0 + vUv.x * 8.0 - uTime * 0.2);
    vec3 color = mix(uColorA, uColorB, smoothstep(0.55, 0.95, tint));
    color = mix(color, uColorC, clamp(gathered - 0.85, 0.0, 0.6));
    float alpha = (strands * 0.62 + haze) * edge * min(1.5, gathered) * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, min(1.0, alpha));
    #include <colorspace_fragment>
  }
`;

const BRIGHTEST = 0.85;
// Behind text and cards the light steps back.
const BEHIND_TEXT = 0.42;

export function buildRibbon({ ramp, additive, place = "hero" }) {
  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uSide: { value: 3 },
    uWidth: { value: 7 },
    uColorA: { value: ramp[0] },
    uColorB: { value: ramp[1] },
    uColorC: { value: ramp[2] },
    uOpacity: { value: BRIGHTEST },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 220, 1), material);
  strip.frustumCulled = false;
  const root = new THREE.Group();
  root.add(strip);
  let currentPlace = place;
  let lastNow = null;

  return {
    root,
    tracked: [strip],
    kind: "ribbon",
    count: 1,
    // One strip whatever the density dial says.
    densityLocked: true,
    setForm(_form, nextPlace) {
      currentPlace = nextPlace;
    },
    update(time, { aspect, size, pointer, scroll, still }) {
      const now = performance.now() / 1000;
      const delta = lastNow === null ? 0 : Math.min(0.1, now - lastNow);
      const ease = still || lastNow === null ? 1 : 1 - Math.exp(-3.5 * delta);
      lastNow = now;
      uniforms.uTime.value = time;
      uniforms.uScroll.value += (scroll * 0.0017 + pointer.x * 0.12 - uniforms.uScroll.value) * ease;
      // On a wide screen the light passes beside the text, on a phone behind it.
      uniforms.uSide.value = aspect < 0.85 ? 0.6 : Math.min(4.2, aspect * 2.1);
      uniforms.uWidth.value = (aspect < 0.85 ? 5.2 : 7.4) * (0.55 + size * 0.075);
      const opacity = currentPlace === "hero" ? BRIGHTEST : BEHIND_TEXT;
      uniforms.uOpacity.value += (opacity - uniforms.uOpacity.value) * ease;
    },
  };
}
