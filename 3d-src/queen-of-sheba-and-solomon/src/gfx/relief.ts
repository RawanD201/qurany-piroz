/**
 * Fine relief for large plain surfaces: weathered rock on slopes, grain and small
 * stones on level ground, uneven plaster on walls, leaves and bark on trees. The shape stays as it is; only
 * the way light falls on it and its tone gain detail, worked out from the place in
 * the world, so there is no texture to stretch or repeat. Detail finer than a pixel
 * is left out, which keeps the distance calm.
 */
import type { Material } from 'three';

export interface ReliefOptions {
  /** ground: rock where steep, grain where level; wall: hand-laid plaster and stone; plant: leaves where the colour is green, bark elsewhere. */
  kind: 'ground' | 'wall' | 'plant';
  level: 'low' | 'medium' | 'high';
  /** 1 = as designed. */
  strength?: number;
  /** Strength on level ground (ground only). */
  flat?: number;
}

const FUNCTIONS = /* glsl */ `
varying vec3 vReliefAt;
float reliefHash(ivec3 p) {
  uvec3 q = uvec3(p) * uvec3(1597334673u, 3812015801u, 2798796415u);
  uint n = (q.x ^ q.y ^ q.z) * 1597334673u;
  return float(n >> 8) / 16777215.0;
}
/** Smooth noise 0..1 (x) and its gradient (yzw). */
vec4 reliefNoise(vec3 p) {
  vec3 c = floor(p);
  vec3 f = p - c;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 d = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  ivec3 i = ivec3(c);
  float a = reliefHash(i);
  float b = reliefHash(i + ivec3(1, 0, 0));
  float e = reliefHash(i + ivec3(0, 1, 0));
  float g = reliefHash(i + ivec3(1, 1, 0));
  float h = reliefHash(i + ivec3(0, 0, 1));
  float k = reliefHash(i + ivec3(1, 0, 1));
  float l = reliefHash(i + ivec3(0, 1, 1));
  float m = reliefHash(i + ivec3(1, 1, 1));
  float k1 = b - a, k2 = e - a, k3 = h - a;
  float k4 = a - b - e + g, k5 = a - e - h + l, k6 = a - b - h + k, k7 = -a + b + e - g + h - k - l + m;
  return vec4(
    a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z,
    d * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y)
  );
}
/** Width of a pixel on the surface. Seen flat along the ground it is far longer than wide: something in between, so that near ground keeps its grain. */
float reliefPixel(vec3 at) {
  float a = length(dFdx(at));
  float b = length(dFdy(at));
  return max(sqrt(a * b), max(a, b) * 0.4);
}
/** One size of relief: adds its slope to s and its height (-1..1) to t. Creased ones look broken, smooth ones worn. */
void reliefAdd(vec3 at, vec3 stretch, float size, float amount, float crease, float px, inout vec3 s, inout float t) {
  float w = amount * (1.0 - smoothstep(0.22, 0.6, px / size));
  if (w <= 0.0) return;
  vec4 n = reliefNoise(at * stretch / size + size * 7.3);
  float v = n.x * 2.0 - 1.0;
  float side = v < 0.0 ? 1.0 : -1.0;
  float soft = 1.0 - smoothstep(0.0, 0.12, abs(v)) * 1.0;
  float slope = mix(1.0, side * (1.0 - soft * 0.7), crease);
  float height = mix(v, 1.0 - 2.0 * abs(v), crease);
  s += n.yzw * 2.0 * stretch * slope * w;
  t += height * w;
}
`;

const GROUND = /* glsl */ `
{
  vec3 up = inverseTransformDirection(normal, viewMatrix);
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  float steep = 1.0 - smoothstep(0.72, 0.93, up.y);
  vec3 s = vec3(0.0);
  float t = 0.0;
  if (steep > 0.01) {
    // Gullies running down, then beds of stone lying level, then broken faces.
    vec3 warp = vec3(0.0, 1.0, 0.0) * (reliefNoise(at / 31.0).x - 0.5) * 16.0;
    vec3 r = vec3(0.0);
    float h = 0.0;
    reliefAdd(at, vec3(1.0, 0.32, 1.0), 22.0, 0.34, 1.0, px, r, h);
    reliefAdd(at + warp, vec3(0.35, 1.5, 0.35), 9.0, 0.2, 0.6, px, r, h);
    reliefAdd(at, vec3(1.0, 0.6, 1.0), 6.0, 0.26, 1.0, px, r, h);
#if RELIEF_DETAIL > 0
    reliefAdd(at, vec3(1.0, 1.3, 1.0), 2.1, 0.22, 1.0, px, r, h);
#endif
#if RELIEF_DETAIL > 1
    reliefAdd(at, vec3(1.0), 0.7, 0.18, 0.7, px, r, h);
    reliefAdd(at, vec3(1.0), 0.21, 0.12, 0.3, px, r, h);
#endif
    s += r * steep * 0.62;
    t += h * steep;
  }
  if (steep < 0.99) {
    vec3 r = vec3(0.0);
    float h = 0.0;
    // Broad paler and darker stretches; the wind's ripples come and go with them.
    reliefAdd(at, vec3(1.0), 46.0, 0.16, 0.0, px, r, h);
    float swept = smoothstep(-0.02, 0.07, h);
    r = vec3(0.0);
    reliefAdd(at, vec3(1.0, 1.0, 1.7), 2.3, 0.05 * swept, 0.0, px, r, h);
#if RELIEF_DETAIL > 0
    reliefAdd(at, vec3(1.0), 0.34, 0.055, 0.0, px, r, h);
#endif
#if RELIEF_DETAIL > 1
    reliefAdd(at, vec3(1.0), 0.085, 0.085, 0.0, px, r, h);
    reliefAdd(at, vec3(1.0), 0.026, 0.09, 0.0, px, r, h);
#endif
    s += r * (1.0 - steep) * RELIEF_FLAT;
    t += h * (1.0 - steep) * 0.75 * RELIEF_FLAT;
  }
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH);
  float tone = clamp(t * RELIEF_STRENGTH, -1.0, 1.0);
  diffuseColor.rgb *= 1.0 + tone * mix(0.3, 0.42, steep);
  // Fresh breaks are a little warmer than the weathered skin.
  diffuseColor.rgb *= mix(vec3(1.0), vec3(1.035, 1.0, 0.96), clamp(tone * 1.5, 0.0, 1.0) * steep);
}
`;

const WALL = /* glsl */ `
{
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  vec3 s = vec3(0.0);
  float t = 0.0;
  // Washed by rain from above: long pale and dark runs.
  reliefAdd(at, vec3(1.0, 0.22, 1.0), 2.6, 0.24, 0.0, px, s, t);
  s = vec3(0.0);
  reliefAdd(at, vec3(1.0), 0.9, 0.14, 0.0, px, s, t);
#if RELIEF_DETAIL > 0
  reliefAdd(at, vec3(1.0, 1.4, 1.0), 0.3, 0.13, 0.2, px, s, t);
#endif
#if RELIEF_DETAIL > 1
  reliefAdd(at, vec3(1.0), 0.1, 0.11, 0.0, px, s, t);
  reliefAdd(at, vec3(1.0), 0.032, 0.09, 0.0, px, s, t);
#endif
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH * 0.5);
  diffuseColor.rgb *= 1.0 + clamp(t * RELIEF_STRENGTH, -1.0, 1.0) * 0.32;
}
`;

const PLANT = /* glsl */ `
{
  vec3 at = vReliefAt;
  float px = reliefPixel(at);
  vec3 s = vec3(0.0);
  float t = 0.0;
  if (diffuseColor.g > diffuseColor.r * 1.02) {
    // Leaves: sprays of them turned every way, thin toward the outline, dark in between.
    vec4 a = reliefNoise(at / 0.3);
    vec4 b = reliefNoise(at / 0.11 + 3.1);
    float near = 1.0 - smoothstep(0.03, 0.09, px);
    float leafy = mix(a.x, b.x, 0.45);
    float outline = 1.0 - abs(dot(normal, normalize(vViewPosition)));
    if (leafy < smoothstep(0.35, 1.0, outline) * 0.62 * near) discard;
    s = (a.yzw * 0.55 + b.yzw * 0.4 * near) * (1.0 - smoothstep(0.1, 0.3, px));
    vec3 up = inverseTransformDirection(normal, viewMatrix);
    diffuseColor.rgb *= mix(0.5, 1.45, smoothstep(0.25, 0.75, leafy)) * mix(0.7, 1.1, up.y * 0.5 + 0.5);
    diffuseColor.r *= mix(0.92, 1.14, a.x);
  } else {
    reliefAdd(at, vec3(1.0, 0.25, 1.0), 0.12, 0.3, 0.8, px, s, t);
    reliefAdd(at, vec3(1.0, 0.5, 1.0), 0.04, 0.2, 0.3, px, s, t);
    diffuseColor.rgb *= 1.0 + clamp(t, -1.0, 1.0) * 0.6;
  }
  vec3 g = (viewMatrix * vec4(s, 0.0)).xyz;
  normal = normalize(normal - (g - normal * dot(g, normal)) * RELIEF_STRENGTH);
}
`;

const CODE = { ground: GROUND, wall: WALL, plant: PLANT } as const;

/** Adds the relief on top of whatever the material already does in its shaders. */
export function addRelief<M extends Material>(material: M, { kind, level, strength = 1, flat = 1 }: ReliefOptions): M {
  if (material.userData.relief) return material;
  material.userData.relief = kind;
  const inner = material.onBeforeCompile;
  const innerKey = material.customProgramCacheKey.call(material);
  const detail = level === 'high' ? 2 : level === 'medium' ? 1 : 0;
  const defines = `#define RELIEF_DETAIL ${detail}\n#define RELIEF_STRENGTH ${strength.toFixed(3)}\n#define RELIEF_FLAT ${flat.toFixed(3)}\n`;
  material.onBeforeCompile = (shader, renderer) => {
    inner.call(material, shader, renderer);
    const spot = ['#include <project_vertex>', '#include <worldpos_vertex>', '#include <fog_vertex>'].find((k) => shader.vertexShader.includes(k));
    if (!spot || !shader.fragmentShader.includes('#include <lights_physical_fragment>')) return;
    // Leaves move with the wind: they are told apart by their place on the plant, not in the world.
    const place =
      kind === 'plant'
        ? `  vReliefAt = position;
#ifdef USE_INSTANCING
  vReliefAt = position * length(instanceMatrix[1].xyz) + fract(instanceMatrix[3].xyz * 0.37) * 19.0;
#endif`
        : `  vec4 reliefAt = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  reliefAt = instanceMatrix * reliefAt;
#endif
  vReliefAt = (modelMatrix * reliefAt).xyz;`;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vReliefAt;').replace(
      spot,
      `${spot}
{
${place}
}`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${defines}${FUNCTIONS}`)
      .replace('#include <lights_physical_fragment>', `${CODE[kind]}\n#include <lights_physical_fragment>`);
  };
  material.customProgramCacheKey = () => `${innerKey}|relief:${kind}:${detail}:${strength}:${flat}`;
  return material;
}
