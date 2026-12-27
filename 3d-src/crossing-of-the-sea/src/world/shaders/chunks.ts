/**
 * Shared GLSL chunks. Compose them into ShaderMaterial / onBeforeCompile code:
 *
 *   fragmentShader: `
 *     ${GLSL_SHARED_UNIFORMS}
 *     ${GLSL_COMMON}
 *     ${GLSL_SEA}
 *     ${GLSL_SKY}
 *     ${GLSL_FOG}
 *     void main() { ... }`
 *
 * Every uniform declared in GLSL_SHARED_UNIFORMS exists in SharedUniforms, so
 * spreading the shared uniforms into the material is enough to bind them.
 * Declare only the chunks you need when sizes matter; GLSL ignores unused uniforms.
 *
 * NOTE: when injecting into built-in materials via onBeforeCompile, avoid
 * redeclaring names three.js already defines (e.g. PI, saturate). This file
 * guards its helpers with #ifndef so it can be included in both contexts.
 */
import {
  CLOSE_BAND,
  CORRIDOR_BEND,
  OPEN_BAND,
  PASSAGE_HALF_WIDTH,
  PASSAGE_LENGTH,
  END_ROUND,
  PATH_MAX_DEPTH,
  SEABED_SHAPE,
  RIDGE_FALLOFF,
  RIDGE_PLATEAU,
  SHORE_RAMP,
  WALL_HEIGHT,
  WATER_EDGE_S,
} from '../layout';

const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

export const GLSL_SHARED_UNIFORMS = /* glsl */ `
uniform float uTime;
uniform vec3 uCameraPos;
uniform float uCorridorFactor;
uniform float uQuality;
uniform float uOpenFront;
uniform float uCloseFront;
uniform float uTurbulence;
uniform vec4 uRipple;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyGround;
uniform vec3 uSunGlow;
uniform vec3 uSunDisc;
uniform float uMoonVisibility;
uniform float uStarVisibility;
uniform vec3 uAmbientSky;
uniform vec3 uAmbientGround;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uCloudCover;
uniform float uStorm;
uniform vec3 uWind;
uniform sampler2D uHeightTex;
uniform vec4 uHeightBounds;
uniform sampler2D uFoamTex;
uniform sampler2D uNoiseTex;
uniform sampler2D uWaterTex;
uniform vec3 uFogSun;
uniform vec3 uFogSunColor;
uniform float uFogBase;
uniform vec3 uCloudLit;
`;

export const GLSL_COMMON = /* glsl */ `
#ifndef CROSSING_COMMON
#define CROSSING_COMMON
#ifndef PI
#define PI 3.141592653589793
#endif
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 fr = fract(p);
  vec2 u = fr * fr * (3.0 - 2.0 * fr);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm3(vec2 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.875;
}
float fbm5(vec2 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.96875;
}
/** Cheap animated caustic pattern in [0,1]. */
float caustic(vec2 p, float t) {
  vec2 q = p;
  float c = 0.0;
  for (int i = 0; i < 2; i++) {
    q += vec2(sin(q.y * 1.7 + t * 0.9), cos(q.x * 1.3 - t * 0.7)) * 0.55;
    c += abs(sin(q.x * 2.1 + q.y * 1.4 + t));
  }
  c = 1.0 - c * 0.5;
  return pow(clamp(c, 0.0, 1.0), 4.0);
}
float luminance3(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y);
  return mix(a, b, u.z);
}
float fbm3d(vec3 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * vnoise3(p); p = p * 2.07 + vec3(11.3, 7.1, 3.7); a *= 0.5; }
  return s / 0.875;
}
#endif
`;

/** Mirrors src/world/seaMath.ts exactly. Requires GLSL_SHARED_UNIFORMS. */
export const GLSL_SEA = /* glsl */ `
#ifndef CROSSING_SEA
#define CROSSING_SEA
const float PASSAGE_LENGTH = ${f(PASSAGE_LENGTH)};
const float PASSAGE_HALF_WIDTH = ${f(PASSAGE_HALF_WIDTH)};
const float CORRIDOR_BEND = ${f(CORRIDOR_BEND)};
const float WALL_HEIGHT = ${f(WALL_HEIGHT)};
const float SHORE_RAMP = ${f(SHORE_RAMP)};
const float WATER_EDGE_S = ${f(WATER_EDGE_S)};
const float OPEN_BAND = ${f(OPEN_BAND)};
const float CLOSE_BAND = ${f(CLOSE_BAND)};
const float RIDGE_PLATEAU = ${f(RIDGE_PLATEAU)};
const float RIDGE_FALLOFF = ${f(RIDGE_FALLOFF)};
const float PATH_MAX_DEPTH = ${f(PATH_MAX_DEPTH)};
const float SEABED_SHAPE = ${f(SEABED_SHAPE)};
const float END_ROUND = ${f(END_ROUND)};

float smooth01(float t) { float c = clamp(t, 0.0, 1.0); return c * c * (3.0 - 2.0 * c); }
/** s = -z */
float alongS(float z) { return -z; }
float corridorCenterX(float s) {
  float t = clamp(s / PASSAGE_LENGTH, 0.0, 1.0);
  return CORRIDOR_BEND * sin(3.141592653589793 * t);
}
/** Smooth passage floor height (mirrors passageFloorY in layout.ts exactly). */
float passageFloorY(float s) {
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 0.0;
  float base = -PATH_MAX_DEPTH * pow(sin(3.141592653589793 * s / PASSAGE_LENGTH), SEABED_SHAPE);
  float d = min(s, PASSAGE_LENGTH - s);
  return base + (1.0 * sin(s * 0.011 + 1.3) + 0.6 * sin(s * 0.027)) * smoothstep(0.0, 400.0, d);
}
float seaOpen(float s) { return smooth01((uOpenFront - s) / OPEN_BAND); }
float seaClose(float s) { return smooth01((uCloseFront - (PASSAGE_LENGTH - s)) / CLOSE_BAND); }
/** Length of the slope into which an end of the parted water (sheer until then) slumps as the sea closes. */
float slumpLength(float s) {
  return 90.0 * sqrt(smoothstep(0.0, 0.5, seaClose(s < PASSAGE_LENGTH * 0.5 ? WATER_EDGE_S + 3.0 : PASSAGE_LENGTH - WATER_EDGE_S - 3.0)));
}
float shoreRamp(float s) {
  return smoothstep(WATER_EDGE_S, WATER_EDGE_S + SHORE_RAMP + slumpLength(s), min(s, PASSAGE_LENGTH - s));
}
float corridorHalfWidth(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  return PASSAGE_HALF_WIDTH * seaOpen(s) * (1.0 - seaClose(s));
}
float wallTopY(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  float c = seaClose(s);
  return WALL_HEIGHT * shoreRamp(s) * seaOpen(s) * (1.0 - c * c);
}
/** lateral = abs(x - corridorCenterX(s)) */
float ridgeHeight(float s, float lateral) {
  float top = wallTopY(s);
  if (top <= 0.0) return 0.0;
  float d = lateral - corridorHalfWidth(s);
  return top * (1.0 - smoothstep(RIDGE_PLATEAU, RIDGE_PLATEAU + RIDGE_FALLOFF, d));
}
/**
 * What makes the parted water look like a mountain instead of a built wall: a crest
 * that rises and falls, and bays and spurs along the face. Drawn detail only (the CPU
 * uses the smooth shape); requires GLSL_COMMON.
 */
float crestShape(float s, float side) {
  float m = vnoise(vec2(s * 0.0125 + side * 23.0, uTime * 0.02)) * 0.62 + vnoise(vec2(s * 0.037 - side * 11.0, uTime * 0.05)) * 0.38;
  return 0.8 + 0.46 * m;
}
/** Metres from the even edge of the passage to where the face stands (0..9) and its crest has rolled back (4 more). */
const float CREST_ROLL = 4.0;
float wallBay(float s, float side) {
  float n = vnoise(vec2(s * 0.019 + side * 17.0, uTime * 0.025)) * 0.6 + vnoise(vec2(s * 0.055 - side * 9.0, uTime * 0.06)) * 0.4;
  float ends = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 40.0, min(s, PASSAGE_LENGTH - s));
  return (9.0 * smoothstep(0.18, 0.85, n) + CREST_ROLL) * ends * seaOpen(s) * (1.0 - seaClose(s));
}
/** While the sea closes the crest leads the face: 0 = above it .. 1 = it has met the other side. */
float crestLead(float s) {
  float c = seaClose(s);
  return mix(c, smooth01(c * 1.7), smoothstep(WATER_EDGE_S, WATER_EDGE_S + 70.0, min(s, PASSAGE_LENGTH - s)));
}
/** Distance of the crest from the centre-line; the sea behind reaches this far. */
float crestHalfWidth(float s) {
  float lead = crestLead(s);
  return PASSAGE_HALF_WIDTH * seaOpen(s) * (1.0 - lead) - 5.0 * lead;
}
/** 0 at the two ends of the parted water, 1 from 70 m inside. */
float awayFromEnds(float s) {
  return smoothstep(WATER_EDGE_S + SHORE_RAMP, WATER_EDGE_S + SHORE_RAMP + 70.0, min(s, PASSAGE_LENGTH - s));
}
/** While closing, the crest heaves up, uneven, before it falls. */
float crestHeave(float s, float side) {
  return WALL_HEIGHT * (0.16 + 0.22 * vnoise(vec2(s * 0.022 + side * 5.0, uTime * 0.4))) * sin(3.14159 * clamp(seaClose(s) * 1.3, 0.0, 1.0)) * shoreRamp(s) * seaOpen(s) * awayFromEnds(s);
}
/** Height of the heaped water as drawn: an uneven crest, and spurs and hollows down its back. */
float heapHeight(float s, float side, float lat) {
  // The foot of the slope wanders in and out instead of running in a straight line.
  lat += vnoise(vec2(s * 0.011 + side * 23.0, 4.0)) * 46.0 * smoothstep(12.0, 60.0, lat - corridorHalfWidth(s));
  float rh = ridgeHeight(s, lat);
  if (rh <= 0.02) return 0.0;
  float top = wallTopY(s);
  float k = rh / max(top, 1.0);
  vec2 p = vec2(corridorCenterX(s) + side * lat, -s);
  float spur = vnoise(vec2(p.y * 0.021 + side * 7.0, lat * 0.012 - uTime * 0.04)) * 0.6 + vnoise(p * 0.05 + vec2(-side * uTime * 0.35, 0.0)) * 0.4;
  rh *= mix(1.0, crestShape(s, side), smoothstep(0.0, 0.25, k));
  rh += (spur - 0.5) * 13.0 * k * (1.0 - k * 0.55) * smoothstep(14.0, 40.0, lat - corridorHalfWidth(s)) * min(top / 20.0, 1.0);
  rh += (vnoise3(vec3(p * 0.11, uTime * 0.4)) - 0.5) * 2.2 * k;
  return max(rh, 0.0);
}
/**
 * Terrain height from the baked height map (see heightTexture.ts).
 * Outside the baked area the edge texels are reused (clamped), which keeps
 * coastlines continuous towards the horizon.
 */
float terrainHeightTex(vec2 xz) {
  vec2 uv = (xz - uHeightBounds.xy) / uHeightBounds.zw;
  return texture2D(uHeightTex, clamp(uv, vec2(0.0), vec2(1.0))).r;
}
#endif
`;

/**
 * The sky as the water mirrors it: the same colours as the sky dome
 * (gfx/Sky.ts), with softly drawn clouds. Requires GLSL_SHARED_UNIFORMS.
 *   detail = 0.0: gradient, glow and sun disc only
 *   detail = 1.0: + clouds
 */
export const GLSL_SKY = /* glsl */ `
#ifndef CROSSING_SKY
#define CROSSING_SKY
vec3 skyColor(vec3 dir, float detail) {
  dir = normalize(dir);
  float up = max(dir.y, 0.0);
  float toZenith = 1.0 - exp(-up * 3.1);
  vec3 col = mix(uSkyHorizon, uSkyZenith, toZenith);
  vec3 sun = normalize(uSunDir);
  float sd = max(dot(dir, sun), 0.0);
  float low = 1.0 - smoothstep(0.0, 0.5, abs(sun.y));
  float side = max(dot(normalize(dir.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
  col += uSunGlow * smoothstep(-0.25, 0.0, sun.y) * (pow(sd, 3.0) * 0.24 * (0.3 + low) * (1.0 - toZenith * 0.7) + pow(sd, 16.0) * 0.26 + pow(sd, 180.0) * 0.7 + low * side * side * exp(-up * 6.5) * 0.3);
  if (detail > 0.5 && up > 0.0) {
    vec2 p = dir.xz / (up + 0.13) * 2.3;
    vec2 drift = vec2(0.0011, 0.0006) * uTime;
    vec2 w = texture2D(uNoiseTex, p * 0.038 + drift * 0.4).rg - 0.5;
    vec2 q = p * 0.085 + w * 0.13 + drift;
    float n = texture2D(uNoiseTex, q).r * 0.6 + texture2D(uNoiseTex, q * 2.6 + 0.31).g * 0.26 + 0.08;
    float edge = mix(0.585, 0.3, smoothstep(0.1, 0.95, uCloudCover));
    float dens = smoothstep(edge, edge + 0.22, n) * smoothstep(0.0, 0.13, up);
    col = mix(col, mix(uCloudLit, uSkyHorizon, 0.35 + 0.5 * uStorm), dens * 0.75);
    vec3 moon = normalize(uMoonDir);
    float md = max(dot(dir, moon), 0.0);
    col += vec3(0.32, 0.4, 0.58) * uMoonVisibility * (pow(md, 24.0) * 0.08 + pow(md, 420.0) * 0.6);
  }
  col = mix(col, uFogColor, 0.62 * exp(-up * 8.5));
  return mix(col, uSkyGround, smoothstep(0.0, -0.12, dir.y));
}
#endif
`;

/**
 * The haze of gfx/fog.ts for custom shaders, so that they blend exactly like
 * the built-in materials. Requires GLSL_SHARED_UNIFORMS.
 */
export const GLSL_FOG = /* glsl */ `
#ifndef CROSSING_FOG
#define CROSSING_FOG
/** rgb: colour of the haze toward this point, a: how much of it covers the point. */
vec4 hazeAt(vec3 worldPos) {
  vec3 ray = worldPos - uCameraPos;
  float fd = length(ray);
  vec3 dir = ray / max(fd, 1e-3);
  const float FALL = 0.0052;
  float k = ray.y * FALL;
  float thin = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0;
  float start = exp(-max(uCameraPos.y - uFogBase, 0.0) * FALL);
  float amount = 1.0 - exp(-uFogDensity * fd * start * thin);
  float toSun = max(dot(dir, uFogSun), 0.0);
  return vec4(uFogColor + uFogSunColor * (pow(toSun, 6.0) * 0.55 + pow(toSun, 2.0) * 0.12), amount);
}
vec3 applyFog(vec3 col, vec3 worldPos) {
  vec4 f = hazeAt(worldPos);
  return mix(col, f.rgb, f.a);
}
#endif
`;

/** Standard tail for custom ShaderMaterials: tone mapping + output colour space. */
export const GLSL_OUTPUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/**
 * Analytic lighting inside the opened passage (requires GLSL_SEA):
 *  - wallShadow(): 0..1 visibility of the key light over the sunward wall
 *  - corridorAO(): sky-visibility factor on the passage floor (deep canyon = darker)
 *  - corridorBounce(): blue-green light transmitted / reflected by the water walls
 * Works on every quality level (no shadow maps).
 */
export const GLSL_WALL_SHADOW = /* glsl */ `
#ifndef CROSSING_WALL_SHADOW_FN
#define CROSSING_WALL_SHADOW_FN
float wallShadow(vec3 p, vec3 L) {
  float s = -p.z;
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 1.0;
  float top = wallTopY(s);
  if (top <= 0.05) return 1.0;
  float hw = corridorHalfWidth(s);
  float lat = p.x - corridorCenterX(s);
  if (abs(lat) > hw + 1.0) return 1.0;
  if (L.y <= 0.0) return 0.0;
  float side = L.x >= 0.0 ? 1.0 : -1.0;
  float dx = max(side * hw - lat, 0.0);
  float t = dx / max(abs(L.x), 1e-3);
  float hAtWall = p.y + t * L.y;
  return smoothstep(top - 2.0, top + 2.0, hAtWall);
}
float corridorDepthFactor(vec3 p) {
  float s = -p.z;
  if (s <= 0.0 || s >= PASSAGE_LENGTH) return 0.0;
  float top = wallTopY(s);
  if (top <= 0.05) return 0.0;
  float hw = corridorHalfWidth(s);
  float lat = abs(p.x - corridorCenterX(s));
  if (lat > hw + 1.0) return 0.0;
  float h = max(top - p.y, 0.0);
  // The mouths of the passage still lie open to the sky.
  float within = smoothstep(4.0, 75.0, min(s, PASSAGE_LENGTH - s));
  return clamp(h / (h + hw * 1.2 + 1.0), 0.0, 1.0) * within;
}
float corridorAO(vec3 p) {
  return 1.0 - 0.38 * corridorDepthFactor(p);
}
vec3 corridorBounce(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float s = -p.z;
  float hw = corridorHalfWidth(s);
  float lat = abs(p.x - corridorCenterX(s));
  float nearWall = smoothstep(hw - 8.0, hw, lat);
  vec3 tint = vec3(0.06, 0.15, 0.17) * (0.22 + 0.78 * nearWall);
  return tint * k * (0.05 + luminance3(uLightColor) * 0.05 + luminance3(uAmbientSky) * 0.22);
}
/** Warm light reflected down into the passage from sunlit crests and sand (keeps the path readable). */
vec3 corridorFill(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float day = clamp(luminance3(uLightColor) * 0.35 + luminance3(uAmbientSky) * 0.4, 0.0, 1.5);
  return vec3(0.34, 0.27, 0.19) * k * day * 0.62;
}
#endif
`;

/**
 * Screen-space derivative bump mapping in world space (no tangents needed).
 * `h` is any procedural height (metres) evaluated at the fragment.
 */
export const GLSL_BUMP = /* glsl */ `
#ifndef CROSSING_BUMP
#define CROSSING_BUMP
vec3 bumpNormal(vec3 surfPos, vec3 surfNorm, float h, float scale) {
  vec3 sx = dFdx(surfPos);
  vec3 sy = dFdy(surfPos);
  vec3 r1 = cross(sy, surfNorm);
  vec3 r2 = cross(surfNorm, sx);
  float det = dot(sx, r1);
  vec2 dh = vec2(dFdx(h), dFdy(h)) * scale;
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
  return normalize(abs(det) * surfNorm - grad);
}
#endif
`;
