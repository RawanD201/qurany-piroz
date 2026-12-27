import * as THREE from 'three';
import type { SharedUniforms } from '../sharedUniforms';
import { createRng } from '../../core/noise';
import { GLSL_COMMON, GLSL_FOG, GLSL_OUTPUT, GLSL_SEA, GLSL_SHARED_UNIFORMS, GLSL_WALL_SHADOW } from '../shaders/chunks';

/** Uniforms shared by all particle systems (point size scale etc.). */
export interface ParticleUniforms {
  [name: string]: THREE.IUniform;
  /** Pixels per metre at distance 1 (drawing-buffer height / (2 tan(fov/2))). */
  uPxScale: THREE.IUniform<number>;
  /** Maximum point size in pixels supported / allowed. */
  uMaxPx: THREE.IUniform<number>;
  /** Drawing-buffer size in pixels (for streaks). */
  uViewport: THREE.IUniform<THREE.Vector2>;
  /** Global intensity multiplier (0 hides). */
  uIntensity: THREE.IUniform<number>;
  /** Along-passage centre of the particle window (follows the camera). */
  uWindowS: THREE.IUniform<number>;
  /** Reduced motion: 1 slows motion down. */
  uCalm: THREE.IUniform<number>;
}

export function createParticleUniforms(): ParticleUniforms {
  return {
    uPxScale: { value: 800 },
    uMaxPx: { value: 160 },
    uViewport: { value: new THREE.Vector2(1280, 800) },
    uIntensity: { value: 1 },
    uWindowS: { value: 0 },
    uCalm: { value: 0 },
  };
}

const PARTICLE_UNIFORM_DECL = /* glsl */ `
uniform float uPxScale;
uniform float uMaxPx;
uniform vec2 uViewport;
uniform float uIntensity;
uniform float uWindowS;
uniform float uCalm;
`;

export interface ParticleMaterialOptions {
  name: string;
  /** GLSL declarations for the vertex shader (attributes, helpers). */
  vertexPars?: string;
  /**
   * Vertex body. Must set: `vec3 pos` (world), `float sizeM` (world size in metres),
   * `float alpha` (0..1) and `vec3 color` (linear, pre-lighting). May set
   * `float ageOut` (0..1 normalised age; mist dissolves as it ages).
   */
  vertexBody: string;
  /**
   * Sprite shape: 'mist' irregular, wind-torn wisp that dissolves with age;
   * 'drop' small bright droplet; 'speck' tiny dark dot.
   */
  shape?: 'mist' | 'drop' | 'speck';
  blending?: THREE.Blending;
  extraUniforms?: Record<string, THREE.IUniform>;
}

let wisps: THREE.DataTexture | null = null;

/**
 * The billows of mist, dust and spray, worked out once: r three octaves of noise (14, 31 and 66
 * waves across the tile), g and b the slope of the broadest, a fine grain.
 */
function wispTexture(): THREE.DataTexture {
  if (wisps) return wisps;
  const N = 256;
  const rng = createRng(6137);
  const field = (cells: number): ((x: number, y: number) => number) => {
    const v = Float32Array.from({ length: cells * cells }, () => rng());
    const at = (i: number, j: number): number => v[(((j % cells) + cells) % cells) * cells + (((i % cells) + cells) % cells)];
    const ease = (t: number): number => t * t * (3 - 2 * t);
    return (x, y) => {
      const [u, w] = [(x / N) * cells, (y / N) * cells];
      const [i, j] = [Math.floor(u), Math.floor(w)];
      const [a, b] = [ease(u - i), ease(w - j)];
      return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    };
  };
  const [broad, middle, small, grain, grit] = [14, 31, 66, 62, 128].map(field);
  const d = 0.35 * (N / 14);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      data[k] = 255 * (broad(x, y) * 0.55 + middle(x, y) * 0.3 + small(x, y) * 0.15);
      data[k + 1] = 127.5 + 127.5 * (broad(x + d, y) - broad(x - d, y));
      data[k + 2] = 127.5 + 127.5 * (broad(x, y + d) - broad(x, y - d));
      data[k + 3] = 255 * (grain(x, y) * 0.6 + grit(x, y) * 0.4);
    }
  }
  wisps = new THREE.DataTexture(data, N, N);
  wisps.wrapS = wisps.wrapT = THREE.RepeatWrapping;
  wisps.minFilter = THREE.LinearMipmapLinearFilter;
  wisps.magFilter = THREE.LinearFilter;
  wisps.generateMipmaps = true;
  wisps.needsUpdate = true;
  return wisps;
}

/**
 * Builds a ShaderMaterial for GPU-animated Points. All motion happens in the
 * vertex shader from static per-particle seeds and the shared clock, so there
 * is no per-frame CPU work regardless of particle count.
 */
export function createParticleMaterial(shared: SharedUniforms, pu: ParticleUniforms, opts: ParticleMaterialOptions): THREE.ShaderMaterial {
  const shape = opts.shape ?? 'mist';
  const shapeCode =
    shape === 'mist'
      ? /* glsl */ `
        // Irregular wisp: rotated, noise-eroded, thinning as it ages. Never a clean circle.
        float ang = vSeed * 6.2831 + vAge * (vSeed - 0.5) * 2.0;
        mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 q = rot * c;
        q.x *= 0.75 + 0.5 * fract(vSeed * 7.3);
        float r = length(q);
        float edge = 1.0 - smoothstep(0.35, 1.0, r);
        if (edge <= 0.0) discard;
        vec2 drift = vec2(vSeed * 2.1, vSeed * 1.3) + vAge * vec2(0.05, -0.07);
        vec4 wisp = texture2D(uWispTex, q * 0.125 + drift);
        vec4 fine = texture2D(uWispTex, q * 0.5 - drift * 3.0);
        float n = wisp.r;
        float thresh = mix(0.42, 0.72, vAge);
        float a = smoothstep(thresh, thresh + 0.28, n * (0.55 + 0.45 * edge) + edge * 0.25) * edge;
        a *= 0.65 + 0.35 * fine.r;
        // Lit like a cloud: bright where the billow faces the light, dim on the side away from it.
        vec2 gn = wisp.gb * 2.0 - 1.0;
        vec3 bn = normalize(vec3(c.x, -c.y, 0.9 * sqrt(max(1.0 - r * r, 0.0)) + 0.25) - vec3((gn * rot) * vec2(1.0, -1.0) * 1.3, 0.0));
        shade = 0.94 + 0.2 * dot(bn, vToLight);
        // Fine drops drawn out of the cloud: a ragged grain instead of smooth billows.
        a *= mix(1.0, smoothstep(0.25, 0.75, fine.a + a * 0.35), 0.55);
      `
      : shape === 'drop'
        ? /* glsl */ `
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float a = pow(1.0 - r2, 1.5);
      `
        : /* glsl */ `
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float a = smoothstep(1.0, 0.3, r2);
      `;
  return new THREE.ShaderMaterial({
    name: opts.name,
    uniforms: { ...shared, ...pu, uWispTex: { value: wispTexture() }, ...(opts.extraUniforms ?? {}) },
    vertexShader: /* glsl */ `
      ${GLSL_SHARED_UNIFORMS}
      ${GLSL_COMMON}
      ${GLSL_SEA}
      ${GLSL_WALL_SHADOW}
      ${GLSL_FOG}
      ${PARTICLE_UNIFORM_DECL}
      attribute vec4 aSeed;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vSeed;
      varying float vAge;
      varying vec4 vHaze;
      varying vec3 vToLight;
      ${opts.vertexPars ?? ''}
      void main() {
        vToLight = normalize((viewMatrix * vec4(uLightDir + vec3(0.0, 0.7, 0.0), 0.0)).xyz);
        vec3 pos = vec3(0.0);
        float sizeM = 1.0;
        float alpha = 0.0;
        float ageOut = 0.5;
        vec3 color = vec3(1.0);
        ${opts.vertexBody}
        vec4 mv = viewMatrix * vec4(pos, 1.0);
        float dist = max(-mv.z, 0.1);
        float px = sizeM * uPxScale / dist;
        // Fade particles that would be sub-pixel or huge (fill-rate).
        alpha *= smoothstep(0.6, 2.0, px) * (1.0 - smoothstep(uMaxPx * 0.75, uMaxPx * 1.6, px) * 0.6);
        // Fade mist that is right in front of the camera (avoids smearing the lens).
        alpha *= smoothstep(1.5, 8.0, dist);
        gl_PointSize = clamp(px, 0.0, uMaxPx);
        vAlpha = alpha * uIntensity;
        vColor = color;
        vSeed = aSeed.w;
        vAge = clamp(ageOut, 0.0, 1.0);
        // The haze hardly changes across one speck.
        vHaze = hazeAt(pos);
        gl_Position = projectionMatrix * mv;
        if (vAlpha < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${GLSL_SHARED_UNIFORMS}
      ${GLSL_COMMON}
      uniform sampler2D uWispTex;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vSeed;
      varying float vAge;
      varying vec4 vHaze;
      varying vec3 vToLight;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float shade = 1.0;
        ${shapeCode}
        float alpha = vAlpha * a;
        if (alpha < 0.003) discard;
        vec3 col = mix(vColor * shade, vHaze.rgb, vHaze.a);
        // Tone and encode the plain colour first, and thin it out afterwards.
        gl_FragColor = vec4(col, 1.0);
        ${GLSL_OUTPUT}
        gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    premultipliedAlpha: true,
    blending: opts.blending ?? THREE.NormalBlending,
  });
}

/** Points geometry with `count` random aSeed vec4 attributes (deterministic). */
export function createSeedGeometry(count: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  // Positions are unused (computed in the shader) but required by three.js.
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds(count, seed), 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return geo;
}

function seeds(count: number, seed: number): Float32Array {
  let st = seed >>> 0 || 1;
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count * 4; i++) {
    st ^= st << 13;
    st ^= st >>> 17;
    st ^= st << 5;
    out[i] = (st >>> 0) / 4294967296;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Motion-blurred streaks (droplets, rain)
// ---------------------------------------------------------------------------

export interface StreakMaterialOptions {
  name: string;
  vertexPars?: string;
  /**
   * Body of `void particleAt(float T, out vec3 pos, out float widthM, out float alpha, out vec3 color, out float seq)`.
   * Use `T` instead of uTime. `seq` must identify the particle's current life cycle
   * (e.g. floor(lifeTime)), so a respawn between the two samples is detected.
   */
  particleFn: string;
  /** Seconds of motion blur (streak length = speed × this). */
  blur: number;
  /** Minimum streak length in multiples of the width. */
  minAspect?: number;
  blending?: THREE.Blending;
  extraUniforms?: Record<string, THREE.IUniform>;
}

/**
 * Each droplet is a screen-space quad stretched between its position now and a
 * fraction of a second earlier — the motion blur a camera sees on fast water.
 */
export function createStreakMaterial(shared: SharedUniforms, pu: ParticleUniforms, opts: StreakMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: opts.name,
    uniforms: { ...shared, ...pu, ...(opts.extraUniforms ?? {}) },
    vertexShader: /* glsl */ `
      ${GLSL_SHARED_UNIFORMS}
      ${GLSL_COMMON}
      ${GLSL_SEA}
      ${GLSL_WALL_SHADOW}
      ${PARTICLE_UNIFORM_DECL}
      attribute vec2 corner;
      attribute vec4 aSeed;
      varying float vAlpha;
      varying vec3 vColor;
      varying vec2 vUv;
      varying vec3 vWorld;
      ${opts.vertexPars ?? ''}
      void particleAt(float T, out vec3 pos, out float widthM, out float alpha, out vec3 color, out float seq) {
        pos = vec3(0.0); widthM = 0.1; alpha = 0.0; color = vec3(1.0); seq = 0.0;
        ${opts.particleFn}
      }
      void main() {
        vec3 p1; float w; float a; vec3 col; float seq1;
        particleAt(uTime, p1, w, a, col, seq1);
        vec3 p0; float w0; float a0; vec3 col0; float seq0;
        particleAt(uTime - ${opts.blur.toFixed(4)}, p0, w0, a0, col0, seq0);
        if (seq0 != seq1) p0 = p1 + vec3(0.0, 0.01, 0.0);
        vec4 c1 = projectionMatrix * viewMatrix * vec4(p1, 1.0);
        vec4 c0 = projectionMatrix * viewMatrix * vec4(p0, 1.0);
        if (c0.w < 0.2) c0 = c1;
        vec2 half_ = uViewport * 0.5;
        vec2 s1 = c1.xy / max(c1.w, 0.2) * half_;
        vec2 s0 = c0.xy / max(c0.w, 0.2) * half_;
        vec2 d = s1 - s0;
        float len = length(d);
        vec2 dir = len > 1e-3 ? d / len : vec2(0.0, 1.0);
        vec2 nrm = vec2(-dir.y, dir.x);
        float wPx = w * uPxScale / max(c1.w, 0.2);
        a *= clamp(wPx, 0.0, 1.0);           // sub-pixel droplets fade instead of aliasing
        wPx = clamp(wPx, 1.0, 24.0);
        float minLen = wPx * ${(opts.minAspect ?? 1.5).toFixed(2)};
        if (len < minLen) { s0 = s1 - dir * minLen; }
        a *= clamp(minLen / max(len, minLen), 0.25, 1.0);  // long streaks spread their light
        vec2 tail = s0 - dir * wPx * 0.5;
        vec2 head = s1 + dir * wPx * 0.5;
        vec2 sp = mix(tail, head, corner.y) + nrm * corner.x * wPx * 0.5;
        vec4 c = mix(c0, c1, corner.y);
        gl_Position = vec4(sp / half_ * c.w, c.z, c.w);
        vAlpha = a * uIntensity;
        vColor = col;
        vUv = corner;
        vWorld = mix(p0, p1, corner.y);
        if (vAlpha < 0.002 || c1.w < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${GLSL_SHARED_UNIFORMS}
      ${GLSL_COMMON}
      ${GLSL_FOG}
      varying float vAlpha;
      varying vec3 vColor;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        float across = 1.0 - smoothstep(0.2, 1.0, abs(vUv.x));
        float along = smoothstep(0.0, 0.55, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y) * 0.4);
        float alpha = vAlpha * across * along;
        if (alpha < 0.003) discard;
        vec3 col = applyFog(vColor, vWorld);
        // Tone and encode the plain colour first, and thin it out afterwards.
        gl_FragColor = vec4(col, 1.0);
        ${GLSL_OUTPUT}
        gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    premultipliedAlpha: true,
    blending: opts.blending ?? THREE.NormalBlending,
  });
}

/** Instanced quad geometry for streak particles. */
export function createStreakGeometry(count: number, seed: number): THREE.InstancedBufferGeometry {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setAttribute('corner', new THREE.Float32BufferAttribute([-1, 0, 1, 0, 1, 1, -1, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds(count, seed), 4));
  geo.instanceCount = count;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  return geo;
}

/** Common GLSL used to light white water particles. */
export const GLSL_SPRAY_LIGHT = /* glsl */ `
vec3 sprayLight(vec3 pos, float bright) {
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(uCameraPos - pos);
  float sunK = luminance3(uLightColor);
  float skyK = luminance3(uAmbientSky);
  float vis = wallShadow(pos, L);
  float forward = pow(max(dot(-V, L), 0.0), 6.0);
  vec3 base = vec3(0.78, 0.84, 0.87) * (skyK * 0.62 + sunK * 0.16 * vis + 0.03);
  return base * bright + uLightColor * forward * vis * 0.06;
}
/** Droplets glint when the light is behind them. */
vec3 dropletLight(vec3 pos, float bright) {
  vec3 L = normalize(uLightDir);
  vec3 V = normalize(uCameraPos - pos);
  float vis = wallShadow(pos, L);
  float glint = pow(max(dot(-V, L), 0.0), 12.0);
  return sprayLight(pos, bright) + uLightColor * glint * vis * 0.25;
}
`;
