/** Shader pieces shared by several materials. */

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

/**
 * The night sky: `vec3 starField(dir, time)`, `vec3 milkyWay(dir)` and
 * `vec4 moonDisc(dir, moonDir, radius, phase)` (colour, cover). Needs `uNoiseTex`.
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
/** The band of our galaxy, with its dark lanes. */
vec3 milkyWay(vec3 d) {
  const vec3 pole = vec3(0.7071, 0.2425, -0.6643);
  const vec3 ax = vec3(-0.2, 0.963, 0.1386);
  float across = dot(d, pole);
  vec3 bi = cross(pole, ax);
  float along = atan(dot(d, bi), dot(d, ax));
  vec2 uv = vec2(along * 0.55, across * 0.85);
  float n1 = texture2D(uNoiseTex, uv * 0.42 + 0.13).r;
  float n2 = texture2D(uNoiseTex, uv * 1.15 + 0.4).g;
  float n3 = texture2D(uNoiseTex, uv * 3.1).r;
  float core = 0.65 + 0.35 * cos(along - 0.6);
  float band = exp(-across * across * mix(30.0, 15.0, core));
  float cloud = smoothstep(0.24, 0.8, n1 * 0.55 + n2 * 0.3 + n3 * 0.15) * band * core;
  float lane = smoothstep(0.42, 0.66, n2 * 0.6 + n1 * 0.4) * exp(-across * across * 130.0);
  vec3 c = mix(vec3(0.34, 0.42, 0.62), vec3(0.78, 0.68, 0.58), core * band) * cloud * (1.0 - lane * 0.7);
  return c + band * vec3(0.05, 0.065, 0.1);
}
/** phase: 0 new .. 1 full; the lit side faces +x of the disc (turn it with phase < 0). */
vec4 moonDisc(vec3 d, vec3 m, float radius, float phase) {
  float c = dot(d, m);
  if (c < 0.9) return vec4(0.0);
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), m));
  vec3 y = cross(m, x);
  vec2 q = vec2(dot(d, x), dot(d, y)) / radius;
  float r = length(q);
  float aa = max(fwidth(r), 1e-4);
  float cover = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
  if (cover <= 0.0) return vec4(0.0);
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 n = vec3(q, z);
  float a = acos(clamp(2.0 * abs(phase) - 1.0, -1.0, 1.0));
  vec3 sun = vec3(sin(a) * (phase < 0.0 ? -1.0 : 1.0), 0.0, cos(a));
  float lit = smoothstep(-0.02, 0.22, dot(n, sun));
  float seas = smoothstep(0.46, 0.64, texture2D(uNoiseTex, q * 0.13 + vec2(0.31, 0.62)).r * 0.65 + texture2D(uNoiseTex, q * 0.31 + 0.2).g * 0.35);
  float rough = texture2D(uNoiseTex, q * 0.85).a;
  vec3 face = mix(vec3(1.0, 0.97, 0.9), vec3(0.56, 0.58, 0.62), seas * 0.75) * (0.85 + rough * 0.3) * (0.72 + 0.28 * z);
  return vec4(face * lit + vec3(0.012, 0.016, 0.026), cover);
}
`;
