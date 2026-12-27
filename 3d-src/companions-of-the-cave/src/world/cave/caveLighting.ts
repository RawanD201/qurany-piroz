import * as THREE from 'three';
import { smoothstep } from '../../core/math';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_CAVE_NOISE, INNER, MOUTH } from './caveShape';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

/** Where the soft, artistic light sits (local): above the sleepers in the cleft. */
export const SOFT_LIGHT = { x: 7.2, y: 2.7, z: 17.4 } as const;

/**
 * Lighting inside the cave, computed directly instead of with shadow maps
 * (so it is identical on every device):
 *
 *  - Direct sun only where the ray towards the sun passes through both the
 *    mouth and the end of the passage. With the mouth facing north, sunlight
 *    can slant in at sunrise and sunset in summer but never reaches the cleft
 *    — a visual reading of 18:17, not a statement of how it happened.
 *  - Sky light through the mouth as the form factor of the opening, plus light
 *    reflected from the sunlit floor near the mouth.
 *  - A faint, warm, ARTISTIC light near the sleepers so that they can be seen.
 *    The Quran does not say that they gave off light.
 */
export const GLSL_CAVE_LIGHT = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uMouthLight;
uniform vec3 uSkyColor;
uniform vec3 uCaveOrigin;
uniform float uDayBlur;
uniform float uSoftLight;
uniform float uPatch;

const vec3 CAVE_MOUTH = vec3(${f(MOUTH.x)}, ${f(MOUTH.y)}, ${f(MOUTH.z)});
const vec2 CAVE_MOUTH_R = vec2(${f(MOUTH.a)}, ${f(MOUTH.b)});
const vec3 CAVE_INNER = vec3(${f(INNER.x)}, ${f(INNER.y)}, ${f(INNER.z)});
const vec2 CAVE_INNER_R = vec2(${f(INNER.a)}, ${f(INNER.b)});
const vec3 CAVE_SOFT = vec3(${f(SOFT_LIGHT.x)}, ${f(SOFT_LIGHT.y)}, ${f(SOFT_LIGHT.z)});

/** Openings face north (-z). 1 if the ray from p towards L passes through the opening (or p is outside it). */
float caveAperture(vec3 p, vec3 L, vec3 C, vec2 r) {
  float s = p.z - C.z;
  if (s <= 0.0) return 1.0;
  float dn = -L.z;
  if (dn <= 0.002) return 0.0;
  vec3 q = p + L * (s / dn) - C;
  float e = length(vec2(q.x / r.x, q.y / r.y));
  return 1.0 - smoothstep(0.82, 1.08, e);
}

float caveSunVisibility(vec3 local, vec3 L) {
  return caveAperture(local, L, CAVE_MOUTH, CAVE_MOUTH_R) * caveAperture(local, L, CAVE_INNER, CAVE_INNER_R);
}

vec3 caveLight(vec3 world, vec3 n, vec3 albedo, float ao) {
  vec3 p = world - uCaveOrigin;
  vec3 L = normalize(uSunDir);
  // Direct light (absent when days are averaged in a time-lapse).
  float vis = caveSunVisibility(p, L);
  vec3 direct = uSunColor * 3.0 * max(dot(n, L), 0.0) * vis * (1.0 - uDayBlur);
  // Sky light through the mouth (form factor of the opening).
  vec3 toM = CAVE_MOUTH - p;
  float r2 = max(dot(toM, toM), 0.25);
  vec3 dm = toM * inversesqrt(r2);
  float A = 3.14159 * CAVE_MOUTH_R.x * CAVE_MOUTH_R.y;
  float cosE = max(-dm.z, 0.0);
  float cosR = max(dot(n, dm) * 0.85 + 0.15, 0.0);
  float ff = A * cosE * cosR / (3.14159 * r2 + A);
  // Beyond the passage the chamber receives less.
  ff *= exp(-max(0.0, p.z - CAVE_INNER.z) * 0.07);
  float outside = smoothstep(0.4, -0.6, p.z - CAVE_MOUTH.z);
  // A little cool sky tone deep inside keeps the rock from looking uniformly warm.
  vec3 sky = (uMouthLight * (ff * 4.6 + 0.012) + vec3(0.006, 0.008, 0.012) * length(uMouthLight)) * ao;
  sky = mix(sky, uSkyColor * (0.55 + 0.45 * n.y) * ao, outside);
  // Light reflected from the sunlit floor of the passage.
  vec3 toB = vec3(0.2, 0.25, 2.0) - p;
  float bd2 = dot(toB, toB);
  vec3 bounce = uSunColor * 3.0 * uPatch * 0.22 * max(dot(n, toB * inversesqrt(bd2 + 0.01)) * 0.6 + 0.4, 0.0) / (1.0 + bd2 / 6.0) * ao;
  // The soft, artistic light near the sleepers.
  vec3 toS = CAVE_SOFT - p;
  float sd2 = dot(toS, toS);
  vec3 soft = vec3(1.0, 0.9, 0.76) * uSoftLight * 0.11 * max(dot(n, toS * inversesqrt(sd2 + 0.01)) * 0.55 + 0.45, 0.0) / (1.0 + sd2 / 8.0);
  return albedo * (direct + sky + bounce + soft);
}
`;

export interface CaveLitOptions {
  name: string;
  /** Use the geometry's `color` attribute (and `aAO` if present). */
  vertexColors?: boolean;
  /** Base colour when not using vertex colours (sRGB hex). */
  color?: number;
  /** GLSL run in the vertex shader after `transformed` / `objectNormal` are set (may modify them). */
  displace?: string;
  /** Extra vertex declarations (attributes, uniforms). */
  vertexPars?: string;
  /** Extra uniforms. */
  uniforms?: Record<string, THREE.IUniform>;
  side?: THREE.Side;
  /** Rock grain: triplanar detail texture with a bump. */
  detail?: THREE.Texture;
  /** Cut the shell exactly where it leaves the hill (local terrain heights, see Cave). */
  clip?: { map: THREE.Texture; bounds: THREE.Vector4 };
}

/** A ShaderMaterial lit by the cave model above (no scene lights, no fog). */
export function caveLitMaterial(shared: SharedUniforms, uPatch: THREE.IUniform<number>, o: CaveLitOptions): THREE.ShaderMaterial {
  const base = new THREE.Color(o.color ?? 0x9a8a76);
  const mat = new THREE.ShaderMaterial({
    name: o.name,
    uniforms: {
      uSunDir: shared.uSunDir,
      uSunColor: shared.uSunColor,
      uMouthLight: shared.uMouthLight,
      uSkyColor: shared.uSkyColor,
      uCaveOrigin: shared.uCaveOrigin,
      uDayBlur: shared.uDayBlur,
      uSoftLight: shared.uSoftLight,
      uTime: shared.uTime,
      uYear: shared.uYear,
      uWake: shared.uWake,
      uPatch,
      uBase: { value: base },
      uDetail: { value: o.detail ?? null },
      uClipMap: { value: o.clip?.map ?? null },
      uClipBounds: { value: o.clip?.bounds ?? new THREE.Vector4() },
      ...(o.uniforms ?? {}),
    },
    defines: {
      ...(o.detail ? { CAVE_DETAIL: 1 } : {}),
      ...(o.clip ? { CAVE_CLIP: 1 } : {}),
    },
    vertexShader: /* glsl */ `
      #include <common>
      ${o.vertexColors ? 'attribute vec3 color;\nattribute float aAO;' : ''}
      ${o.vertexPars ?? ''}
      uniform float uTime;
      uniform float uYear;
      uniform float uWake;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec3 vColor;
      varying float vAO;
      void main() {
        vec3 transformed = position;
        vec3 objectNormal = normal;
        ${o.displace ?? ''}
        vec4 wp = vec4(transformed, 1.0);
        vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
          wn = mat3(instanceMatrix) * wn;
        #endif
        wp = modelMatrix * wp;
        vWorld = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * wn);
        ${o.vertexColors ? 'vColor = color; vAO = aAO;' : 'vColor = vec3(1.0); vAO = 1.0;'}
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      uniform vec3 uBase;
      uniform sampler2D uDetail;
      uniform sampler2D uClipMap;
      uniform vec4 uClipBounds;
      ${GLSL_CAVE_LIGHT}
      ${o.detail ? GLSL_CAVE_NOISE : ''}
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec3 vColor;
      varying float vAO;
      void main() {
        vec3 n = normalize(vNormal);
        if (!gl_FrontFacing) n = -n;
        #ifdef CAVE_CLIP
        {
          // Keep the shell only inside the hill: walls up to the ground surface, floor only where it is covered.
          vec3 lp = vWorld - uCaveOrigin;
          float th = texture2D(uClipMap, (lp.xz - uClipBounds.xy) / uClipBounds.zw).r;
          if (n.y > 0.55 ? th < lp.y + 0.12 : lp.y > th + 0.15) discard;
        }
        #endif
        vec3 albedo = uBase * vColor;
        #ifdef CAVE_DETAIL
        {
          vec3 bw = pow(abs(n), vec3(4.0));
          bw /= dot(bw, vec3(1.0));
          vec4 a = texture2D(uDetail, vWorld.yz / 2.4) * bw.x + texture2D(uDetail, vWorld.xz / 2.4) * bw.y + texture2D(uDetail, vWorld.xy / 2.4) * bw.z;
          vec4 b = texture2D(uDetail, vWorld.yz / 7.0) * bw.x + texture2D(uDetail, vWorld.xz / 7.0) * bw.y + texture2D(uDetail, vWorld.xy / 7.0) * bw.z;
          vec4 c = texture2D(uDetail, vWorld.yz / 0.9) * bw.x + texture2D(uDetail, vWorld.xz / 0.9) * bw.y + texture2D(uDetail, vWorld.xy / 0.9) * bw.z;
          albedo *= 0.8 + 0.2 * a.r + 0.16 * (b.g - 0.5) - 0.1 * a.b + 0.14 * (c.r - 0.5);
          // A smooth bump from 3D value noise (derivatives in world space).
          vec3 lq = vWorld - uCaveOrigin;
          float h = caveNoise(lq * 1.6 + 3.0) * 0.16 + caveNoise(lq * 4.2) * 0.05;
          vec3 sx = dFdx(vWorld);
          vec3 sy = dFdy(vWorld);
          vec3 r1 = cross(sy, n);
          vec3 r2 = cross(n, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
          n = normalize(abs(det) * n - grad);
        }
        #endif
        vec3 col = caveLight(vWorld, n, albedo, vAO);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: o.side ?? THREE.FrontSide,
    fog: false,
  });
  return mat;
}

/** CPU twin of caveAperture (local coordinates; openings face north). */
function apertureJS(px: number, py: number, pz: number, lx: number, ly: number, lz: number, c: { x: number; y: number; z: number; a: number; b: number }): number {
  const s = pz - c.z;
  if (s <= 0) return 1;
  const dn = -lz;
  if (dn <= 0.002) return 0;
  const t = s / dn;
  const qx = px + lx * t - c.x;
  const qy = py + ly * t - c.y;
  return 1 - smoothstep(0.82, 1.08, Math.hypot(qx / c.a, qy / c.b));
}

/** 0..1 direct sunlight at a local point for a light direction (the CPU twin of caveSunVisibility). */
export function sunVisibility(px: number, py: number, pz: number, lx: number, ly: number, lz: number): number {
  return apertureJS(px, py, pz, lx, ly, lz, MOUTH) * apertureJS(px, py, pz, lx, ly, lz, INNER);
}
