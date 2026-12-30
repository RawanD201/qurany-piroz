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

/** The moon: `vec4 moonDisc(dir, moonDir, radius, phase)` (colour, cover). Needs `uNoiseTex`. */
export const MOON_GLSL = /* glsl */ `
/** phase: 0 new .. 1 full; the lit side faces +x of the disc (turn it with phase < 0). */
vec4 moonDisc(vec3 d, vec3 m, float radius, float phase) {
  // How far one pixel reaches; taken before anything is left out, or its edge would show as a ring of dots.
  float aa = max(length(fwidth(d)) / radius, 1e-4);
  if (dot(d, m) < 0.99) return vec4(0.0);
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), m));
  vec3 y = cross(m, x);
  vec2 q = vec2(dot(d, x), dot(d, y)) / radius;
  float r = length(q);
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
