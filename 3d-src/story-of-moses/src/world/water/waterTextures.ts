import * as THREE from 'three';
import { GLSL_COMMON } from '../shaders/chunks';

/**
 * Procedural, tileable detail textures for water, generated once on the GPU.
 * Using textures (with mipmaps and anisotropic filtering) instead of evaluating
 * fine noise per pixel keeps foam and ripples crisp up close and free of
 * shimmering in the distance.
 *
 *  foam   (RGBA8): R = foam lace / bubbles, G = foam height, B = falling-sheet streaks, A = soft variation
 *  falls  (RGBA8): water falling (v runs with the flow): R = how white it is, GB = its slope across and along, A = clumps
 */
export interface WaterTextures {
  foam: THREE.Texture;
  falls: THREE.Texture;
  dispose(): void;
}

const PERIODIC = /* glsl */ `
${GLSL_COMMON}
float hashP(vec2 c, vec2 P) { return hash12(mod(c, P) + 0.17); }
vec2 hash2P(vec2 c, vec2 P) { return hash22(mod(c, P) + 0.31); }
float vnoiseP(vec2 p, vec2 P) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashP(i, P), hashP(i + vec2(1.0, 0.0), P), u.x),
             mix(hashP(i + vec2(0.0, 1.0), P), hashP(i + vec2(1.0, 1.0), P), u.x), u.y);
}
float fbmP(vec2 uv, float base) {
  float s = 0.0; float a = 0.5; float n = base; float norm = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoiseP(uv * n, vec2(n)); norm += a; n *= 2.0; a *= 0.5; }
  return s / norm;
}
/** Periodic Worley noise: x = distance to nearest feature, y = to second nearest. */
vec2 worleyP(vec2 uv, float cells) {
  vec2 p = uv * cells;
  vec2 i = floor(p);
  vec2 f = fract(p);
  float F1 = 8.0;
  float F2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 n = vec2(float(x), float(y));
      vec2 o = hash2P(i + n, vec2(cells));
      vec2 d = n + o - f;
      float dd = dot(d, d);
      if (dd < F1) { F2 = F1; F1 = dd; } else if (dd < F2) { F2 = dd; }
    }
  }
  return sqrt(vec2(F1, F2));
}
`;

const FOAM_FRAG = /* glsl */ `
${PERIODIC}
varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  float dens = fbmP(uv + 0.13, 4.0);
  // Lace: bright filaments along the borders of foam cells, at two scales.
  vec2 w1 = worleyP(uv, 7.0);
  vec2 w2 = worleyP(uv + 0.37, 19.0);
  float lace1 = 1.0 - smoothstep(0.0, 0.16, w1.y - w1.x);
  float lace2 = 1.0 - smoothstep(0.0, 0.12, w2.y - w2.x);
  // Bubbles: small dark holes inside the foam.
  vec2 w3 = worleyP(uv + 0.71, 52.0);
  float holes = smoothstep(0.12, 0.3, w3.x);
  float patches = smoothstep(0.55, 0.78, dens);
  float foam = clamp((lace1 * 0.65 + lace2 * 0.55) * smoothstep(0.25, 0.6, dens) + patches, 0.0, 1.0);
  foam *= 0.55 + 0.45 * holes;
  float height = foam * 0.7 + (1.0 - w2.x) * 0.3;
  // Streaks of falling sheets: stretched vertically.
  float streak = vnoiseP(vec2(uv.x * 64.0, uv.y * 3.0), vec2(64.0, 3.0)) * 0.7 + vnoiseP(vec2(uv.x * 23.0, uv.y * 2.0 + 0.5), vec2(23.0, 2.0)) * 0.3;
  gl_FragColor = vec4(foam, height, streak, fbmP(uv + 0.61, 2.0));
}
`;

/**
 * Falling water: ropes and threads that fork and join, gathered in clumps which are dense at
 * their lower edge and trail off upwards, like the pulses in a great waterfall.
 */
const FALLS_FRAG = /* glsl */ `
${PERIODIC}
varying vec2 vUv;
float ridge(float n) { return 1.0 - abs(n * 2.0 - 1.0); }
float clumps(vec2 uv) {
  float c = 0.0;
  // Each cell holds one falling clump: a sharp head below, a long tail above.
  for (int k = 0; k < 3; k++) {
    float nx = k == 0 ? 7.0 : k == 1 ? 13.0 : 23.0;
    float ny = k == 0 ? 3.0 : k == 1 ? 4.0 : 6.0;
    vec2 p = uv * vec2(nx, ny) + vec2(float(k) * 0.37, 0.0);
    vec2 i = floor(p);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 cell = i + vec2(float(x), float(y));
      vec2 o = hash2P(cell + float(k) * 19.0, vec2(nx, ny));
      vec2 d = p - cell - o;
      float w = 0.24 + 0.3 * o.y;
      float along = d.y > 0.0 ? exp(-d.y * 2.6) : exp(d.y * 11.0);
      c = max(c, exp(-d.x * d.x / (w * w) * (1.0 + 1.6 * max(d.y, 0.0))) * along * (0.6 + 0.4 * o.x));
    }
  }
  return c;
}
float fallsH(vec2 uv) {
  float w1 = vnoiseP(uv * vec2(9.0, 3.0), vec2(9.0, 3.0)) - 0.5;
  float w2 = vnoiseP(uv * vec2(21.0, 7.0) + 3.0, vec2(21.0, 7.0)) - 0.5;
  float x = uv.x + w1 * 0.05 + w2 * 0.018;
  float ropes = ridge(vnoiseP(vec2(x * 26.0, uv.y * 3.0), vec2(26.0, 3.0)));
  float strands = ridge(vnoiseP(vec2(x * 58.0, uv.y * 6.0 + 1.3), vec2(58.0, 6.0)));
  float threads = vnoiseP(vec2(x * 140.0, uv.y * 11.0), vec2(140.0, 11.0));
  float hairs = vnoiseP(vec2(x * 290.0, uv.y * 26.0), vec2(290.0, 26.0));
  float c = clumps(vec2(x, uv.y));
  float body = ropes * ropes * 0.32 + strands * strands * 0.26 + threads * 0.24 + hairs * 0.18;
  return clamp(body * (0.55 + 0.75 * c) + c * 0.26, 0.0, 1.0);
}
void main() {
  float e = 1.0 / 1024.0;
  float h = fallsH(vUv);
  float hx = fallsH(vUv + vec2(e, 0.0));
  float hy = fallsH(vUv + vec2(0.0, e * 3.0));
  gl_FragColor = vec4(smoothstep(0.08, 0.86, h), clamp(0.5 + (h - hx) * 2.4, 0.0, 1.0), clamp(0.5 + (h - hy) * 2.4, 0.0, 1.0), clumps(vUv));
}
`;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

function bake(renderer: THREE.WebGLRenderer, frag: string, size: number): THREE.WebGLRenderTarget {
  const target = new THREE.WebGLRenderTarget(size, size, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  });
  target.texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  target.texture.colorSpace = THREE.NoColorSpace;
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const prev = renderer.getRenderTarget();
  const prevTone = renderer.toneMapping;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(prev);
  renderer.toneMapping = prevTone;
  quad.geometry.dispose();
  material.dispose();
  return target;
}

export function generateWaterTextures(renderer: THREE.WebGLRenderer, size = 1024): WaterTextures {
  const foam = bake(renderer, FOAM_FRAG, size);
  const falls = bake(renderer, FALLS_FRAG, size);
  foam.texture.userData.shared = true;
  falls.texture.userData.shared = true;
  return {
    foam: foam.texture,
    falls: falls.texture,
    dispose() {
      foam.dispose();
      falls.dispose();
    },
  };
}
