/**
 * Procedural surface shading shared by the rock, sand and building materials —
 * no texture files. A MeshStandardMaterial is patched (onBeforeCompile) to:
 *   - compute its albedo from world-space noise (sandstone strata, desert
 *     varnish streaks, wind ripples in the sand, plaster and stone courses),
 *   - perturb the normal with a derivative-based bump of the same noise,
 *   - receive the shared dust coating and the flash of the blast.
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

/** Sandstone: strata, colour bands, desert varnish streaks, sand on ledges. */
export const ROCK_GLSL = /* glsl */ `
vec3 th_rock(vec3 wp, vec3 wn, out float h) {
  float big = th_vnoise(wp * 0.028 + vec3(3.1, 0.0, 7.7));
  float mid = th_fbm(wp * 0.23);
  float fine = th_vnoise(wp * 1.9) * 0.6 + th_vnoise(wp * 5.3) * 0.4;
  float strata = 0.5 + 0.5 * sin(wp.y * 0.9 + mid * 4.0 + big * 7.0 + th_vnoise(wp * 0.05) * 6.0);
  vec3 orange = th_srgb(vec3(0.77, 0.52, 0.35));
  vec3 buff = th_srgb(vec3(0.86, 0.72, 0.55));
  vec3 rose = th_srgb(vec3(0.69, 0.42, 0.32));
  vec3 varnish = th_srgb(vec3(0.33, 0.22, 0.16));
  vec3 sandTop = th_srgb(vec3(0.85, 0.74, 0.58));
  vec3 c = mix(orange, buff, smoothstep(0.3, 0.75, big));
  c = mix(c, rose, smoothstep(0.6, 0.97, strata) * 0.3 * smoothstep(0.3, 0.7, th_vnoise(wp * 0.02 + 5.0)));
  float vertical = 1.0 - abs(wn.y);
  float streakN = th_vnoise(vec3(wp.x * 0.42 + wp.z * 0.42, wp.y * 0.03, wp.z * 0.21 - wp.x * 0.21));
  c = mix(c, varnish, smoothstep(0.6, 0.84, streakN) * vertical * 0.5);
  c = mix(c, sandTop, smoothstep(0.6, 0.88, wn.y));
  c *= 0.84 + 0.24 * mid + 0.08 * fine;
  h = mid * 0.9 + fine * 0.3 - pow(strata, 8.0) * 0.35;
  return c;
}
`;

/**
 * Sand: a brightness factor for the vertex colour (large patches and grain) and
 * a bump with wind ripples near the viewer. Tilled fields (vField) get furrows
 * with rows of young crops on the ridges.
 */
export const SAND_GLSL = /* glsl */ `
varying float vField;
float th_sandK(vec3 wp, vec3 wn, out float h) {
  float n = th_vnoise(wp * 0.13);
  float grain = th_vnoise(wp * 3.7);
  vec2 q = wp.xz;
  float ph = dot(q, vec2(0.86, 0.5)) * 3.1 + th_vnoise(vec3(q * 0.3, 1.7)) * 6.0;
  float near = 1.0 - smoothstep(25.0, 70.0, length(wp - cameraPosition));
  float flatness = smoothstep(0.86, 0.97, wn.y) * (1.0 - vField);
  h = sin(ph) * 0.3 * flatness * near + grain * 0.12 * near + n * 0.35;
  return 0.9 + 0.14 * n + 0.07 * grain;
}
float th_furrow(vec3 wp) {
  vec2 dir = vec2(0.0698, 0.9976);
  return 0.5 + 0.5 * sin(dot(wp.xz, dir) * 6.98);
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
    shader.uniforms.uFlash = U.uFlash;
    shader.uniforms.uQuake = U.uQuake;
    shader.uniforms.uRuin = U.uRuin;
    shader.defines = { ...(shader.defines ?? {}), DETAIL_OCTAVES: o.detailOctaves };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uTime;
uniform float uQuake;
uniform float uRuin;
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
uniform float uFlash;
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
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * uFlash * 0.5;`,
      );
  };
}
