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
  PATH_MAX_DEPTH,
  RIDGE_END,
  RIDGE_FALLOFF,
  RIDGE_PLATEAU,
  SEABED_SHAPE,
  SHORE_RISE,
  WALL_HEIGHT,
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
uniform vec3 uMooring;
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
uniform sampler2D uFallsTex;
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
const float SHORE_RISE = ${f(SHORE_RISE)};
const float OPEN_BAND = ${f(OPEN_BAND)};
const float CLOSE_BAND = ${f(CLOSE_BAND)};
const float RIDGE_PLATEAU = ${f(RIDGE_PLATEAU)};
const float RIDGE_FALLOFF = ${f(RIDGE_FALLOFF)};
const float RIDGE_END = ${f(RIDGE_END)};
const float PATH_MAX_DEPTH = ${f(PATH_MAX_DEPTH)};
const float SEABED_SHAPE = ${f(SEABED_SHAPE)};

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
/** How far the parting (openU) and the falling together (closeU) have come at s; all the rest follows from them. */
float openU(float s) { return clamp((uOpenFront - s) / OPEN_BAND, 0.0, 1.0); }
float closeU(float s) { return clamp((uCloseFront - (PASSAGE_LENGTH - s)) / CLOSE_BAND, 0.0, 1.0); }
float seaOpen(float s) { return smooth01(openU(s)); }
float seaClose(float s) { return smooth01(closeU(s)); }
/** The furrow widens first, then the water left in it sinks away and drains off. */
float gapOpen(float s) { return smoothstep(0.02, 0.55, openU(s)); }
float drained(float s) { return smoothstep(0.1, 0.86, openU(s)); }
float shoreRamp(float s) {
  float d = min(s, PASSAGE_LENGTH - s);
  return d <= 0.0 ? 0.0 : 1.0 - exp(-pow(d / SHORE_RISE, 1.25));
}
float corridorHalfWidth(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  return PASSAGE_HALF_WIDTH * gapOpen(s) * (1.0 - smoothstep(0.1, 0.66, closeU(s)));
}
float wallTopY(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  return WALL_HEIGHT * shoreRamp(s) * smoothstep(0.0, 0.8, openU(s)) * (1.0 - smoothstep(0.24, 0.95, closeU(s)));
}
/** While the sea falls together the crests lead: they lean out over the passage and meet first. */
float crestHalfWidth(float s) {
  if (s < 0.0 || s > PASSAGE_LENGTH) return 0.0;
  float lead = smoothstep(0.0, 0.5, closeU(s));
  return PASSAGE_HALF_WIDTH * gapOpen(s) * (1.0 - lead) - 5.0 * lead;
}
/** The profile of the back of the raised water, d metres behind its crest: 1 at the crest .. 0 at sea level. */
float backSlope(float d) {
  d = max(d - RIDGE_PLATEAU, 0.0);
  return (1.0 - smoothstep(RIDGE_END * 0.45, RIDGE_END, d)) / (1.0 + pow(d / RIDGE_FALLOFF, 1.5));
}
/** lateral = abs(x - corridorCenterX(s)) */
float ridgeHeight(float s, float lateral) {
  float top = wallTopY(s);
  if (top <= 0.0) return 0.0;
  return top * backSlope(lateral - corridorHalfWidth(s));
}
/**
 * What makes the parted water look like a mountain instead of a built wall: a crest of
 * summits and saddles, and bays and spurs along the face. Drawn detail only (the CPU
 * uses the smooth shape); requires GLSL_COMMON.
 */
float crestShape(float s, float side) {
  float m = vnoise(vec2(s * 0.0062 + side * 23.0, uTime * 0.012)) * 0.5 + vnoise(vec2(s * 0.021 - side * 11.0, uTime * 0.035)) * 0.32 + vnoise(vec2(s * 0.07 + side * 3.0, uTime * 0.12)) * 0.18;
  return 0.66 + 0.68 * m;
}
/** Metres from the even edge of the passage to where the face stands. */
float wallBay(float s, float side) {
  float n = vnoise(vec2(s * 0.013 + side * 17.0, uTime * 0.015)) * 0.62 + vnoise(vec2(s * 0.047 - side * 9.0, uTime * 0.04)) * 0.38;
  return 15.0 * smoothstep(0.2, 0.85, n) * smoothstep(15.0, 130.0, min(s, PASSAGE_LENGTH - s)) * gapOpen(s) * (1.0 - smoothstep(0.0, 0.5, closeU(s)));
}
/** Lateral distance at which the sheet of the sea ends and the face goes down. */
float crestLine(float s, float side) { return crestHalfWidth(s) + wallBay(s, side); }
/** The water shudders and heaves as it is torn up, and again before it falls. */
float crestHeave(float s, float side) {
  float o = openU(s);
  float c = closeU(s);
  float torn = smoothstep(0.02, 0.3, o) * (1.0 - smoothstep(0.55, 0.95, o));
  float falling = smoothstep(0.0, 0.2, c) * (1.0 - smoothstep(0.3, 0.6, c));
  if (torn + falling <= 0.0) return 0.0;
  float n = vnoise(vec2(s * 0.03 + side * 5.0, uTime * 0.7)) * 0.6 + vnoise(vec2(s * 0.09 - side * 3.0, uTime * 1.3)) * 0.4;
  return shoreRamp(s) * (torn * (n - 0.25) * 17.0 + falling * (n * 0.7 + 0.2) * 11.0);
}
/** Height of the raised water as drawn: summits and saddles, and spurs and gullies running down its back. */
float heapHeight(float s, float side, float lat) {
  float top = wallTopY(s);
  if (top <= 0.02) return 0.0;
  float d = lat - min(corridorHalfWidth(s), max(crestLine(s, side), 0.0));
  float k = backSlope(d + (vnoise(vec2(s * 0.011 + side * 23.0, 4.0)) - 0.4) * 70.0 * smoothstep(20.0, 90.0, d));
  if (k <= 0.001) return 0.0;
  float h = top * k * mix(1.0, crestShape(s, side), smoothstep(0.0, 0.3, k));
  float body = min(top / 18.0, 1.0) * smoothstep(0.0, 0.12, k);
  // Spurs and gullies, winding down from the crest and slowly sliding outward.
  float along = s + (vnoise(vec2(d * 0.017, s * 0.01 + side * 3.0)) - 0.5) * 60.0;
  float spur = vnoise(vec2(along * 0.024 + side * 7.0, d * 0.007 - uTime * 0.03)) * 0.6 + vnoise(vec2(along * 0.061 - side * 5.0, d * 0.018 - uTime * 0.09)) * 0.4;
  h += (spur - 0.5) * 17.0 * body * (1.0 - 0.6 * k) * smoothstep(4.0, 40.0, d);
  // Lumps of water tumbling down it.
  h += (vnoise3(vec3(s * 0.085, d * 0.07 - uTime * 0.75, uTime * 0.25)) - 0.5) * 3.6 * body * smoothstep(0.0, 14.0, d);
  h += crestHeave(s, side) * exp(-max(d, 0.0) / 30.0);
  return max(h, 0.0);
}
/**
 * The water between the walls: churning as it sinks away while the sea parts, and pouring in
 * over the bed from both sides when it falls together. Height above the bed at a lateral
 * distance; nothing where the bed is dry.
 */
float troughDepth(float s, float lat, float side) {
  float o = openU(s);
  float c = closeU(s);
  float bed = -passageFloorY(s);
  float w = max(corridorHalfWidth(s), 1.0);
  float x = clamp(lat / w, 0.0, 1.3);
  float n = vnoise3(vec3(s * 0.05, side * lat * 0.075, uTime * 0.55)) * 0.62 + vnoise3(vec3(s * 0.14, side * lat * 0.17 + 9.0, uTime * 1.1)) * 0.38 - 0.5;
  float depth = -1.0;
  if (o < 1.0) {
    float dr = drained(s);
    float left = 1.0 - dr;
    // Lowest in the middle, dragged up toward the walls on both sides.
    depth = bed * left + wallTopY(s) * 0.5 * x * x * sqrt(left) * smoothstep(0.0, 0.12, left);
    depth += n * (1.6 + 7.0 * left * min(bed / 14.0, 1.0)) * smoothstep(0.0, 0.1, o);
    depth -= 1.9 * smoothstep(0.55, 1.0, dr) + 0.8 * dr;
  }
  if (c > 0.0) {
    // Two bores run in from the feet of the walls and meet in the middle.
    float reach = 1.12 - c * 3.1 + n * 0.3;
    float bore = smoothstep(reach, reach + 0.55, lat / PASSAGE_HALF_WIDTH);
    depth = max(depth, bore * (3.0 + 26.0 * c) * min(bed / 12.0 + 0.25, 1.0) + n * 4.0 * bore - 0.35);
    depth = max(depth, bed * smoothstep(0.3, 0.75, c) - 0.6 + n * 3.0 * smoothstep(0.3, 0.5, c));
  }
  return depth;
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
  float within = smoothstep(4.0, 160.0, min(s, PASSAGE_LENGTH - s));
  return clamp(h / (h + hw * 1.2 + 1.0), 0.0, 1.0) * within;
}
float corridorAO(vec3 p) {
  return 1.0 - 0.26 * corridorDepthFactor(p);
}
vec3 corridorBounce(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float s = -p.z;
  float hw = corridorHalfWidth(s);
  float lat = abs(p.x - corridorCenterX(s));
  float nearWall = smoothstep(hw - 8.0, hw, lat);
  vec3 tint = vec3(0.08, 0.13, 0.14) * nearWall;
  return tint * k * (0.05 + luminance3(uLightColor) * 0.05 + luminance3(uAmbientSky) * 0.22);
}
/** Warm light reflected down into the passage from sunlit crests and sand (keeps the path readable). */
vec3 corridorFill(vec3 p) {
  float k = corridorDepthFactor(p);
  if (k <= 0.0) return vec3(0.0);
  float day = clamp(luminance3(uLightColor) * 0.35 + luminance3(uAmbientSky) * 0.4, 0.0, 1.5);
  return vec3(0.4, 0.33, 0.25) * k * day * 0.95;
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
