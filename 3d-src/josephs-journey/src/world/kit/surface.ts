/**
 * Procedural surface shading — no texture files. A MeshStandardMaterial is
 * patched (onBeforeCompile) to compute its albedo from world-space noise and to
 * perturb its normal with a derivative bump of the same noise. Vertex colours
 * carry the base tint. Presets: ground, rock, plaster (mud-brick), dressed
 * stone, cloth (goat-hair and linen) and wood.
 *
 * Colours are authored in sRGB and converted to linear in the shader.
 */
import { MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../../core/uniforms';

export const NOISE_GLSL = /* glsl */ `
float jj_hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float jj_vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = jj_hash13(i);
  float b = jj_hash13(i + vec3(1.0, 0.0, 0.0));
  float c = jj_hash13(i + vec3(0.0, 1.0, 0.0));
  float d = jj_hash13(i + vec3(1.0, 1.0, 0.0));
  float e = jj_hash13(i + vec3(0.0, 0.0, 1.0));
  float g = jj_hash13(i + vec3(1.0, 0.0, 1.0));
  float k = jj_hash13(i + vec3(0.0, 1.0, 1.0));
  float l = jj_hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}
float jj_fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < DETAIL_OCTAVES; i++) {
    s += a * jj_vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 jj_srgb(vec3 c) { return pow(c, vec3(2.2)); }
`;

const PERTURB_GLSL = /* glsl */ `
vec3 jj_perturbNormal(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surfPos));
  vec3 vSigmaY = normalize(dFdy(surfPos));
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surfNorm - vGrad);
}
`;

/** Each preset sets `jjK` (vec3 albedo multiplier) and `jjH` (bump height) from wp, wn. */
const PRESETS: Record<SurfaceKind, { fn: string; bump: number }> = {
  ground: {
    bump: 0.6,
    fn: /* glsl */ `
      float n = jj_fbm(wp * 0.11);
      float grain = jj_vnoise(wp * 3.3);
      float pebble = smoothstep(0.78, 0.92, jj_vnoise(wp * 1.4 + 3.1));
      float near = 1.0 - smoothstep(20.0, 60.0, length(wp - cameraPosition));
      jjK = vec3(0.82 + 0.3 * n + 0.08 * grain - pebble * 0.12 * near);
      jjH = n * 0.5 + grain * 0.12 * near + pebble * 0.25 * near;
    `,
  },
  rock: {
    bump: 1.4,
    fn: /* glsl */ `
      float big = jj_vnoise(wp * 0.07 + vec3(3.1, 0.0, 7.7));
      float mid = jj_fbm(wp * 0.45);
      float fine = jj_vnoise(wp * 3.6);
      float strata = 0.5 + 0.5 * sin(wp.y * 2.6 + mid * 5.0 + big * 4.0);
      float cracks = 1.0 - smoothstep(0.0, 0.06, abs(jj_vnoise(wp * 0.9 + 2.0) - 0.5));
      float vertical = 1.0 - abs(wn.y);
      jjK = vec3(0.78 + 0.32 * mid + 0.08 * fine - cracks * 0.22) * mix(vec3(1.0), vec3(1.06, 0.98, 0.9), strata * vertical * 0.6);
      jjK *= mix(1.0, 1.08, smoothstep(0.55, 0.9, wn.y));
      jjH = mid * 0.9 + fine * 0.25 - cracks * 0.4 - pow(strata, 6.0) * 0.2 * vertical;
    `,
  },
  plaster: {
    bump: 0.35,
    fn: /* glsl */ `
      float n = jj_fbm(wp * 0.7);
      float blotch = jj_vnoise(wp * 0.22 + 4.0);
      float fine = jj_vnoise(wp * 6.0);
      float grime = smoothstep(1.4, 0.0, wp.y - floor(wp.y / 40.0) * 40.0) * (1.0 - abs(wn.y));
      jjK = vec3(0.9 + 0.12 * n + 0.1 * (blotch - 0.5) + 0.04 * fine) * mix(vec3(1.0), vec3(0.86, 0.8, 0.72), grime * 0.35);
      jjH = n * 0.4 + fine * 0.12;
    `,
  },
  stone: {
    bump: 0.9,
    fn: /* glsl */ `
      float n = jj_fbm(wp * 0.6);
      float fine = jj_vnoise(wp * 4.1);
      float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
      float rowH = 0.62;
      float row = floor(wp.y / rowH);
      float course = fract(wp.y / rowH);
      float joint = fract(along / 1.25 + row * 0.47 + jj_hash13(vec3(row, 1.0, 2.0)) * 0.3);
      float mortar = max(1.0 - smoothstep(0.0, 0.035, course), 1.0 - smoothstep(0.0, 0.025, min(joint, 1.0 - joint)));
      mortar *= (1.0 - abs(wn.y)) * 0.85;
      float blockTone = jj_hash13(vec3(floor(along / 1.25 + row * 0.47), row, 5.0));
      jjK = vec3(0.86 + 0.12 * n + 0.05 * fine + (blockTone - 0.5) * 0.12 - mortar * 0.25);
      jjH = n * 0.45 + fine * 0.15 - mortar * 0.5;
    `,
  },
  cloth: {
    bump: 0.25,
    fn: /* glsl */ `
      float stripe = 0.5 + 0.5 * sin(wp.x * 5.0 + wp.z * 5.0 + jj_vnoise(wp * 0.5) * 3.0);
      float weave = jj_vnoise(wp * 24.0);
      float n = jj_vnoise(wp * 0.8);
      jjK = vec3(0.86 + 0.18 * n + 0.06 * weave) * mix(1.0, 0.9, smoothstep(0.7, 0.95, stripe));
      jjH = weave * 0.2 + n * 0.25;
    `,
  },
  wood: {
    bump: 0.3,
    fn: /* glsl */ `
      float g = jj_vnoise(vec3(wp.x * 0.6, wp.y * 7.0, wp.z * 0.6));
      float rings = 0.5 + 0.5 * sin((wp.y + g * 2.0) * 22.0);
      float n = jj_vnoise(wp * 1.3);
      jjK = vec3(0.8 + 0.2 * n) * mix(1.0, 0.82, rings * 0.5);
      jjH = rings * 0.2 + n * 0.2;
    `,
  },
};

export type SurfaceKind = 'ground' | 'rock' | 'plaster' | 'stone' | 'cloth' | 'wood';

export interface SurfaceOptions {
  uniforms: SharedUniforms;
  kind: SurfaceKind;
  octaves: number;
  roughness?: number;
  /** Extra GLSL in the vertex shader after <begin_vertex> (may modify `transformed`). */
  vertexHeader?: string;
  vertexBody?: string;
  /** Distinguishes programs that share a preset but differ in vertex code. */
  variant?: string;
  /** Extra emissive (e.g. lamp-warmed interiors): GLSL expression added to totalEmissiveRadiance. */
  emissive?: string;
  /** Extra uniforms referenced by the custom code. */
  extraUniforms?: Record<string, { value: unknown }>;
}

/** A vertex-coloured MeshStandardMaterial with a procedural surface preset. */
export function createSurfaceMaterial(o: SurfaceOptions): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: o.roughness ?? 0.92, metalness: 0 });
  patchSurface(mat, o);
  return mat;
}

export function patchSurface(mat: MeshStandardMaterial, o: SurfaceOptions): void {
  const U = o.uniforms;
  const preset = PRESETS[o.kind];
  mat.customProgramCacheKey = () => `jj-${o.kind}:${o.octaves}:${o.variant ?? ''}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uWind = U.uWind;
    shader.uniforms.uDream = U.uDream;
    shader.uniforms.uNight = U.uNight;
    if (o.extraUniforms) for (const [k, v] of Object.entries(o.extraUniforms)) shader.uniforms[k] = v;
    shader.defines = { ...(shader.defines ?? {}), DETAIL_OCTAVES: o.octaves };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vJjWorld;
varying vec3 vJjNormal;
uniform float uTime;
uniform vec2 uWind;
${o.vertexHeader ?? ''}`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vertexBody ?? ''}`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{
  vec4 jjW = vec4(transformed, 1.0);
  vec3 jjN = objectNormal;
  #ifdef USE_INSTANCING
  jjW = instanceMatrix * jjW;
  jjN = mat3(instanceMatrix) * jjN;
  #endif
  jjW = modelMatrix * jjW;
  vJjWorld = jjW.xyz;
  vJjNormal = normalize(mat3(modelMatrix) * jjN);
}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vJjWorld;
varying vec3 vJjNormal;
uniform float uTime;
uniform float uDream;
uniform float uNight;
${o.extraUniforms ? Object.keys(o.extraUniforms).map((k) => `uniform float ${k};`).join('\n') : ''}
${NOISE_GLSL}
${PERTURB_GLSL}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float jjH = 0.0;
vec3 jjK = vec3(1.0);
{
  vec3 wp = vJjWorld;
  vec3 wn = normalize(vJjNormal);
  ${preset.fn}
}
diffuseColor.rgb *= jjK;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec2 jjdH = vec2(dFdx(jjH), dFdy(jjH)) * ${preset.bump.toFixed(3)};
  normal = jj_perturbNormal(-vViewPosition, normal, jjdH, faceDirection);
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
${o.emissive ? `totalEmissiveRadiance += ${o.emissive};` : ''}`,
      );
  };
}
