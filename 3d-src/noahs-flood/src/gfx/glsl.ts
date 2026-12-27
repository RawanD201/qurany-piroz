/**
 * GLSL shared by several shaders: the sky as seen in a given direction (dome,
 * water reflections and wet ground all use the same function) and the ark's
 * lamplight.
 */
import type { SharedUniforms } from '../core/uniforms';

/** Declares the sky uniforms and `vec3 skyLight(vec3 dir)`. */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform float uStorm;

vec3 skyLight(vec3 dir) {
  float up = max(dir.y, 0.0);
  float toZenith = 1.0 - exp(-up * 3.4);
  vec3 c = mix(uSkyHorizon, uSkyZenith, toZenith);
  float sd = max(dot(dir, uSunDir), 0.0);
  float clear = 1.0 - smoothstep(0.25, 0.85, uStorm);
  float low = 1.0 - smoothstep(0.1, 0.62, uSunDir.y);
  float halo = pow(sd, 3.0) * 0.22 * (0.35 + low) * (1.0 - toZenith * 0.7) + pow(sd, 14.0) * 0.16 + pow(sd, 160.0) * 0.5;
  return c + uSunColor * halo * clear;
}
`;

export function skyUniforms(u: SharedUniforms): Record<string, { value: unknown }> {
  return {
    uSunDir: u.uSunDir,
    uSunColor: u.uSunColor,
    uSkyZenith: u.uSkyZenith,
    uSkyHorizon: u.uSkyHorizon,
    uStorm: u.uStorm,
  };
}

/** Tilts a view-space normal by a height (metres) that varies over the surface: `bumped(normal, viewPosition, height)`. */
export const BUMP_GLSL = /* glsl */ `
vec3 bumped(vec3 N, vec3 P, float h) {
  vec3 dx = dFdx(P), dy = dFdy(P);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * N - g + N * 1e-9);
}
`;
