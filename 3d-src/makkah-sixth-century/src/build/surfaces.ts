/**
 * Surfaces of buildings and everyday things, all drawn from the shared noise:
 * mud plaster fallen away from its bricks and stained by the ground, dressed
 * stone, weathered wood, coarse undyed cloth and fired clay. `uv` holds metres
 * along the wall and up it (see kit.ts).
 */
import { DoubleSide, FrontSide, MeshStandardMaterial, type IUniform, type WebGLProgramParametersWithUniforms } from 'three';
import { BUMP_GLSL } from '../gfx/glsl';
import type { SurfaceUniforms } from '../gfx/uniforms';

export type SurfaceKind = 'adobe' | 'masonry' | 'wood' | 'cloth' | 'stone' | 'clay' | 'tile' | 'dark' | 'courses' | 'painted' | 'metal';

const FRAGMENT_PARS = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform sampler2D uRockTex;
varying vec3 vSetPos;
varying vec3 vSetNor;
varying vec2 vSetUv;
varying float vAbove; // metres above the ground
${BUMP_GLSL}
float gHeight;
float gRough;
float setHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

const ADOBE = /* glsl */ `
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.047 + 0.3).r;
  float mid = texture2D(uNoiseTex, w * 0.21).g;
  float trowel = texture2D(uNoiseTex, w * vec2(0.42, 0.85)).r;
  float grain = texture2D(uNoiseTex, w * 1.15).a;
  // Chopped straw in the mud: short, thin and pointing every way.
  float straw = smoothstep(0.74, 0.86, texture2D(uNoiseTex, vec2(w.x + w.y * 0.6, w.y - w.x * 0.5) * vec2(1.1, 5.2) + broad).a) + smoothstep(0.76, 0.88, texture2D(uNoiseTex, vec2(w.x - w.y * 0.8, w.y + w.x * 0.7) * vec2(5.6, 1.2) + mid).a);
  // Where the plaster has fallen: a crumbling edge, two fingers thick, and the bricks behind it.
  float field = texture2D(uNoiseTex, w * 0.083 + 0.71).r + (mid - 0.5) * 0.3 + (grain - 0.5) * 0.035;
  float gone = smoothstep(0.63, 0.63 + 0.014, field) * wall;
  float over = smoothstep(0.63, 0.63 + 0.03, texture2D(uNoiseTex, (w + vec2(0.012, 0.055)) * 0.083 + 0.71).r + (mid - 0.5) * 0.3);
  // Bricks laid by eye, and worn by the rain since the plaster fell.
  vec2 b = vec2(w.x + (mid - 0.5) * 0.03, w.y + (trowel - 0.5) * 0.028) / vec2(0.38, 0.135);
  float row = floor(b.y);
  b.x += mod(row, 2.0) * 0.5 + setHash(vec2(row, 5.0)) * 0.16;
  vec2 f = fract(b);
  float each = setHash(floor(b));
  vec2 e = min(f, 1.0 - f) * vec2(0.38, 0.135);
  float near = 1.0 - smoothstep(0.25, 0.7, fwidth(b.y));
  float edge = min(e.x, e.y) - 0.01 * smoothstep(0.03, 0.0, max(e.x, e.y)) + (grain - 0.5) * 0.012 * (0.6 + each);
  float brick = mix(0.85, smoothstep(0.001, 0.02, edge), near);
  // Hairline cracks where the mud shrank as it dried.
  float crack = (1.0 - smoothstep(0.06, 0.4, texture2D(uRockTex, w * 0.29 + 0.13).a)) * smoothstep(0.5, 0.66, mid * 0.5 + broad * 0.5) * (1.0 - smoothstep(0.004, 0.02, fwidth(w.y)));
  vec3 plaster = diffuseColor.rgb * vec3(1.03, 1.0, 0.95) * (0.78 + broad * 0.4) * (0.84 + trowel * 0.32) * (0.94 + grain * 0.12) * (1.0 + straw * 0.1) * (1.0 - crack * 0.38);
  // The lowest coat still clings around the gap.
  plaster = mix(plaster, diffuseColor.rgb * vec3(0.9, 0.84, 0.77) * (0.78 + mid * 0.34), 0.7 * smoothstep(0.63 - 0.045, 0.63 - 0.03, field) * wall);
  vec3 bricks = diffuseColor.rgb * vec3(0.86, 0.79, 0.71) * mix(1.0, 0.78 + each * 0.36, near) * (0.58 + 0.42 * brick) * (0.84 + grain * 0.24) * (0.86 + trowel * 0.24);
  // The thickness of the plaster above shades the topmost bricks.
  bricks *= mix(1.0, 0.56, (1.0 - over) * near);
  diffuseColor.rgb = mix(plaster, bricks, gone);
  // Here and there rain has run down from the roof, broad and faint.
  float run = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 0.021), 3.5).r * 0.72 + mid * 0.28;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.55, 0.78, run);
  // Earth has splashed up from the street, and salts bloom above the damp.
  float up = vAbove + (mid - 0.5) * 0.5 + (broad - 0.5) * 0.5;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + vec3(0.105, 0.078, 0.05), wall * 0.72 * (1.0 - smoothstep(0.0, 0.7, up)));
  diffuseColor.rgb *= 1.0 + 0.1 * wall * smoothstep(0.35, 0.65, up) * (1.0 - smoothstep(0.65, 1.1, up));
  // The wall swells and hollows by a finger; a wave, for the texels of the noise would show as ruled lines.
  float swell = sin(w.x * 1.9 + w.y * 0.6 + mid * 1.2) + sin(w.y * 2.3 - w.x * 0.7 + 1.0);
  gHeight = mix(trowel * 0.017 + swell * 0.004 + grain * 0.0026 + straw * 0.0011 - crack * 0.004, brick * 0.012 * near + grain * 0.005 + trowel * 0.006 - 0.02, gone);
  gRough = 0.96;
}
`;

const WOOD = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  float grain = texture2D(uNoiseTex, vec2(w.x * 2.3, w.y * 0.21)).a;
  float cross = texture2D(uNoiseTex, vec2(w.x * 0.21, w.y * 2.3)).a;
  float broad = texture2D(uNoiseTex, w * 0.31).r;
  float g = mix(cross, grain, 0.6);
  diffuseColor.rgb *= (0.66 + g * 0.6) * (0.8 + broad * 0.4);
  gHeight = g * 0.004;
  gRough = 0.86;
}
`;

const CLOTH = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetPos.xz + vSetPos.y * vec2(0.7, 0.4);
  float a = texture2D(uNoiseTex, w * vec2(0.4, 3.3)).a;
  float b = texture2D(uNoiseTex, w * vec2(3.3, 0.4)).a;
  float worn = texture2D(uNoiseTex, w * 0.18).r;
  diffuseColor.rgb *= (0.8 + (a + b) * 0.2) * (0.78 + worn * 0.44);
  gHeight = (a + b) * 0.0025;
  gRough = 0.97;
}
`;

const STONE = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  float broad = texture2D(uNoiseTex, w * 0.12).r;
  float mid = texture2D(uNoiseTex, w * 0.6).g;
  float grain = texture2D(uNoiseTex, w * 2.1).a;
  diffuseColor.rgb *= (0.74 + broad * 0.5) * (0.86 + mid * 0.28) * (0.88 + grain * 0.24);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.4 * (1.0 - smoothstep(0.0, 0.4, up + mid * 0.3 - 0.1)));
  gHeight = mid * 0.012 + grain * 0.004;
  gRough = 0.9;
}
`;

const CLAY = /* glsl */ `
#include <color_fragment>
{
  float ring = texture2D(uNoiseTex, vec2(vSetPos.x * 0.08, vSetPos.y * 1.7)).a;
  float mottled = texture2D(uNoiseTex, vSetPos.xy * 0.7 + vSetPos.z * 0.6).r;
  diffuseColor.rgb *= (0.88 + ring * 0.2) * (0.72 + mottled * 0.56);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.175, 0.11), 0.5 * (1.0 - smoothstep(0.0, 0.3, up)));
  gHeight = ring * 0.002;
  gRough = 0.78;
}
`;

/** Rows of round clay tiles; `uv`: metres across the slope and up it. */
const TILE = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  vec2 b = vec2(w.x / 0.24, w.y / 0.42);
  vec2 f = fract(b);
  float near = 1.0 - smoothstep(0.2, 0.7, fwidth(b.x));
  float each = setHash(floor(b) + floor(vSetPos.xz * 0.05));
  float broad = texture2D(uNoiseTex, w * 0.07).r;
  float grain = texture2D(uNoiseTex, w * 1.4).a;
  float barrel = sqrt(max(0.0, 1.0 - pow(f.x * 2.0 - 1.0, 2.0)));
  float lip = smoothstep(0.0, 0.16, f.y);
  diffuseColor.rgb *= (0.72 + broad * 0.5) * mix(1.0, 0.72 + each * 0.5, near) * (0.9 + grain * 0.2);
  diffuseColor.rgb *= mix(0.72, (0.42 + 0.58 * barrel) * (0.55 + 0.45 * lip), near);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.14, 0.13, 0.1), 0.45 * smoothstep(0.55, 0.75, texture2D(uNoiseTex, w * 0.13 + 0.4).g));
  gHeight = (barrel * 0.05 + (1.0 - f.y) * 0.03) * near;
  gRough = 0.88;
}
`;

/** Courses of dressed blocks with worn edges. */
const MASONRY = /* glsl */ `
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  vec2 size = mix(vec2(1.05, 1.15), vec2(1.05, 0.52), wall);
  float broad = texture2D(uNoiseTex, w * 0.041 + 0.17).r;
  float mid = texture2D(uNoiseTex, w * 0.23).g;
  float grain = texture2D(uNoiseTex, w * 1.3).a;
  float hewn = texture2D(uRockTex, w * 0.37 + 0.2).b;
  // Set by eye: no course is quite level.
  vec2 b = (w + (vec2(grain, mid) - 0.5) * vec2(0.02, 0.05)) / size;
  float row = floor(b.y);
  b.x = b.x + setHash(vec2(row, 7.0)) * 3.0;
  float wide = 0.8 + 0.5 * setHash(vec2(row, 21.0));
  b.x /= wide;
  vec2 f = fract(b);
  vec2 e = min(f, 1.0 - f) * size * vec2(wide, 1.0);
  float near = 1.0 - smoothstep(0.12, 0.5, fwidth(b.y));
  float edge = min(e.x, e.y) - 0.03 * smoothstep(0.09, 0.0, max(e.x, e.y)) + (mid - 0.5) * 0.03 + (hewn - 0.5) * 0.03;
  float block = mix(0.85, smoothstep(0.006, 0.05, edge), near);
  float each = setHash(floor(b));
  diffuseColor.rgb *= (0.8 + broad * 0.36) * (0.86 + mid * 0.28) * (0.9 + grain * 0.2);
  diffuseColor.rgb *= mix(1.0, 0.84 + each * 0.3, near) * (0.6 + 0.4 * block);
  diffuseColor.rgb *= 0.8 + hewn * 0.4;
  float run = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 0.021), 3.5).r * 0.72 + mid * 0.28;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.55, 0.78, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.19, 0.125), 0.4 * wall * (1.0 - smoothstep(0.0, 0.8, vAbove + mid * 0.5 - 0.2)));
  gHeight = (block * 0.024 + each * 0.01) * near + mid * 0.008 + hewn * 0.014 + grain * 0.003;
  gRough = 0.92;
}
`;

const DARK_ROOM = /* glsl */ `
#include <color_fragment>
gHeight = 0.0;
gRough = 1.0;
`;

/**
 * Inside the Kaaba. The walls: a course of stone, a course of timber, by turns; higher
 * up a coat of gypsum with a painted frieze. `uPaint` is drawn in world/paintings.ts.
 */
const COURSES = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  float c = 0.29;
  float row = floor(w.y / c);
  float timber = mod(row, 2.0);
  float len = mix(0.66, 3.3, timber);
  float bx = w.x / len + setHash(vec2(row, 3.0)) * 5.0;
  float each = setHash(vec2(floor(bx), row));
  float ex = min(fract(bx), 1.0 - fract(bx)) * len;
  float ey = min(fract(w.y / c), 1.0 - fract(w.y / c)) * c;
  float near = 1.0 - smoothstep(0.1, 0.45, fwidth(w.y / c));
  float broad = texture2D(uNoiseTex, w * 0.05 + 0.2).r;
  float mid = texture2D(uNoiseTex, w * 0.31).g;
  float grain = texture2D(uNoiseTex, w * 1.7).a;
  float fibre = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 2.7)).a;
  float chisel = texture2D(uNoiseTex, w * vec2(3.1, 1.3)).r;
  vec3 stone = vec3(0.33, 0.295, 0.255) * (0.7 + each * 0.5) * (0.74 + mid * 0.5) * (0.86 + grain * 0.28);
  vec3 beam = vec3(0.186, 0.122, 0.076) * (0.76 + each * 0.44) * (0.5 + fibre * 0.95) * (0.84 + broad * 0.32);
  vec3 bare = mix(stone, beam, timber);
  float joint = smoothstep(0.004, 0.026, min(ex, ey) + (mid - 0.5) * 0.012);
  bare *= mix(0.84, 0.36 + 0.64 * joint, near);
  // Gypsum above the reach of a hand, hand-smoothed, its lower edge uneven.
  float coat = smoothstep(5.12, 5.17, w.y + (mid - 0.5) * 0.05);
  vec3 lime = vec3(0.71, 0.645, 0.53) * (0.82 + broad * 0.26) * (0.93 + chisel * 0.1);
  vec2 f = vec2(w.x / 3.6, clamp((w.y - 5.24) / 0.9, 0.0, 1.0));
  vec4 vine = texture2D(uPaint, vec2(f.x, 0.5 + f.y * 0.5)) * step(5.24, w.y) * step(w.y, 6.14);
  vec2 h = vec2(w.x / 1.8, clamp((w.y - 7.66) / 0.45, 0.0, 1.0));
  vec4 rim = texture2D(uPaint, vec2(h.x, 0.5 + h.y * 0.5)) * step(7.66, w.y) * step(w.y, 8.11);
  float kept = smoothstep(0.24, 0.42, grain * 0.5 + mid * 0.62);
  lime = mix(lime, vine.rgb / max(vine.a, 0.01), vine.a * 0.86 * kept);
  lime = mix(lime, rim.rgb / max(rim.a, 0.01), rim.a * 0.82 * kept);
  // Soot from lamps and incense gathers under the ceiling.
  lime *= 1.0 - 0.34 * smoothstep(6.8, 8.4, w.y + broad * 0.9);
  diffuseColor.rgb = mix(bare, lime, coat);
  gHeight = mix(joint * 0.014 * near + mix(chisel * 0.007, fibre * 0.004, timber), chisel * 0.003 + 0.016, coat);
  gRough = 0.93;
}
`;

/** Wood under paint: trees around the pillars, stars on the ceiling. `uv`: metres around and up, or the plan. */
const PAINTED = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  float flat_ = step(0.7, abs(vSetNor.y));
  float fibre = texture2D(uNoiseTex, mix(vec2(w.x * 2.6, w.y * 0.2), vec2(w.x * 0.2, w.y * 2.6), flat_)).a;
  float broad = texture2D(uNoiseTex, w * 0.23).r;
  float grain = texture2D(uNoiseTex, w * 1.9).a;
  vec3 wood = diffuseColor.rgb * (0.56 + fibre * 0.8) * (0.82 + broad * 0.36);
  // Pillars: a pale ground with a palm on either side, between bands of red and black.
  float v = (w.y - 3.02) / 2.0;
  float field = step(0.0, v) * step(v, 1.0) * (1.0 - flat_);
  vec4 tree = texture2D(uPaint, vec2(fract(w.x / 0.6283) * 0.25, clamp(v, 0.004, 0.996) * 0.5));
  float bands = (1.0 - flat_) * (step(0.02, abs(v + 0.055)) * step(abs(v + 0.055), 0.045) + step(abs(v - 1.05), 0.045));
  float kept = smoothstep(0.16, 0.5, texture2D(uNoiseTex, w * 0.63 + 0.2).g * 0.7 + broad * 0.4);
  vec3 ground_ = vec3(0.53, 0.455, 0.335) * (0.76 + fibre * 0.3) * (0.86 + broad * 0.28);
  vec3 pillar = mix(wood, mix(ground_, tree.rgb / max(tree.a, 0.01), tree.a * 0.92), field * (0.35 + 0.65 * kept));
  pillar = mix(pillar, vec3(0.3, 0.085, 0.04), bands * kept * 0.9);
  // Ceiling: one star to each board's breadth.
  vec4 star = texture2D(uPaint, vec2(0.5 + fract(w.x / 0.9) * 0.25, fract(w.y / 0.9) * 0.5)) * flat_;
  diffuseColor.rgb = mix(pillar, star.rgb / max(star.a, 0.01), star.a * 0.74 * kept);
  gHeight = fibre * 0.003;
  gRough = 0.84;
}
`;

const METAL = /* glsl */ `
#include <color_fragment>
{
  float worn = texture2D(uNoiseTex, vSetPos.xy * 0.9 + vSetPos.z).r;
  float fine = texture2D(uNoiseTex, vSetPos.xy * 3.7 + vSetPos.z * 2.0).a;
  diffuseColor.rgb *= (0.6 + worn * 0.62) * (0.86 + fine * 0.28);
  gHeight = fine * 0.0012;
  gRough = 0.6;
}
`;

const COLOR: Record<SurfaceKind, string> = { adobe: ADOBE, masonry: MASONRY, wood: WOOD, cloth: CLOTH, stone: STONE, clay: CLAY, tile: TILE, dark: DARK_ROOM, courses: COURSES, painted: PAINTED, metal: METAL };
const TWO_SIDED: ReadonlySet<SurfaceKind> = new Set<SurfaceKind>(['cloth', 'clay']);

export interface SurfaceOptions {
  /** Vertex code: declarations, how normal and position move, and `vAbove` (metres above the ground). */
  vertexPars?: string;
  vertexNormal?: string;
  vertexPosition?: string;
  above: string;
  fragmentPars?: string;
  /** Changes the light that has reached the surface (`reflectedLight`). */
  light?: string;
  /** Added after the emissive colour. */
  emissive?: string;
  uniforms?: Record<string, IUniform>;
}

export function createSurface(u: SurfaceUniforms, kind: SurfaceKind, o: SurfaceOptions): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: TWO_SIDED.has(kind) ? DoubleSide : FrontSide });
  mat.name = `surface-${kind}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uRockTex: u.uRockTex, ...o.uniforms });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSetPos;\nvarying vec3 vSetNor;\nvarying vec2 vSetUv;\nvarying float vAbove;\n${o.vertexPars ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vertexNormal ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSetPos = position;\nvSetNor = normal;\nvSetUv = uv;\nvAbove = ${o.above};\n${o.vertexPosition ?? ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_PARS}\n${o.fragmentPars ?? ''}`)
      .replace('#include <color_fragment>', COLOR[kind])
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, gHeight);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directSpecular *= clamp((1.0 - gRough) * 5.0, 0.0, 1.0);\n${o.light ?? ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emissive ?? ''}`);
  };
  return mat;
}
