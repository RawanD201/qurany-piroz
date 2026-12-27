/** Shader pieces shared by several materials. */

/** Tilts a view-space normal by a height (metres) that varies over the surface: `bumped(normal, viewPosition, height)`. */
export const BUMP_GLSL = /* glsl */ `
vec3 bumped(vec3 N, vec3 P, float h) {
  vec3 dx = dFdx(P), dy = dFdy(P);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  // Steep steps are eased, so that grains do not glint one by one.
  float steep = length(g) / max(abs(det), 1e-9);
  g /= 1.0 + 0.9 * steep;
  return normalize(abs(det) * N - g + N * 1e-9);
}
`;

/**
 * The night sky: `vec3 starField(dir, time)` and `vec4 moonDisc(...)`. Needs `uNoiseTex`.
 */
export const NIGHT_SKY_GLSL = /* glsl */ `
float nsHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
// One layer of stars: at most one in each small cell of direction.
vec3 starLayer(vec3 d, float cells, float density, float size, float time) {
  vec3 p = d * cells;
  vec3 i = floor(p);
  float r = nsHash(i);
  if (r > density) return vec3(0.0);
  float k = r / density;
  vec3 at = i + 0.25 + 0.5 * vec3(nsHash(i + 7.1), nsHash(i + 13.7), nsHash(i + 29.3));
  // Distance on the sky, not through the shell of cells.
  float off = length(cross(normalize(at), d)) * cells;
  float mag = pow(1.0 - k, 3.0);
  float s = size * (0.55 + 0.75 * mag);
  // Never thinner than a pixel; what is lost in size is lost in brightness instead.
  float px = max(fwidth(p.x) + fwidth(p.y) + fwidth(p.z), 1e-4) * 0.45;
  float w = max(s, px);
  float core = exp(-off * off / (w * w)) * (s * s) / (w * w);
  float twinkle = 0.82 + 0.18 * sin(time * (1.4 + k * 3.7) + k * 91.0);
  vec3 tint = mix(vec3(1.0, 0.82, 0.62), vec3(0.72, 0.84, 1.0), smoothstep(0.15, 0.85, nsHash(i + 3.3)));
  return tint * core * twinkle * (0.25 + 2.4 * mag);
}
vec3 starField(vec3 d, float time) {
  vec3 s = starLayer(d, 46.0, 0.05, 0.05, time) * 1.5;
  s += starLayer(d.zxy, 95.0, 0.075, 0.085, time);
  s += starLayer(d.yzx, 190.0, 0.12, 0.13, time) * 0.55;
  return s;
}
/**
 * The moon's face as the sun lights it: toSun is where the sun stands in the sky, lit the
 * share of the face it reaches, north the pole of the sky. rgb light, a: 1 on the disc.
 */
vec4 moonDisc(vec3 d, vec3 m, float radius, float lit, vec3 toSun, vec3 north) {
  if (dot(d, m) < 0.99) return vec4(0.0);
  vec3 up = normalize(north - m * dot(north, m));
  vec3 right = cross(m, up);
  vec2 q = vec2(dot(d, right), dot(d, up)) / radius;
  float r = length(q);
  float aa = max(fwidth(r), 1e-4);
  float cover = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
  if (cover <= 0.0) return vec4(0.0);
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec2 limb = vec2(dot(toSun, right), dot(toSun, up));
  limb /= max(length(limb), 1e-4);
  float a = acos(clamp(2.0 * lit - 1.0, -1.0, 1.0));
  float light = smoothstep(-0.02, 0.2, dot(vec3(q, z), vec3(limb * sin(a), cos(a))));
  float seas = smoothstep(0.46, 0.64, textureLod(uNoiseTex, q * 0.13 + vec2(0.31, 0.62), 0.0).r * 0.65 + textureLod(uNoiseTex, q * 0.31 + 0.2, 0.0).g * 0.35);
  float rough = textureLod(uNoiseTex, q * 0.85, 0.0).a;
  vec3 face = mix(vec3(1.0, 0.97, 0.9), vec3(0.56, 0.58, 0.62), seas * 0.75) * (0.85 + rough * 0.3) * (0.72 + 0.28 * z);
  return vec4(face * light + vec3(0.01, 0.013, 0.02), cover);
}
`;
