/**
 * The waves of the open sea and the look of its surface, shared by the sea and
 * by the steep faces of the parted water. The waves are drawn detail; nothing
 * on the CPU depends on them.
 */

/** Wave train: direction x, direction z, wavelength (m), height above rest (m). */
const TRAINS: readonly (readonly [number, number, number, number])[] = [
  [0.22, 0.97, 61, 0.36],
  [-0.38, 0.92, 37, 0.24],
  [0.66, 0.75, 23, 0.15],
  [-0.81, 0.59, 14.5, 0.09],
  [0.08, 1.0, 9.1, 0.055],
  [0.93, 0.37, 5.7, 0.034],
  [-0.52, 0.85, 3.7, 0.021],
];
/** Trains that also move the surface itself; the finer ones only tilt it. */
const MOVING = 4;

export const GLSL_WAVES = /* glsl */ `
#ifndef CROSSING_WAVES
#define CROSSING_WAVES
const int WAVES = ${TRAINS.length};
const vec4 TRAIN[WAVES] = vec4[WAVES](${TRAINS.map(([x, z, l, a]) => {
  const n = Math.hypot(x, z);
  return `vec4(${[x / n, z / n, l, a].map((v) => v.toFixed(4)).join(', ')})`;
}).join(', ')});

/** Wave height from wind and storm. */
float waveScale() {
  return 0.5 + uWind.z * 1.1 + uStorm * 0.9;
}
/** Gusts: the sea is rougher in some places than in others. */
float seaPatch(vec2 p) {
  return 0.55 + 0.9 * texture2D(uNoiseTex, p * 0.0013 + uTime * 0.0008).r;
}
/** Crests of real waves bend and break off: the trains run through a gently crumpled plane. */
vec2 waveWarp(vec2 p) {
  return p + (texture2D(uNoiseTex, p * 0.0031 + 0.13).rg - 0.5) * 46.0 + (texture2D(uNoiseTex, p.yx * 0.011 + 0.57).gb - 0.5) * 13.0;
}
/** Trains are strong in some places and faint in others; one look at the noise serves two of them. */
vec2 trainsAt(vec2 p, int i) {
  vec4 n = texture2D(uNoiseTex, p * (0.0027 + 0.0011 * float(i)) + float(i) * 0.37);
  return 0.35 + 1.3 * smoothstep(0.3, 0.72, n.rg);
}
float waveHeight(vec2 at, float amp) {
  vec2 p = waveWarp(at);
  float h = 0.0;
  vec2 here = vec2(0.0);
  for (int i = 0; i < ${MOVING}; i++) {
    if (i % 2 == 0) here = trainsAt(at, i);
    float k = 6.2831853 / TRAIN[i].z;
    float f = k * dot(TRAIN[i].xy, p) - sqrt(9.81 * k) * uTime + float(i) * 1.7;
    float sn = sin(f);
    // Sharper crests, flatter troughs.
    h += (i % 2 == 0 ? here.x : here.y) * TRAIN[i].w * (sn + 0.22 * (sn * sn - 0.5));
  }
  return h * amp;
}
/**
 * Slope of the waves (xy) and how sharply they crest (z). Each train fades out as its
 * length nears the size of a pixel, so the far sea never shimmers.
 */
vec3 waveSlope(vec2 at, float amp, float foot) {
  vec2 p = waveWarp(at);
  vec2 g = vec2(0.0);
  float crest = 0.0;
  vec2 here = vec2(1.0);
  for (int i = 0; i < WAVES; i++) {
    float len = TRAIN[i].z;
    // From here on every train is finer than a pixel.
    if (foot > len * 0.5) break;
    if (i % 2 == 0) here = trainsAt(at, i);
    float k = 6.2831853 / len;
    // The short waves are bent less, or they would curl into rings.
    float f = k * dot(TRAIN[i].xy, i < ${MOVING} ? p : mix(at, p, 0.3)) - sqrt(9.81 * k) * uTime + float(i) * 1.7;
    float a = (i % 2 == 0 ? here.x : here.y) * TRAIN[i].w * k * amp * (1.0 - smoothstep(len * 0.12, len * 0.5, foot));
    g += a * cos(f) * TRAIN[i].xy;
    crest += a * sin(f);
  }
  return vec3(g, crest);
}
/** Wind ripples: three scales of a tileable normal map sliding over each other. */
vec2 rippleSlope(vec2 p, float foot, float dist, float rough) {
  vec2 r1 = texture2D(uWaterTex, p * 0.043 + vec2(0.0062, 0.0041) * uTime).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) * 0.131 - vec2(0.013, -0.019) * uTime).rg - 0.5;
  vec2 g = r1 * 0.75 * (1.0 - smoothstep(0.9, 5.0, foot)) + r2 * 0.4 * (1.0 - smoothstep(0.3, 1.6, foot));
  if (dist < 90.0) g += (texture2D(uWaterTex, p * 0.47 + vec2(-0.052, 0.061) * uTime).rg - 0.5) * 0.3 * (1.0 - smoothstep(20.0, 90.0, dist));
  return -g * rough;
}
/** Lacy foam pattern, 0..1; close by it breaks up into bubbles. */
float foamLace(vec2 p, float dist) {
  float a = texture2D(uWaterTex, p * 0.055 + vec2(0.004, -0.003) * uTime).b;
  float b = texture2D(uWaterTex, p * 0.171 - vec2(0.007, 0.005) * uTime).b;
  float near = 1.0 - smoothstep(14.0, 60.0, dist);
  if (near <= 0.0) return a * 0.55 + b * 0.45;
  float c = texture2D(uWaterTex, p.yx * 0.61 + vec2(0.011, -0.009) * uTime).b;
  return mix(a * 0.55 + b * 0.45, a * 0.36 + b * 0.3 + c * 0.34, near);
}
/** Turns "how much foam there is here" into broken, lacy patches of it. */
float foamCover(float amount, float lace) {
  float edge = mix(0.98, 0.12, clamp(amount, 0.0, 1.0));
  return smoothstep(edge, edge + 0.3, lace) * smoothstep(0.0, 0.12, amount);
}
#endif
`;
