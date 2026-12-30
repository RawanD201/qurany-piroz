/**
 * Procedural surface shading shared by the ground, basalt, earth and building
 * materials — no texture files. A MeshStandardMaterial is patched
 * (onBeforeCompile) to:
 *   - compute its albedo from world-space noise (silt and gravel on the plain,
 *     vesicular basalt, freshly dug earth, mud brick and dressed stone),
 *   - perturb the normal with a derivative-based bump of the same noise,
 *   - receive the shared coat of dust after the storm.
 * Colours are authored in sRGB and converted to linear in the shader.
 */
import type { IUniform, MeshStandardMaterial, WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../core/uniforms';

export const NOISE_GLSL = /* glsl */ `
float bt_hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float bt_vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = bt_hash13(i);
  float b = bt_hash13(i + vec3(1.0, 0.0, 0.0));
  float c = bt_hash13(i + vec3(0.0, 1.0, 0.0));
  float d = bt_hash13(i + vec3(1.0, 1.0, 0.0));
  float e = bt_hash13(i + vec3(0.0, 0.0, 1.0));
  float g = bt_hash13(i + vec3(1.0, 0.0, 1.0));
  float k = bt_hash13(i + vec3(0.0, 1.0, 1.0));
  float l = bt_hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}
float bt_fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < DETAIL_OCTAVES; i++) {
    s += a * bt_vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 bt_srgb(vec3 c) { return pow(c, vec3(2.2)); }
`;

const PERTURB_GLSL = /* glsl */ `
vec3 bt_perturbNormal(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surfPos));
  vec3 vSigmaY = normalize(dFdy(surfPos));
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surfNorm - vGrad);
}
`;

/** Basalt: dark, vesicular, with paler weathered faces and dust in the hollows. */
export const BASALT_GLSL = /* glsl */ `
vec3 bt_basalt(vec3 wp, vec3 wn, out float h) {
  float big = bt_vnoise(wp * 0.035 + vec3(3.1, 0.0, 7.7));
  float mid = bt_fbm(wp * 0.31);
  float fine = bt_vnoise(wp * 2.3) * 0.6 + bt_vnoise(wp * 6.1) * 0.4;
  float pits = smoothstep(0.62, 0.8, bt_vnoise(wp * 4.7 + 2.0));
  vec3 black = bt_srgb(vec3(0.17, 0.15, 0.14));
  vec3 brown = bt_srgb(vec3(0.27, 0.22, 0.19));
  vec3 rust = bt_srgb(vec3(0.33, 0.24, 0.18));
  vec3 dust = bt_srgb(vec3(0.62, 0.54, 0.44));
  vec3 c = mix(mix(black, brown, 0.35), brown, smoothstep(0.25, 0.8, big));
  c = mix(c, rust, smoothstep(0.55, 0.9, mid) * 0.45);
  c = mix(c, dust, smoothstep(0.55, 0.95, wn.y) * (0.25 + 0.4 * big));
  c *= 0.85 + 0.25 * mid + 0.08 * fine - pits * 0.18;
  h = mid * 0.9 + fine * 0.35 - pits * 0.4;
  return c;
}
`;

/**
 * The plain: a brightness factor for the vertex colour (silt and gravel at
 * several scales) and a bump that fades with distance (no aliasing far away).
 */
export const GROUND_GLSL = /* glsl */ `
float bt_groundK(vec3 wp, vec3 wn, out float h) {
  float dist = length(wp - cameraPosition);
  float near = 1.0 - smoothstep(20.0, 60.0, dist);
  float mid = 1.0 - smoothstep(120.0, 500.0, dist);
  float n = bt_vnoise(wp * 0.11);
  float n2 = bt_vnoise(wp * 0.033 + 7.0);
  float grain = bt_vnoise(wp * 4.3);
  float grit = bt_vnoise(wp * 13.0);
  h = (n * 0.35 + n2 * 0.2) * mid + (grain * 0.14 + grit * 0.07) * near;
  return 0.9 + 0.11 * n + 0.08 * n2 + (0.05 * grain + 0.04 * grit) * near;
}
`;

/** Freshly dug earth: layered silt and gravel, tool scars on the walls, clods on the bank. */
export const EARTH_GLSL = /* glsl */ `
vec3 bt_earth(vec3 wp, vec3 wn, float depth, out float h) {
  float n = bt_fbm(wp * 0.45);
  float fine = bt_vnoise(wp * 4.3);
  float layers = 0.5 + 0.5 * sin(wp.y * 3.4 + n * 2.5);
  float vertical = 1.0 - abs(wn.y);
  float scars = smoothstep(0.55, 0.9, bt_vnoise(vec3(wp.x * 2.6 + wp.z * 2.6, wp.y * 0.6, wp.z * 1.3))) * vertical;
  float clods = smoothstep(0.66, 0.84, bt_vnoise(wp * 5.5 + 9.0)) * (1.0 - vertical) * (1.0 - smoothstep(10.0, 40.0, length(wp - cameraPosition)));
  vec3 top = bt_srgb(vec3(0.6, 0.47, 0.34));
  vec3 deep = bt_srgb(vec3(0.42, 0.31, 0.22));
  vec3 band = bt_srgb(vec3(0.66, 0.57, 0.45));
  vec3 c = mix(top, deep, smoothstep(0.3, 3.6, depth));
  c = mix(c, band, smoothstep(0.62, 0.95, layers) * 0.45 * vertical);
  c *= 0.84 + 0.24 * n + 0.08 * fine - scars * 0.1 - clods * 0.05;
  h = n * 0.8 + fine * 0.3 - scars * 0.35 + layers * 0.2 * vertical + clods * 0.5;
  return c;
}
`;

/** Mud brick and earthen plaster for houses and walls (vertex colour = base tint). */
export const MUDBRICK_GLSL = /* glsl */ `
vec3 bt_mud(vec3 wp, vec3 wn, out float h) {
  float n = bt_fbm(wp * 0.6);
  float fine = bt_vnoise(wp * 3.4);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 3.0);
  float course = fract(wp.y * 3.0);
  float joint = fract(along * 1.6 + row * 0.5);
  float plaster = smoothstep(0.35, 0.65, bt_vnoise(wp * 0.35 + 3.0));
  float mortar = max(1.0 - smoothstep(0.0, 0.09, course), 1.0 - smoothstep(0.0, 0.06, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y)) * (1.0 - plaster) * 0.8;
  float streak = smoothstep(0.6, 0.9, bt_vnoise(vec3(along * 0.8, wp.y * 0.12, 1.0))) * (1.0 - abs(wn.y));
  h = n * 0.5 + fine * 0.2 - mortar * 0.4;
  return vec3(0.9 + 0.16 * n + 0.05 * fine - mortar * 0.14 - streak * 0.08);
}
`;

/** Rough dressed stone (fortified houses, strongholds): courses and joints. */
export const STONE_GLSL = /* glsl */ `
vec3 bt_stone(vec3 wp, vec3 wn, out float h) {
  float n = bt_fbm(wp * 0.7);
  float fine = bt_vnoise(wp * 5.0);
  float along = abs(wn.x) > abs(wn.z) ? wp.z : wp.x;
  float row = floor(wp.y * 2.0);
  float course = fract(wp.y * 2.0);
  float joint = fract(along * 1.2 + row * 0.37 + bt_hash13(vec3(row, 1.0, 2.0)) * 0.5);
  float mortar = max(1.0 - smoothstep(0.0, 0.08, course), 1.0 - smoothstep(0.0, 0.05, min(joint, 1.0 - joint)));
  mortar *= (1.0 - abs(wn.y));
  float block = bt_hash13(vec3(floor(along * 1.2 + row * 0.37), row, 5.0));
  h = n * 0.5 + fine * 0.25 - mortar * 0.5;
  return vec3(0.82 + 0.2 * n + 0.12 * block + 0.05 * fine - mortar * 0.25);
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
  /** Extra fragment declarations (varyings, uniforms) placed before the functions. */
  fragmentHeader?: string;
  /** Extra vertex declarations and statements run after <begin_vertex> (may modify `transformed`). */
  vertexHeader?: string;
  vertexBody?: string;
  /** How strongly the dust of the storm coats upward faces (0..1). */
  dustAmount?: number;
  /** Uniforms of its own. */
  extra?: Record<string, IUniform>;
}

/** Patches a MeshStandardMaterial with procedural albedo + bump (see file header). */
export function patchSurface(mat: MeshStandardMaterial, o: SurfaceOptions): void {
  const U = o.uniforms;
  mat.customProgramCacheKey = () => `${o.key}:${o.detailOctaves}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uDust = U.uDust;
    shader.uniforms.uWind = U.uWind;
    shader.uniforms.uStorm = U.uStorm;
    shader.uniforms.uDig = U.uDig;
    shader.uniforms.uCamps = U.uCamps;
    shader.uniforms.uCollapse = U.uCollapse;
    shader.uniforms.uWithdraw = U.uWithdraw;
    Object.assign(shader.uniforms, o.extra);
    shader.defines = { ...(shader.defines ?? {}), DETAIL_OCTAVES: o.detailOctaves };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vThWorld;
varying vec3 vThNormal;
uniform float uTime;
uniform vec2 uWind;
uniform float uStorm;
uniform float uDig;
uniform float uCamps;
uniform float uCollapse;
uniform float uWithdraw;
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
uniform float uTime;
${o.fragmentHeader ?? ''}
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
  thAlbedo = mix(thAlbedo, bt_srgb(vec3(0.80, 0.71, 0.58)) / max(diffuseColor.rgb, vec3(0.05)), uDust * ${(o.dustAmount ?? 0.5).toFixed(3)} * thDustUp);
}
diffuseColor.rgb *= thAlbedo;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec2 thdH = vec2(dFdx(thBump), dFdy(thBump)) * ${o.bumpScale.toFixed(3)};
  normal = bt_perturbNormal(-vViewPosition, normal, thdH, faceDirection);
}`,
      );
  };
}
