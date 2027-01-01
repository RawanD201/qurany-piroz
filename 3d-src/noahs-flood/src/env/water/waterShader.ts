/**
 * Shared GLSL for the water surface and the great wave.
 * Vertical displacement uses exactly the formula of env/waves.ts.
 */
import { SKY_GLSL } from '../../gfx/glsl';
import { WAVE_COUNT } from '../waves';

export const WATER_COMMON = /* glsl */ `
#define WAVE_COUNT ${WAVE_COUNT}
uniform float uTime;
uniform float uWaterLevel;
uniform float uWaves;
uniform vec4 uWaveA[WAVE_COUNT]; // dirX, dirZ, k, omega
uniform vec4 uWaveB[WAVE_COUNT]; // amplitude, steepness, phase, 0
uniform vec3 uArkPos;
uniform float uArkYaw;
uniform float uArkFloat;
uniform float uArkHull;
uniform vec2 uArkHalf; // half beam, half length

vec2 arkLocal(vec2 xz) {
  vec2 d = xz - uArkPos.xz;
  float c = cos(uArkYaw);
  float s = sin(uArkYaw);
  return vec2(d.x * c - d.y * s, d.x * s + d.y * c);
}
`;

export const WATER_SHADING = /* glsl */ `
${SKY_GLSL}
uniform sampler2D uNoiseTex;
uniform sampler2D uWaterTex;
uniform float uRain;
uniform float uLightning;
uniform float uMudLine;

float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

/** Expanding rings where raindrops land (one per cell and moment). */
vec2 rainRings(vec2 xz, float scale, float seed) {
  vec2 q = xz * scale + seed;
  vec2 cell = floor(q);
  float h = wHash(cell);
  float t = uTime * 1.25 + h * 7.0;
  float age = fract(t);
  float h2 = wHash(cell + floor(t) * 3.7);
  vec2 c = fract(q) - 0.5 - (vec2(h2, fract(h2 * 23.7)) - 0.5) * 0.5;
  float d = length(c);
  float ring = smoothstep(0.075, 0.0, abs(d - age * 0.42)) * (1.0 - age);
  return c / max(d, 0.02) * sin((d - age * 0.42) * 55.0) * ring * step(h2, uRain);
}

/**
 * Gradient of the swell plus ripples at xz (xy), and how sharply the surface is
 * folding into a crest there (z, about 0..1). Each component fades out once its
 * wavelength approaches the pixel footprint, which prevents aliasing.
 */
vec3 waterSurface(vec2 xz, float dist) {
  float foot = max(length(fwidth(xz)), 1e-4);
  vec2 g = vec2(0.0);
  float fold = 0.0;
  float pinch = 0.0;
  for (int i = 0; i < WAVE_COUNT; i++) {
    vec4 a = uWaveA[i];
    vec4 b = uWaveB[i];
    float lambda = 6.2831853 / a.z;
    float fade = 1.0 - smoothstep(lambda * 0.12, lambda * 0.5, foot);
    float theta = a.z * dot(a.xy, xz) - a.w * uTime + b.z;
    float slope = b.x * uWaves * fade * a.z;
    g += slope * a.xy * cos(theta);
    fold += slope * sin(theta);
    pinch += b.y * slope * sin(theta);
  }
  // Water drawn together into a crest stands steeper there, and lies flatter in the trough.
  g /= max(1.0 - pinch, 0.42);
  // Wind ripples: three scales of the tileable normal map sliding over each other.
  float rough = 0.26 + uStorm * 0.42 + uRain * 0.08;
  vec2 r1 = texture2D(uWaterTex, xz * 0.043 + vec2(0.0062, 0.0041) * uTime).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, vec2(xz.x * 0.8 - xz.y * 0.6, xz.x * 0.6 + xz.y * 0.8) * 0.131 - vec2(0.013, -0.019) * uTime).rg - 0.5;
  // In a storm the wind heaps short, long-crested seas on the swell.
  vec2 along = vec2(dot(xz, vec2(0.8, -0.6)), dot(xz, vec2(0.6, 0.8)));
  vec4 chop = texture2D(uWaterTex, vec2(along.x * 0.019 - uTime * 0.021, along.y * 0.0085 + 0.37));
  float blown = smoothstep(0.15, 0.7, uStorm) * smoothstep(0.08, 0.5, uWaves) * (1.0 - smoothstep(2.5, 9.0, foot));
  vec2 cg = chop.rg - 0.5;
  g -= (cg.x * vec2(0.8, -0.6) + cg.y * 0.45 * vec2(0.6, 0.8)) * 1.5 * blown;
  fold += smoothstep(0.55, 0.9, chop.a) * 0.085 * blown;
  // The two larger scales are smoothed away with distance so they never band.
  g -= (r1 * 0.75 * (1.0 - smoothstep(0.9, 5.0, foot)) + r2 * 0.4 * (1.0 - smoothstep(0.3, 1.6, foot))) * rough;
#ifdef FINE_RIPPLES
  vec2 r3 = texture2D(uWaterTex, xz * 0.47 + vec2(-0.052, 0.061) * uTime).rg - 0.5;
  g -= r3 * 0.3 * rough * (1.0 - smoothstep(20.0, 90.0, dist));
  if (uRain > 0.01 && dist < 42.0) {
    float nearR = 1.0 - smoothstep(16.0, 42.0, dist);
    g += (rainRings(xz, 1.35, 0.0) + rainRings(xz, 2.1, 17.3) + rainRings(xz.yx, 2.9, 41.7)) * 0.62 * nearR;
  }
#endif
  return vec3(g, fold * 3.4);
}

/** Lacy foam pattern, 0..1. */
float foamLace(vec2 xz, float dist) {
  float a = texture2D(uWaterTex, xz * 0.055 + vec2(0.004, -0.003) * uTime).b;
  float b = texture2D(uWaterTex, xz * 0.171 - vec2(0.007, 0.005) * uTime).b;
  float near = 1.0 - smoothstep(14.0, 60.0, dist);
  if (near <= 0.0) return a * 0.55 + b * 0.45;
  // Close by, the lace breaks up into bubbles.
  float c = texture2D(uWaterTex, xz.yx * 0.61 + vec2(0.011, -0.009) * uTime).b;
  return mix(a * 0.55 + b * 0.45, a * 0.36 + b * 0.3 + c * 0.34, near);
}

/** Turns "how much foam there is here" into broken, lacy patches of it. */
float foamCover(float amount, float lace) {
  float edge = mix(0.98, 0.12, clamp(amount, 0.0, 1.0));
  return smoothstep(edge, edge + 0.3, lace) * smoothstep(0.0, 0.12, amount);
}

/** Does the mirror ray from p hit the ark? (box in the ark's own axes) */
float arkMirror(vec3 p, vec3 dir) {
  if (uArkHull < 0.5) return 0.0;
  vec2 lp = arkLocal(p.xz);
  float c = cos(uArkYaw);
  float s = sin(uArkYaw);
  vec3 o = vec3(lp.x, p.y - uArkPos.y, lp.y);
  vec3 d = vec3(dir.x * c - dir.z * s, dir.y, dir.x * s + dir.z * c);
  d = mix(vec3(1e-4), d, step(1e-4, abs(d)));
  vec3 lo = (vec3(-uArkHalf.x, -8.0, -uArkHalf.y) - o) / d;
  vec3 hi = (vec3(uArkHalf.x, 7.9, uArkHalf.y) - o) / d;
  vec3 tn = min(lo, hi);
  vec3 tf = max(lo, hi);
  float n = max(max(tn.x, tn.y), tn.z);
  float f = min(min(tf.x, tf.y), tf.z);
  // The further away the hull, the more the ripples blur its outline.
  float soft = 0.4 + max(n, 0.0) * 0.12;
  return smoothstep(-soft, soft, f - max(n, 0.0)) * step(0.0, f);
}

/** Light falling on foam and on the silt in the water. */
vec3 waterDaylight() {
  return (uSkyHorizon * 0.62 + uSkyZenith * 0.5) + uSunColor * max(uSunDir.y, 0.0) * 0.95 * (1.0 - smoothstep(0.2, 0.8, uStorm)) + vec3(0.55, 0.6, 0.75) * uLightning;
}

/**
 * depth: metres of water above the ground (negative when unknown: open water)
 * fold:  0..1 how sharply the surface is cresting
 * foamPos: metres along the surface, for the foam pattern (steep water needs its own)
 * Returns the colour and how opaque the water is.
 */
vec4 shadeWater(vec3 worldPos, vec3 N, float depth, float fold, float crest, float dist, float extraFoam, vec2 foamPos) {
  vec3 V = normalize(cameraPosition - worldPos);
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - NdV, 5.0);
  // Far away many small waves share a pixel: their average reflects less at grazing angles.
  fresnel *= mix(1.0, 0.62, smoothstep(60.0, 1400.0, dist) * (0.35 + 0.65 * smoothstep(0.1, 0.6, uWaves)));

  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  R = normalize(R);
  vec3 refl = skyLight(R);
  // Broken cloud light in the mirror.
  vec2 cp = R.xz / (R.y + 0.2) * 0.11;
  float cloud = texture2D(uNoiseTex, cp + uTime * 0.0011).r;
  refl *= mix(mix(0.9, 1.18, smoothstep(0.45, 0.7, cloud)), mix(0.62, 1.12, smoothstep(0.65, 0.35, cloud)), smoothstep(0.1, 0.7, uStorm));
  refl *= 1.0 + uLightning * 1.2;
  float mirrored = arkMirror(worldPos, R);
  refl = mix(refl, vec3(0.115, 0.074, 0.048) * (waterDaylight() + 0.05), mirrored * 0.9);

  // The body of the water: clear river, open flood, and silt wherever it is shallow or churned.
  vec3 light = waterDaylight();
  float known = step(0.0, depth);
  float shallow = known * (1.0 - smoothstep(0.4, 9.0, depth));
  float silt = clamp(shallow * 0.8 + smoothstep(0.15, 0.8, uStorm) * 0.62 + step(0.5, uMudLine) * 0.12, 0.0, 1.0);
  silt *= 0.8 + 0.4 * texture2D(uNoiseTex, worldPos.xz * 0.004 + uTime * 0.0006).g;
  vec3 clearBody = vec3(0.018, 0.078, 0.084);
  vec3 siltBody = vec3(0.19, 0.165, 0.118);
  vec3 body = mix(clearBody, siltBody, clamp(silt, 0.0, 1.0)) * light;
  // A storm sea is full of air: grey-green light comes back out of it, most from the slopes that face the sky.
  float churn = smoothstep(0.2, 0.75, uStorm) * smoothstep(0.1, 0.6, uWaves);
  body += vec3(0.17, 0.225, 0.205) * light * churn * (0.35 + 0.65 * N.y * N.y) * (0.62 + 0.8 * clamp(crest, 0.0, 1.0)) * (0.75 + 0.5 * texture2D(uNoiseTex, foamPos * 0.011 + uTime * 0.002).g);
  // Light carried through the thin tops of the waves.
  float thin = clamp(crest, 0.0, 1.0);
  float glow = thin * thin * (0.35 + 0.65 * pow(max(dot(V, -normalize(vec3(uSunDir.x, 0.12, uSunDir.z))), 0.0), 2.0));
  body += mix(vec3(0.05, 0.17, 0.15), vec3(0.16, 0.36, 0.31), uStorm) * light * glow;

  vec3 col = mix(body, refl, fresnel);

  // Sun glitter.
  float open = 1.0 - smoothstep(0.3, 0.85, uStorm);
  if (open > 0.0 && uSunDir.y > 0.0) {
    vec3 H = normalize(V + uSunDir);
    float nh = max(dot(N, H), 0.0);
    float e = mix(720.0, 150.0, smoothstep(10.0, 700.0, dist));
    float spec = pow(nh, e) * (e + 8.0) / 60.0 + pow(nh, 36.0) * 0.1;
    col += uSunColor * min(spec, 9.0) * open * (1.0 - mirrored);
  }

  // Foam: on breaking crests, trailing downwind, along the shore and against the hull.
  float lace = foamLace(foamPos, dist);
  float gusts = texture2D(uNoiseTex, foamPos * 0.013 + uTime * 0.004).r - 0.5;
  float sea = smoothstep(0.18, 0.75, uWaves);
  float breaking = smoothstep(0.42, 0.86, fold + gusts * 0.9) * sea;
  // Young foam lies thick and white on the crest; what it leaves behind spreads thin down the back of the wave.
  float spent = smoothstep(0.12, 0.62, fold + gusts * 1.5) * sea * 0.42;
  float amount = max(breaking, spent);
  float streak = texture2D(uNoiseTex, vec2(dot(worldPos.xz, vec2(0.8, -0.6)) * 0.006, dot(worldPos.xz, vec2(0.6, 0.8)) * 0.05) + uTime * 0.003).g;
  amount = max(amount, smoothstep(0.56, 0.78, streak) * sea * uStorm * 0.4);
  if (known > 0.5) {
    float lap = 0.5 + 0.5 * sin(uTime * 0.9 + gusts * 9.0);
    float reach = 0.1 + uWaves * 4.2 * (0.6 + 0.4 * lap);
    float shore = 1.0 - smoothstep(0.0, reach, depth);
    amount = max(amount, shore * mix(0.2, 1.0, smoothstep(0.05, 0.4, uWaves)));
  }
  if (uArkFloat > 0.01) {
    vec2 q = max(abs(arkLocal(worldPos.xz)) - uArkHalf, 0.0);
    float d = length(q);
    float slap = 0.5 + 0.5 * sin(uTime * 1.1 + worldPos.x * 0.11 + worldPos.z * 0.09);
    amount = max(amount, (1.0 - smoothstep(0.0, 1.6 + uWaves * 5.0 * (0.5 + slap), d)) * (0.45 + 0.55 * sea) * uArkFloat);
    col *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 5.0, d)), uArkFloat);
  }
  amount = max(amount, extraFoam);
  float foam = foamCover(amount, lace) * (1.0 - smoothstep(500.0, 1500.0, dist) * 0.8);
  // Churned air just under the surface lightens the water around the foam.
  col = mix(col, mix(vec3(0.2, 0.3, 0.28), vec3(0.4, 0.44, 0.41), breaking) * light, clamp(amount * 0.42 * sea, 0.0, 0.4) * (1.0 - smoothstep(250.0, 1200.0, dist)));
  vec3 foamCol = vec3(0.8, 0.82, 0.8) * light * (0.5 + 0.5 * lace) * (0.72 + 0.28 * N.y);
  col = mix(col, foamCol, foam * mix(0.72, 0.94, breaking));

  float opaque = 1.0 - exp(-max(depth, 0.0) * mix(1.5, 3.4, max(silt, smoothstep(0.1, 0.5, uStorm))));
  float alpha = known > 0.5 ? max(mix(opaque, 1.0, fresnel), foam) * smoothstep(0.0, 0.09, depth) : 1.0;
  return vec4(col, alpha);
}
`;
