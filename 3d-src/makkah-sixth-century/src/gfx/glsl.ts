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

/** The moon: `vec4 moonDisc(...)`. Needs `uNoiseTex`. */
export const MOON_GLSL = /* glsl */ `
/**
 * The moon's face as the sun lights it: toSun is where the sun stands in the sky, lit the
 * share of the face it reaches, north the pole of the sky. rgb light, a: 1 on the disc.
 */
vec4 moonDisc(vec3 d, vec3 m, float radius, float lit, vec3 toSun, vec3 north) {
  // Measured before anything is skipped: next to skipped pixels the graphics chip would get it wrong.
  float aa = max(length(fwidth(d)) / radius, 1e-4);
  if (dot(d, m) < 0.99) return vec4(0.0);
  vec3 up = normalize(north - m * dot(north, m));
  vec3 right = cross(m, up);
  vec2 q = vec2(dot(d, right), dot(d, up)) / radius;
  float r = length(q);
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
