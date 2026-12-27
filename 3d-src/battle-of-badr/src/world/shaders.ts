/**
 * Procedural surface shading shared by the terrain, rock and built materials —
 * no texture files. A MeshStandardMaterial is patched (onBeforeCompile) to:
 *   - compute its albedo from world-space noise (dark weathered rock of the
 *     hills, desert varnish, wind ripples in the sand, dressed stone courses),
 *   - perturb the normal with a derivative-based bump of the same noise,
 *   - darken with the rain (uWet) and receive a light coat of dust (uDust).
 * Colours are authored in sRGB and converted to linear in the shader.
 */
import type { MeshStandardMaterial, WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../core/uniforms';

export const NOISE_GLSL = /* glsl */ `
float th_hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float th_vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = th_hash13(i);
  float b = th_hash13(i + vec3(1.0, 0.0, 0.0));
  float c = th_hash13(i + vec3(0.0, 1.0, 0.0));
  float d = th_hash13(i + vec3(1.0, 1.0, 0.0));
  float e = th_hash13(i + vec3(0.0, 0.0, 1.0));
  float g = th_hash13(i + vec3(1.0, 0.0, 1.0));
  float k = th_hash13(i + vec3(0.0, 1.0, 1.0));
  float l = th_hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}
float th_fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < DETAIL_OCTAVES; i++) {
    s += a * th_vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 th_srgb(vec3 c) { return pow(c, vec3(2.2)); }
`;

const PERTURB_GLSL = /* glsl */ `
vec3 th_perturbNormal(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surfPos));
  vec3 vSigmaY = normalize(dFdy(surfPos));
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surfNorm - vGrad);
}
`;

/**
 * The rock of the hills: dark brown and grey weathered stone (as in the hills
 * of the Hijaz), lighter crusts, desert varnish streaks and sand in hollows.
 */
export const ROCK_GLSL = /* glsl */ `
vec3 th_rock(vec3 wp, vec3 wn, out float h) {
  float big = th_vnoise(wp * 0.011 + vec3(3.1, 0.0, 7.7));
  float mid = th_fbm(wp * 0.09);
  float fine = th_vnoise(wp * 0.9) * 0.6 + th_vnoise(wp * 2.7) * 0.4;
  float joints = th_vnoise(vec3(wp.x * 0.06 + wp.y * 0.05, wp.y * 0.18, wp.z * 0.06 - wp.y * 0.03));
  vec3 dark = th_srgb(vec3(0.33, 0.27, 0.23));
  vec3 brown = th_srgb(vec3(0.52, 0.41, 0.32));
  vec3 grey = th_srgb(vec3(0.47, 0.45, 0.43));
  vec3 crust = th_srgb(vec3(0.68, 0.56, 0.43));
  vec3 sandTop = th_srgb(vec3(0.80, 0.68, 0.52));
  vec3 c = mix(brown, dark, smoothstep(0.35, 0.8, big));
  c = mix(c, grey, smoothstep(0.55, 0.9, th_vnoise(wp * 0.03 + 11.0)) * 0.5);
  c = mix(c, crust, smoothstep(0.62, 0.9, mid) * 0.5);
  float vertical = 1.0 - abs(wn.y);
  c = mix(c, dark * 0.8, smoothstep(0.6, 0.85, joints) * vertical * 0.45);
  c = mix(c, sandTop, smoothstep(0.72, 0.93, wn.y) * 0.85);
  c *= 0.82 + 0.26 * mid + 0.1 * fine;
  h = mid * 0.9 + fine * 0.35 - smoothstep(0.62, 0.8, joints) * 0.5;
  return c;
}
`;

/**
 * Sand: a brightness factor for the vertex colour (large patches and grain) and
 * a bump with wind ripples near the viewer. `vRock` (0..1, set per terrain
 * vertex) marks steep, rocky ground in the hills, where ripples fade out.
 */
export const SAND_GLSL = /* glsl */ `
varying float vRock;
float th_sandK(vec3 wp, vec3 wn, out float h) {
  float n = th_vnoise(wp * 0.13);
  float grain = th_vnoise(wp * 3.7);
  vec2 q = wp.xz;
  float ph = dot(q, vec2(0.86, 0.5)) * 3.1 + th_vnoise(vec3(q * 0.3, 1.7)) * 6.0;
  float near = 1.0 - smoothstep(25.0, 70.0, length(wp - cameraPosition));
  float flatness = smoothstep(0.86, 0.97, wn.y) * (1.0 - vRock);
  h = sin(ph) * 0.3 * flatness * near + grain * 0.12 * near + n * 0.35;
  return 0.9 + 0.14 * n + 0.07 * grain;
}
`;

/** Plaster and dressed stone for free-standing buildings (vertex colour = base tint). */
export const BUILD_GLSL = /* glsl */ `
vec3 th_build(vec3 wp, vec3 wn, out float h) {
  float n = th_fbm(wp * 0.55);
  float fine = th_vnoise(wp * 3.1);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 2.2);
  float course = fract(wp.y * 2.2);
  float joint = fract(along * 1.1 + row * 0.5);
  float mortar = max(1.0 - smoothstep(0.0, 0.07, course), 1.0 - smoothstep(0.0, 0.05, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y)) * 0.8;
  h = n * 0.5 + fine * 0.15 - mortar * 0.35;
  return vec3(0.9 + 0.16 * n + 0.05 * fine - mortar * 0.18);
}
`;

export interface SurfaceOptions {
  uniforms: SharedUniforms;
  /** Shared program cache key (materials with the same key share one program). */
  key: string;
  /** GLSL function definitions for the fragment shader (ROCK_GLSL, ...). */
  functions: string;
  /**
   * GLSL statements that set `thAlbedo` (vec3) and `thBump` (float) from
   * vThWorld and vThNormal (and diffuseColor.rgb, already multiplied by vertex colours).
   */
  albedo: string;
  bumpScale: number;
  detailOctaves: number;
  /** How strongly the rain darkens the surface (0..1). */
  wetAmount?: number;
  /** Extra vertex declarations and statements run after <begin_vertex> (may modify `transformed`). */
  vertexHeader?: string;
  vertexBody?: string;
  /** How strongly the post-event dust coats upward faces (0..1). */
  dustAmount?: number;
}

/** Patches a MeshStandardMaterial with procedural albedo + bump (see file header). */
export function patchSurface(mat: MeshStandardMaterial, o: SurfaceOptions): void {
  const U = o.uniforms;
  mat.customProgramCacheKey = () => `${o.key}:${o.detailOctaves}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uDust = U.uDust;
    shader.uniforms.uWet = U.uWet;
    shader.defines = { ...(shader.defines ?? {}), DETAIL_OCTAVES: o.detailOctaves };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uTime;
${o.vertexHeader ?? ''}`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vertexBody ?? ''}`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{
  vec4 thW = vec4(transformed, 1.0);
  vec3 thN = objectNormal;
  #ifdef USE_INSTANCING
  thW = instanceMatrix * thW;
  thN = mat3(instanceMatrix) * thN;
  #endif
  thW = modelMatrix * thW;
  vThWorld = thW.xyz;
  vThNormal = normalize(mat3(modelMatrix) * thN);
}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uDust;
uniform float uWet;
uniform float uTime;
${NOISE_GLSL}
${PERTURB_GLSL}
${o.functions}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float thBump = 0.0;
vec3 thAlbedo = vec3(1.0);
{
  vec3 thWN = normalize(vThNormal);
  ${o.albedo}
  float thDustUp = smoothstep(0.15, 0.85, thWN.y);
  thAlbedo = mix(thAlbedo, th_srgb(vec3(0.80, 0.71, 0.58)) / max(diffuseColor.rgb, vec3(0.05)), uDust * ${(o.dustAmount ?? 0.5).toFixed(3)} * thDustUp);
  thAlbedo *= 1.0 - uWet * ${(o.wetAmount ?? 0.3).toFixed(3)} * (0.4 + 0.6 * thDustUp);
}
diffuseColor.rgb *= thAlbedo;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec2 thdH = vec2(dFdx(thBump), dFdy(thBump)) * ${o.bumpScale.toFixed(3)};
  normal = th_perturbNormal(-vViewPosition, normal, thdH, faceDirection);
}`,
      );
  };
}
