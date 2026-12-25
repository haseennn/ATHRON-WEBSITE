/* ATHRON — holographic core (Three.js 0.170.0)
   Shader particles, inner vortex, white-gold heart, textured shell,
   8 broken segmented bands, inward streams, sparks and pulse waves.
   Lives strictly inside its own container. */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const AMBER = new THREE.Color('#d6a84b');
const HOT = new THREE.Color('#f0cf83');
const STEEL = new THREE.Color('#83c7ff');
const RED = new THREE.Color('#f04452');
const BG = 0x08090d;
const BOUND_RADIUS = 2.58;
const PULSE_PERIOD = 4.2;
const SHOCK_DURATION = 1.4;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - (1 - t) ** 3;

function randomDirection() {
  const u = Math.random() * 2 - 1;
  const theta = Math.random() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(theta), u, s * Math.sin(theta)];
}

/* Soft white-gold radial sprite, drawn once on a canvas. */
function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 250, 236, 1)');
  g.addColorStop(0.12, 'rgba(240, 207, 131, 0.92)');
  g.addColorStop(0.3, 'rgba(214, 168, 75, 0.42)');
  g.addColorStop(0.62, 'rgba(214, 168, 75, 0.08)');
  g.addColorStop(1, 'rgba(214, 168, 75, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* Eight broken bands: each is made of tiny tangential segments, radial ticks
   and glyph-like blocks. Every band turns on its own axis and speed. */
const BAND_SPECS = [
  { radius: 1.60, tilt: [0.18, 0.12, 0.0], speed: 0.19, wobble: 0.08, spans: [[0.1, 1.5], [2.0, 1.0], [3.5, 1.4], [5.4, 0.55]] },
  { radius: 1.86, tilt: [1.08, 0.36, 0.18], speed: -0.12, wobble: -0.06, spans: [[0.45, 1.35], [2.25, 1.2], [4.1, 1.45]] },
  { radius: 1.48, tilt: [-0.76, 0.68, 0.28], speed: 0.24, wobble: 0.05, spans: [[0.0, 0.95], [1.5, 1.25], [3.2, 0.85], [4.6, 1.15]] },
  { radius: 2.12, tilt: [0.6, -0.86, -0.38], speed: -0.09, wobble: 0.07, spans: [[0.8, 1.7], [3.2, 1.2], [5.0, 0.7]] },
  { radius: 1.72, tilt: [1.42, -0.28, 0.78], speed: 0.15, wobble: -0.09, spans: [[0.25, 1.15], [1.9, 0.8], [3.3, 1.5], [5.2, 0.5]] },
  { radius: 2.00, tilt: [-0.36, 1.2, -0.64], speed: -0.16, wobble: 0.06, spans: [[0.15, 1.05], [1.7, 1.5], [4.0, 0.9]] },
  { radius: 1.36, tilt: [0.92, 0.95, 0.46], speed: 0.28, wobble: -0.05, spans: [[0.5, 0.85], [1.8, 1.1], [3.4, 1.25], [5.1, 0.65]] },
  { radius: 2.26, tilt: [-1.18, -0.55, 0.3], speed: -0.11, wobble: 0.04, spans: [[0.3, 1.25], [2.0, 0.9], [3.6, 1.35], [5.5, 0.45]] },
];

function buildBand(spec, index, boxGeo, disposables) {
  const holder = new THREE.Group();
  holder.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
  const spinner = new THREE.Group();
  holder.add(spinner);

  const entries = [];
  const push = (angle, radius, radial, tangential, depth, z, hot) => {
    entries.push({ angle, radius, radial, tangential, depth, z, hot });
  };

  spec.spans.forEach(([start, length], spanIndex) => {
    // Thin backing arcs hold each broken band together visually.
    [-0.032, 0.032].forEach((offset) => {
      const pts = [];
      const steps = Math.max(16, Math.round(length * 28));
      for (let s = 0; s <= steps; s++) {
        const a = start + length * (s / steps);
        const r = spec.radius + offset;
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: offset < 0 ? AMBER : HOT,
        transparent: true,
        opacity: offset < 0 ? 0.24 : 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      spinner.add(new THREE.Line(geo, mat));
      disposables.push(geo, mat);
    });

    // Tiny tangential segments, with deliberate micro-breaks.
    const step = 0.055;
    for (let a = start, k = 0; a < start + length; a += step, k++) {
      if ((k + index + spanIndex) % 11 === 0) continue;
      const jitter = (Math.random() - 0.5) * 0.008;
      push(a, spec.radius + jitter, 0.018 + Math.random() * 0.012, step * 0.74, 0.025, (Math.random() - 0.5) * 0.014, k % 7 === 0);
      if (k % 3 === 0) {
        // A second, closer rail makes the band read as thick and layered.
        push(a, spec.radius - 0.046, 0.01, step * 0.62, 0.014, -0.008, false);
      }
    }

    // Radial ticks.
    for (let a = start + 0.07; a < start + length - 0.04; a += 0.23) {
      const r = spec.radius + (Math.random() > 0.5 ? 0.055 : -0.055);
      push(a, r, 0.085 + Math.random() * 0.04, 0.008, 0.012, 0, true);
    }

    // Glyph-like blocks: short clusters of tiny rectangles.
    for (let a = start + 0.16; a < start + length - 0.12; a += 0.42) {
      const cluster = 1 + Math.floor(Math.random() * 3);
      for (let c = 0; c < cluster; c++) {
        const aa = a + c * 0.026;
        push(
          aa,
          spec.radius + 0.085 + (Math.random() - 0.5) * 0.014,
          0.018 + Math.random() * 0.03,
          0.016 + Math.random() * 0.036,
          0.02,
          0.008,
          Math.random() > 0.55
        );
      }
    }
  });

  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.74,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(boxGeo, mat, entries.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  entries.forEach((e, i) => {
    dummy.position.set(Math.cos(e.angle) * e.radius, Math.sin(e.angle) * e.radius, e.z);
    dummy.rotation.set(0, 0, e.angle);
    dummy.scale.set(e.radial, e.tangential, e.depth);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if ((index === 3 || index === 7) && i % 13 === 0) {
      color.copy(RED).lerp(HOT, 0.18);
    } else {
      color.copy(e.hot ? HOT : AMBER).lerp(STEEL, e.hot ? 0 : 0.1);
    }
    mesh.setColorAt(i, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  spinner.add(mesh);
  disposables.push(mat);

  return { holder, spinner, mat, spec };
}

function spiralPoint(streamId, t, out) {
  const sr = lerp(2.42, 0.24, t);
  const sa = streamId * Math.PI * 2 + t * 8.6;
  const sy = Math.sin(sa * 0.85 + streamId * 12) * (0.55 * t + 0.15) * Math.cos(streamId * 3.1);
  out.set(Math.cos(sa) * sr, sy, Math.sin(sa) * sr);
  return out;
}

const PARTICLE_VERT = `
  attribute vec3 aScatter;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTone;
  attribute float aRole;
  attribute vec2 aData;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform vec3 uPointer;
  uniform float uPointerOn;
  uniform vec3 uShockOrigin;
  uniform float uShockAge;
  uniform float uPulse;
  uniform float uAttention;
  varying float vAlpha;
  varying float vTone;
  varying float vGlow;

  vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  vec3 rotY(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z);
  }

  void main() {
    vec3 pos = position;
    float glow = 0.0;

    if (aRole > 1.5 && aRole < 2.5) {
      // Inward spiral streams.
      float st = fract(aData.x + uTime * 0.17);
      float sid = aData.y;
      float sr = mix(2.42, 0.24, st);
      float sa = sid * 6.2831853 + st * 8.6 + uTime * 0.35;
      float sy = sin(sa * 0.85 + sid * 12.0) * (0.55 * st + 0.15) * cos(sid * 3.1);
      pos = vec3(cos(sa) * sr, sy, sin(sa) * sr);
      glow += (1.0 - st) * 0.32;
    } else if (aRole > 0.5 && aRole < 1.5) {
      // Differential inner vortex.
      float spin = uTime * (0.3 + (1.7 - length(position)) * 0.44);
      pos = rotY(position, spin);
      pos.xz *= 1.0 - 0.055 * sin(uTime * 0.6 + aPhase);
      glow += 0.12;
    } else if (aRole < 0.5) {
      // Textured outer shell, turning slowly.
      pos = rotY(position, uTime * 0.035);
    } else {
      // Loose surrounding dust and sparks.
      pos = rotY(position, uTime * 0.06);
    }

    vec3 f = vec3(
      snoise(pos * 1.15 + vec3(0.0, uTime * 0.19, 0.0)),
      snoise(pos * 1.45 + vec3(uTime * 0.14, 0.0, -uTime * 0.1)),
      snoise(pos * 0.95 + vec3(-uTime * 0.12, uTime * 0.08, 0.0))
    );
    float amp = aRole < 0.5 ? 0.055 : (aRole < 1.5 ? 0.095 : (aRole < 2.5 ? 0.024 : 0.14));
    pos += f * amp;

    // Assemble from dust on load, staggered by phase.
    float delay = aPhase * 0.28;
    float assembled = clamp((uProgress - delay) / max(0.01, 1.0 - delay), 0.0, 1.0);
    assembled = assembled * assembled * (3.0 - 2.0 * assembled);
    pos = mix(aScatter, pos, assembled);

    // Pointer repulsion.
    vec3 away = pos - uPointer;
    float pd = length(away);
    float rep = (1.0 - smoothstep(0.0, 0.9, pd)) * uPointerOn;
    pos += normalize(away + vec3(0.0001)) * rep * 0.46;
    glow += rep * 0.6;

    // Click / tap shockwave.
    if (uShockAge >= 0.0 && uShockAge < 1.4) {
      float waveR = uShockAge * 3.6;
      vec3 sdir = pos - uShockOrigin;
      float band = exp(-pow((length(sdir) - waveR) * 5.0, 2.0)) * (1.0 - uShockAge / 1.4);
      pos += normalize(sdir + vec3(0.0001)) * band * 0.38;
      glow += band * 1.1;
    }

    // Periodic pulse wave from the heart.
    if (uPulse >= 0.0 && uPulse < 1.0) {
      float pr = uPulse * 2.75;
      float pband = exp(-pow((length(pos) - pr) * 5.5, 2.0)) * (1.0 - uPulse);
      glow += pband * 0.85;
    }

    // Subtle attention state (pointer proximity).
    glow += uAttention * 0.10;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.1 + aPhase) + aPhase * 9.0);
    gl_PointSize = aSize * (1.0 + glow * 0.35) * uPixelRatio * (uScale / max(1.0, -mv.z));
    gl_Position = projectionMatrix * mv;
    vAlpha = (0.2 + 0.8 * assembled) * twinkle;
    vTone = aTone;
    vGlow = glow;
  }
`;

const PARTICLE_FRAG = `
  uniform vec3 uAmber;
  uniform vec3 uHot;
  uniform vec3 uSteel;
  uniform float uDim;
  varying float vAlpha;
  varying float vTone;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.3);
    float core = pow(1.0 - d * 2.0, 6.0);
    vec3 col = mix(uAmber, uHot, smoothstep(0.5, 1.0, vTone + vGlow * 0.55));
    col = mix(col, uSteel, (1.0 - smoothstep(0.0, 0.09, vTone)) * 0.35);
    float alpha = (soft * 0.68 + core * 0.45) * (0.68 + vGlow * 0.6) * vAlpha * uDim;
    gl_FragColor = vec4(col, alpha);
  }
`;

const SPARK_VERT = `
  attribute float aAlpha;
  uniform float uPixelRatio;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = 2.6 * uPixelRatio * (uScale / max(1.0, -mv.z));
    gl_Position = projectionMatrix * mv;
    vAlpha = aAlpha;
  }
`;

const SPARK_FRAG = `
  uniform float uDim;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float g = pow(1.0 - d * 2.0, 2.6);
    gl_FragColor = vec4(vec3(1.0, 0.89, 0.66), g * vAlpha * uDim);
  }
`;

export function createCore(container, options = {}) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  const attributes = { antialias: true, powerPreference: 'high-performance', alpha: true };
  const gl = canvas.getContext('webgl2', attributes) || canvas.getContext('webgl', attributes);
  if (!gl) {
    container.classList.add('is-fallback');
    return { available: false, dispose() {} };
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, powerPreference: 'high-performance', alpha: true });
  } catch (error) {
    container.classList.add('is-fallback');
    return { available: false, dispose() {} };
  }

  let width = Math.max(1, container.clientWidth);
  let height = Math.max(1, container.clientHeight);
  const isPhone = window.innerWidth < 640;
  // Software rasterisers and modest GPUs skip bloom and use a lower pixel ratio
  // so the surrounding UI stays responsive.
  let software = false;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    software = /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(gpuName);
  } catch (_) { /* extension unavailable - assume hardware */ }
  const lowPower = isPhone || software || (navigator.hardwareConcurrency || 4) <= 4;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, software ? 1 : isPhone ? 1.1 : lowPower ? 1.15 : 1.25);

  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  renderer.setClearAlpha(0);
  renderer.toneMapping = THREE.NoToneMapping;
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  let cameraDistance = fitDistance(width, height);
  camera.position.set(0, 0, cameraDistance);

  function fitDistance(w, h) {
    const vFov = (42 * Math.PI) / 180;
    const aspect = w / h;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    return (BOUND_RADIUS / Math.sin(Math.min(vFov, hFov) / 2)) * 1.16;
  }

  let composer = null;
  // Transparent clear so the orb blends into the page background (no black box).
  // Skip bloom on low-power devices to keep the hero responsive.
  const useBloom = !isPhone && !software && !lowPower;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    const renderPass = new RenderPass(scene, camera);
    renderPass.clearAlpha = 0;
    composer.addPass(renderPass);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.2, 0.26, 0.84));
    composer.addPass(new OutputPass());
  }
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.outline = 'none';
  container.appendChild(renderer.domElement);

  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);
  scene.add(root);
  const disposables = [];

  // ---- Shader particles: shell, vortex, streams, dust ----
  const count = software || isPhone ? 5000 : lowPower ? 10000 : 15000;
  const target = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const tones = new Float32Array(count);
  const roles = new Float32Array(count);
  const data = new Float32Array(count * 2);
  const STREAM_COUNT = 12;
  const tmpVec = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const d = randomDirection();
    const r = Math.random();
    let role = 0;
    let radius;

    if (r < 0.46) {
      role = 0; // textured outer shell, Fibonacci-like distribution with banding
      const k = i / count;
      const y = 1 - k * 2;
      const s = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.399963229728653;
      const band = 0.5 + 0.5 * Math.sin(theta * 5 + y * 9);
      radius = 1.64 + band * 0.26 + (Math.random() - 0.5) * 0.16;
      if (Math.random() > 0.94) radius = 1.98 + Math.random() * 0.28;
      target[i3] = s * Math.cos(theta) * radius;
      target[i3 + 1] = y * radius;
      target[i3 + 2] = s * Math.sin(theta) * radius;
      sizes[i] = 0.7 + Math.random() * 1.15;
    } else if (r < 0.72) {
      role = 1; // swirling inner vortex + bright heart dust
      const arm = i % 7;
      const t = Math.random();
      if (Math.random() < 0.14) {
        radius = 0.08 + Math.random() * 0.34;
        const a = Math.random() * Math.PI * 2;
        const u = Math.random() * 2 - 1;
        const sr = Math.sqrt(1 - u * u);
        target[i3] = sr * Math.cos(a) * radius;
        target[i3 + 1] = u * radius;
        target[i3 + 2] = sr * Math.sin(a) * radius;
        tones[i] = 0.85 + Math.random() * 0.15;
      } else {
        radius = 0.36 + Math.pow(t, 0.82) * 1.24;
        const angle = arm * ((Math.PI * 2) / 7) + t * 6.4 + (Math.random() - 0.5) * 0.5;
        target[i3] = Math.cos(angle) * radius;
        target[i3 + 1] = (Math.random() - 0.5) * (0.22 + t * 0.5) * Math.cos(angle * 0.5);
        target[i3 + 2] = Math.sin(angle) * radius;
      }
      sizes[i] = 0.75 + Math.random() * 1.3;
    } else if (r < 0.9) {
      role = 2; // inward spiralling streams; shader recomputes position from aData
      const t = Math.random();
      const sid = Math.floor(Math.random() * STREAM_COUNT) / STREAM_COUNT;
      data[i * 2] = t;
      data[i * 2 + 1] = sid;
      spiralPoint(sid, t, tmpVec);
      target[i3] = tmpVec.x;
      target[i3 + 1] = tmpVec.y;
      target[i3 + 2] = tmpVec.z;
      sizes[i] = 0.9 + Math.random() * 1.5;
      tones[i] = 0.65 + Math.random() * 0.35;
    } else {
      role = 3; // loose dust and sparks
      radius = 0.7 + Math.random() * 1.7;
      target[i3] = d[0] * radius;
      target[i3 + 1] = d[1] * radius;
      target[i3 + 2] = d[2] * radius;
      sizes[i] = 0.55 + Math.random() * 1.1;
    }

    roles[i] = role;
    if (r < 0.46 || role === 1 || role === 3) {
      tones[i] = Math.random() > 0.92 ? 0.04 + Math.random() * 0.05 : 0.2 + Math.random() * 0.8;
    }
    phases[i] = Math.random();

    const sd = randomDirection();
    const sr = 3.0 + Math.random() * 3.4;
    scatter[i3] = sd[0] * sr;
    scatter[i3 + 1] = sd[1] * sr;
    scatter[i3 + 2] = sd[2] * sr;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(target, 3));
  particleGeo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
  particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  particleGeo.setAttribute('aTone', new THREE.BufferAttribute(tones, 1));
  particleGeo.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
  particleGeo.setAttribute('aData', new THREE.BufferAttribute(data, 2));

  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: reducedMotion ? 1 : 0 },
      uPixelRatio: { value: pixelRatio },
      uScale: { value: isPhone ? 11.5 : 10.5 },
      uPointer: { value: new THREE.Vector3(99, 99, 99) },
      uPointerOn: { value: 0 },
      uShockOrigin: { value: new THREE.Vector3() },
      uShockAge: { value: -1 },
      uPulse: { value: -1 },
      uDim: { value: 1 },
      uAttention: { value: 0 },
      uAmber: { value: AMBER },
      uHot: { value: HOT },
      uSteel: { value: STEEL },
    },
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  pivot.add(new THREE.Points(particleGeo, particleMat));
  disposables.push(particleGeo, particleMat);

  // ---- Eight thick broken bands ----
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(boxGeo);
  const bands = BAND_SPECS.map((spec, i) => {
    const band = buildBand(spec, i, boxGeo, disposables);
    pivot.add(band.holder);
    return band;
  });

  // ---- Spiral stream guide lines ----
  for (let s = 0; s < STREAM_COUNT; s++) {
    const sid = s / STREAM_COUNT;
    const pts = [];
    const cols = [];
    const c = new THREE.Color();
    for (let k = 0; k <= 72; k++) {
      const t = k / 72;
      spiralPoint(sid, t, tmpVec);
      pts.push(tmpVec.clone());
      if (s % 6 === 0) c.copy(STEEL).lerp(HOT, t * 0.45);
      else if (s % 6 === 3) c.copy(RED).lerp(AMBER, 0.55 + t * 0.35);
      else c.copy(AMBER).lerp(HOT, t * 0.7);
      cols.push(c.r, c.g, c.b);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pivot.add(new THREE.Line(geo, mat));
    disposables.push(geo, mat);
  }

  // ---- Sparks travelling along the streams ----
  const sparkCount = isPhone ? 40 : lowPower ? 84 : 120;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkAlpha = new Float32Array(sparkCount);
  const sparkMeta = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkMeta.push({
      sid: Math.floor(Math.random() * STREAM_COUNT) / STREAM_COUNT,
      phase: Math.random(),
      speed: 0.14 + Math.random() * 0.2,
    });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(sparkAlpha, 1));
  const sparkMat = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: pixelRatio }, uScale: { value: isPhone ? 11.5 : 10.5 }, uDim: { value: 1 } },
    vertexShader: SPARK_VERT,
    fragmentShader: SPARK_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  pivot.add(new THREE.Points(sparkGeo, sparkMat));
  disposables.push(sparkGeo, sparkMat);

  // ---- White-gold heart and restrained halo ----
  const glowTexture = makeGlowTexture();
  const glowMat = new THREE.SpriteMaterial({
    map: glowTexture, color: HOT, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.setScalar(1.18);
  pivot.add(glow);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTexture, color: AMBER, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(2.7);
  pivot.add(halo);

  const heartGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const heartMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  pivot.add(new THREE.Mesh(heartGeo, heartMat));
  disposables.push(glowTexture, glowMat, haloMat, heartGeo, heartMat);

  // ---- Expanding pulse ring ----
  const ringGeo = new THREE.RingGeometry(0.985, 1.0, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: HOT, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(ringGeo, ringMat);
  root.add(pulseRing);
  disposables.push(ringGeo, ringMat);

  // ---- Interaction state ----
  let elapsed = reducedMotion ? 2.4 : 0;
  let tabVisible = !document.hidden;
  let canvasVisible = true;
  let rafId = null;
  let lastFrame = performance.now();

  let dragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTime = 0;
  let lastX = 0;
  let lastY = 0;
  let dragX = 0;
  let dragY = 0;
  let velX = 0;
  let velY = 0;
  let pointerOnTarget = 0;
  let pointerOn = 0;
  let attention = 0;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let pointerTiltTargetX = 0;
  let pointerTiltTargetY = 0;
  const pointerLocal = new THREE.Vector3(99, 99, 99);
  const pointerTarget = new THREE.Vector3(99, 99, 99);
  const shockOrigin = new THREE.Vector3();
  let shockAge = -1;
  let lastPulseCycle = -1;
  let pulseValue = -1;

  // ---- Voice / intro state (driven externally) ----
  // mode: 'idle' | 'awaiting' | 'awakening' | 'speaking'
  let voiceMode = 'idle';
  let voiceEnergyTarget = 0;
  let voiceEnergy = 0;
  let awakenLevel = 0;
  let speakLevel = 0;
  let nextSpeakPulse = 0;

  function toLocal(clientX, clientY, out) {
    const rect = container.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
    const vFov = (camera.fov * Math.PI) / 180;
    const world = new THREE.Vector3(
      nx * Math.tan(vFov / 2) * camera.aspect * cameraDistance,
      ny * Math.tan(vFov / 2) * cameraDistance,
      0
    );
    pivot.updateMatrixWorld(true);
    return pivot.worldToLocal(out.copy(world));
  }

  function triggerShock(localPoint) {
    if (reducedMotion) return;
    shockOrigin.copy(localPoint || new THREE.Vector3());
    if (shockOrigin.length() > 2.2) shockOrigin.setLength(2.2);
    shockAge = 0;
  }

  function setVoiceMode(mode) {
    const allowed = ['idle', 'awaiting', 'awakening', 'speaking'];
    voiceMode = allowed.includes(mode) ? mode : 'idle';
    if (voiceMode === 'idle') {
      voiceEnergyTarget = 0;
    } else if (voiceMode === 'awaiting') {
      voiceEnergyTarget = 0.12;
    } else if (voiceMode === 'awakening') {
      voiceEnergyTarget = 0.35;
    }
  }

  function setVoiceEnergy(level) {
    const n = Number(level);
    if (!Number.isFinite(n)) return;
    voiceEnergyTarget = clamp(n, 0, 1);
  }

  function onPointerDown(e) {
    if (reducedMotion) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    dragStartX = lastX = e.clientX;
    dragStartY = lastY = e.clientY;
    dragStartTime = performance.now();
    velX = velY = 0;
    try { container.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  }

  function onPointerMove(e) {
    if (reducedMotion) return;
    const rect = container.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (inside) {
      toLocal(e.clientX, e.clientY, pointerTarget);
      pointerOnTarget = e.pointerType === 'touch' ? 0.35 : 1;
      if (e.pointerType !== 'touch') {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTiltTargetY = nx * 0.18;
        pointerTiltTargetX = ny * 0.12;
      }
    } else {
      pointerOnTarget = 0;
      pointerTiltTargetX = 0;
      pointerTiltTargetY = 0;
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    if (e.pointerType === 'touch' && Math.abs(dx) < Math.abs(dy) && !dragMoved) return;
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) dragMoved = true;
    dragY += dx * 0.007;
    dragX = clamp(dragX + dy * 0.005, -0.62, 0.62);
    velY = dx * 0.0011;
    velX = dy * 0.0008;
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    try { container.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    if (!dragMoved && performance.now() - dragStartTime < 450) {
      triggerShock(toLocal(e.clientX, e.clientY, new THREE.Vector3()));
    }
  }

  function onPointerLeave() {
    pointerOnTarget = 0;
    pointerTiltTargetX = 0;
    pointerTiltTargetY = 0;
  }

  function onKeyDown(e) {
    if (reducedMotion) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerShock(new THREE.Vector3());
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      velY += e.key === 'ArrowLeft' ? -0.02 : 0.02;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      velX += e.key === 'ArrowUp' ? -0.015 : 0.015;
    }
  }

  function onResize() {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    cameraDistance = fitDistance(width, height);
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, cameraDistance);
    camera.lookAt(0, 0, 0);
    renderer.setSize(width, height);
    if (composer) composer.setSize(width, height);
    if (reducedMotion) renderOnce();
  }

  function onVisibility() {
    tabVisible = !document.hidden;
    updateLoop();
  }

  function onContextLost(e) {
    e.preventDefault();
    stopLoop();
    container.classList.add('is-fallback');
    canvas.remove();
  }

  function updateLoop() {
    const shouldRun = tabVisible && canvasVisible && !reducedMotion;
    if (shouldRun && rafId === null) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId !== null) {
      stopLoop();
    }
    if (reducedMotion) renderOnce();
  }

  function stopLoop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function renderOnce() {
    applyFrame(0, elapsed);
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  function tick(now) {
    rafId = null;
    if (software && now - lastFrame < 32) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    elapsed += dt;
    applyFrame(dt, elapsed);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    updateLoop();
  }

  function applyFrame(dt, time) {
    const progress = reducedMotion ? 1 : easeOutCubic(clamp(time / 2.2, 0, 1));
    pointerOn = lerp(pointerOn, pointerOnTarget, reducedMotion ? 1 : Math.min(1, dt * 6));
    pointerLocal.lerp(pointerTarget, reducedMotion ? 1 : Math.min(1, dt * 8));

    // Voice-driven state smoothing.
    const awakenTarget = voiceMode === 'awakening' ? 1 : voiceMode === 'speaking' ? 1 : voiceMode === 'awaiting' ? 0.45 : 0;
    const speakTarget = voiceMode === 'speaking' ? 1 : 0;
    awakenLevel = lerp(awakenLevel, awakenTarget, reducedMotion ? 1 : 1 - Math.exp(-dt * (voiceMode === 'idle' ? 1.8 : 2.4)));
    speakLevel = lerp(speakLevel, speakTarget, reducedMotion ? 1 : 1 - Math.exp(-dt * (speakTarget ? 3.2 : 2.0)));
    const energyTarget = voiceMode === 'speaking'
      ? clamp(0.35 + voiceEnergyTarget * 0.75, 0, 1)
      : voiceMode === 'awakening'
        ? 0.35
        : voiceMode === 'awaiting'
          ? (0.14 + 0.06 * (0.5 + 0.5 * Math.sin(time * 1.6)))
          : 0;
    voiceEnergy = lerp(voiceEnergy, energyTarget, reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5));

    // During speech, emit gentle periodic pulses for a "living" response.
    if (!reducedMotion && voiceMode === 'speaking' && time >= nextSpeakPulse) {
      triggerShock(new THREE.Vector3(0, 0, 0));
      nextSpeakPulse = time + 1.15 + Math.random() * 0.9;
    }
    if (voiceMode !== 'speaking') nextSpeakPulse = time + 0.4;

    const responseBoost = shockAge >= 0 ? (1 - shockAge / SHOCK_DURATION) * 0.9 : 0;
    const targetAttention = clamp(pointerOn * 0.75 + responseBoost + awakenLevel * 0.35 + voiceEnergy * 0.45, 0, 1.35);
    attention = lerp(attention, targetAttention, reducedMotion ? 1 : Math.min(1, dt * 4));

    pointerTiltX = lerp(pointerTiltX, pointerTiltTargetX, reducedMotion ? 1 : Math.min(1, dt * 2.2));
    pointerTiltY = lerp(pointerTiltY, pointerTiltTargetY, reducedMotion ? 1 : Math.min(1, dt * 2.2));

    if (!dragging && !reducedMotion) {
      dragX = clamp(dragX + velX, -0.62, 0.62);
      dragY += velY;
      velX *= 0.92;
      velY *= 0.92;
      // Gentle drift back toward neutral when there is no pointer influence.
      const settle = 1 - clamp(pointerOn * 1.2, 0, 1);
      dragX = lerp(dragX, 0, Math.min(1, dt * 0.18 * settle));
    }

    // Subtle voice-driven motion gives the core a sense of awareness.
    const voiceSway = reducedMotion ? 0 : (awakenLevel * 0.04 * Math.sin(time * 0.55) + speakLevel * 0.02 * Math.sin(time * 1.8));
    const targetRotX = clamp(dragX + (dragging ? 0 : pointerTiltX * 0.45) + voiceSway * 0.4, -0.72, 0.72);
    const targetRotY = dragY + (dragging ? 0 : pointerTiltY * 0.35) + voiceSway;
    pivot.rotation.x = lerp(pivot.rotation.x, targetRotX, reducedMotion ? 1 : Math.min(1, dt * 5));
    pivot.rotation.y = lerp(pivot.rotation.y, targetRotY, reducedMotion ? 1 : Math.min(1, dt * 5));

    // Periodic pulse wave, synchronized in shader and ring mesh.
    const basePulsePeriod = PULSE_PERIOD;
    const pulsePeriod = voiceMode === 'speaking' ? 2.4 : voiceMode === 'awakening' ? 3.0 : basePulsePeriod;
    const cycle = reducedMotion ? -1 : Math.floor(time / pulsePeriod);
    if (cycle !== lastPulseCycle && cycle >= 0) lastPulseCycle = cycle;
    pulseValue = cycle >= 0 ? (time % pulsePeriod) / (voiceMode === 'speaking' ? 1.5 : 1.9) : -1;
    if (pulseValue >= 0 && pulseValue <= 1) {
      const r = lerp(0.18, 2.58, easeOutCubic(pulseValue));
      pulseRing.scale.setScalar(r);
      pulseRing.quaternion.copy(camera.quaternion);
      const pulseOpacity = (voiceMode === 'speaking' ? 0.28 : voiceMode === 'awakening' ? 0.24 : 0.2) * (1 - pulseValue) ** 1.5;
      pulseRing.material.opacity = pulseOpacity;
    } else {
      pulseRing.material.opacity = 0;
    }

    if (shockAge >= 0) {
      shockAge += dt;
      if (shockAge > SHOCK_DURATION) shockAge = -1;
    }

    particleMat.uniforms.uTime.value = time;
    particleMat.uniforms.uProgress.value = progress;
    particleMat.uniforms.uPointer.value.copy(pointerLocal);
    particleMat.uniforms.uPointerOn.value = pointerOn;
    particleMat.uniforms.uShockOrigin.value.copy(shockOrigin);
    particleMat.uniforms.uShockAge.value = shockAge;
    particleMat.uniforms.uPulse.value = pulseValue;
    particleMat.uniforms.uAttention.value = attention;

    // Sparks flowing inward along the spiral streams.
    for (let i = 0; i < sparkCount; i++) {
      const m = sparkMeta[i];
      const speedMul = 1 + speakLevel * 0.45 + awakenLevel * 0.2;
      const t = reducedMotion ? m.phase : (m.phase + time * m.speed * speedMul) % 1;
      spiralPoint(m.sid, t, tmpVec);
      sparkPos[i * 3] = tmpVec.x;
      sparkPos[i * 3 + 1] = tmpVec.y;
      sparkPos[i * 3 + 2] = tmpVec.z;
      sparkAlpha[i] = Math.sin(t * Math.PI) * (0.9 + speakLevel * 0.2);
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.aAlpha.needsUpdate = true;

    // Bands turning on their own axes (attention/voice subtly accelerates, response adds a brief lift).
    const intro = reducedMotion ? 1 : progress;
    const speedBoost = 1 + attention * 0.35 + awakenLevel * 0.35 + speakLevel * 0.55;
    bands.forEach((band) => {
      if (!reducedMotion) {
        band.spinner.rotation.z += band.spec.speed * dt * speedBoost;
        band.holder.rotation.y += band.spec.wobble * dt * (1 + attention * 0.2 + speakLevel * 0.35);
        band.holder.rotation.x += band.spec.wobble * 0.25 * dt;
      }
      band.mat.opacity = clamp((0.74 + attention * 0.08 + responseBoost * 0.1 + awakenLevel * 0.12 + speakLevel * 0.08) * intro, 0, 1);
      band.holder.scale.setScalar(lerp(0.86, 1, intro) * (1 + attention * 0.01 + awakenLevel * 0.015 + speakLevel * 0.01));
    });

    const breath = reducedMotion ? 0 : Math.sin(time * (0.85 + speakLevel * 0.55));
    const speakPulse = reducedMotion ? 0 : (0.5 + 0.5 * Math.sin(time * 2.4)) * speakLevel * (0.25 + voiceEnergy * 0.35);
    const pulseGlow = 1 + attention * 0.12 + responseBoost * 0.18 + awakenLevel * 0.18 + speakPulse;
    glow.scale.setScalar((1.18 + breath * 0.09 + speakLevel * 0.08) * intro * pulseGlow);
    glowMat.opacity = clamp((0.72 + breath * 0.06 + attention * 0.08 + responseBoost * 0.12 + awakenLevel * 0.12 + speakLevel * 0.1) * intro, 0, 1);
    haloMat.opacity = clamp((0.12 + breath * 0.02 + attention * 0.03 + awakenLevel * 0.08 + speakLevel * 0.06) * intro, 0, 0.34);
    halo.scale.setScalar((2.7 + attention * 0.12 + awakenLevel * 0.2 + speakPulse * 0.25) * intro);
    sparkMat.uniforms.uDim.value = intro * (1 + attention * 0.15 + speakLevel * 0.25);
    particleMat.uniforms.uDim.value = 1 + attention * 0.08 + awakenLevel * 0.1 + speakLevel * 0.12;
  }

  container.setAttribute('tabindex', '0');
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', options.label || 'ATHRON holographic core — drag to spin, click for a pulse');

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onContextLost);

  const ro = 'ResizeObserver' in window ? new ResizeObserver(onResize) : null;
  if (ro) ro.observe(container);

  const observer = new IntersectionObserver((entries) => {
    canvasVisible = entries[0].isIntersecting;
    updateLoop();
  }, { threshold: 0 });
  observer.observe(container);

  onResize();
  renderOnce();
  updateLoop();

  return {
    available: true,
    pulse() { triggerShock(new THREE.Vector3()); },
    setVoiceMode(mode) { setVoiceMode(mode); },
    setVoiceEnergy(level) { setVoiceEnergy(level); },
    dispose() {
      stopLoop();
      observer.disconnect();
      if (ro) ro.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      disposables.forEach((item) => item.dispose && item.dispose());
      if (composer) composer.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

