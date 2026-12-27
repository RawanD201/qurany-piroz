/**
 * Surfaces of buildings and everyday things, all drawn from the shared noise:
 * mud plaster fallen away from its bricks and stained by the ground, dressed
 * stone, weathered wood, coarse undyed cloth and fired clay. `uv` holds metres
 * along the wall and up it (see kit.ts).
 */
import { DoubleSide, FrontSide, MeshStandardMaterial, type IUniform, type WebGLProgramParametersWithUniforms } from 'three';
import { BUMP_GLSL } from '../gfx/glsl';
import type { SurfaceUniforms } from '../gfx/uniforms';

export type SurfaceKind = 'adobe' | 'masonry' | 'wood' | 'cloth' | 'stone' | 'clay' | 'tile' | 'dark';

const FRAGMENT_PARS = /* glsl */ `
uniform sampler2D uNoiseTex;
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
  float straw = smoothstep(0.7, 0.86, texture2D(uNoiseTex, w * vec2(0.55, 2.3) + broad).a);
  // Courses of brick where the plaster has fallen.
  float gone = smoothstep(0.63, 0.66, texture2D(uNoiseTex, w * 0.083 + 0.71).r + (mid - 0.5) * 0.3) * wall;
  vec2 b = vec2(w.x / 0.38, w.y / 0.135);
  b.x += mod(floor(b.y), 2.0) * 0.5;
  vec2 f = fract(b);
  vec2 edge = smoothstep(vec2(0.0), vec2(0.05, 0.12), f) * smoothstep(vec2(0.0), vec2(0.05, 0.12), 1.0 - f);
  float near = 1.0 - smoothstep(0.25, 0.7, fwidth(b.y));
  float brick = mix(0.85, edge.x * edge.y, near);
  float each = setHash(floor(b));
  vec3 plaster = diffuseColor.rgb * (0.8 + broad * 0.36) * (0.9 + trowel * 0.2) * (0.92 + grain * 0.16) * (1.0 + straw * 0.14);
  vec3 bricks = diffuseColor.rgb * vec3(0.86, 0.8, 0.74) * mix(1.0, 0.8 + each * 0.34, near) * (0.74 + 0.26 * brick) * (0.9 + grain * 0.2);
  diffuseColor.rgb = mix(plaster, bricks, gone);
  // Rain has run down from the roof beams; earth has splashed up from the street.
  float run = texture2D(uNoiseTex, vec2(w.x * 0.72, w.y * 0.045)).a;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.52, 0.8, run);
  float up = vAbove;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.5 * (1.0 - smoothstep(0.0, 0.85, up + mid * 0.6 - 0.2)));
  gHeight = mix(trowel * 0.02 + grain * 0.004 + straw * 0.002, brick * 0.008 * near + grain * 0.004 - 0.008, gone);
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
  vec2 size = mix(vec2(1.15, 1.15), vec2(1.05, 0.52), wall);
  vec2 b = w / size;
  float row = floor(b.y);
  b.x = b.x + setHash(vec2(row, 7.0)) * 3.0;
  float wide = 0.8 + 0.5 * setHash(vec2(row, 21.0));
  b.x /= wide;
  vec2 f = fract(b);
  vec2 e = min(f, 1.0 - f) * size * vec2(wide, 1.0);
  float near = 1.0 - smoothstep(0.12, 0.5, fwidth(b.y));
  float broad = texture2D(uNoiseTex, w * 0.041 + 0.17).r;
  float mid = texture2D(uNoiseTex, w * 0.23).g;
  float grain = texture2D(uNoiseTex, w * 1.3).a;
  float edge = min(e.x, e.y) + (mid - 0.5) * 0.03;
  float block = mix(0.85, smoothstep(0.006, 0.05, edge), near);
  float each = setHash(floor(b));
  diffuseColor.rgb *= (0.8 + broad * 0.36) * (0.86 + mid * 0.28) * (0.9 + grain * 0.2);
  diffuseColor.rgb *= mix(1.0, 0.84 + each * 0.3, near) * (0.6 + 0.4 * block);
  float run = texture2D(uNoiseTex, vec2(w.x * 0.5, w.y * 0.035)).a;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.5, 0.8, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.19, 0.125), 0.4 * wall * (1.0 - smoothstep(0.0, 0.8, vAbove + mid * 0.5 - 0.2)));
  gHeight = block * 0.022 * near + mid * 0.01 + grain * 0.003;
  gRough = 0.92;
}
`;

const DARK_ROOM = /* glsl */ `
#include <color_fragment>
gHeight = 0.0;
gRough = 1.0;
`;

const COLOR: Record<SurfaceKind, string> = { adobe: ADOBE, masonry: MASONRY, wood: WOOD, cloth: CLOTH, stone: STONE, clay: CLAY, tile: TILE, dark: DARK_ROOM };
const TWO_SIDED: ReadonlySet<SurfaceKind> = new Set<SurfaceKind>(['cloth', 'clay']);

export interface SurfaceOptions {
  /** Vertex code: declarations, how normal and position move, and `vAbove` (metres above the ground). */
  vertexPars?: string;
  vertexNormal?: string;
  vertexPosition?: string;
  above: string;
  fragmentPars?: string;
  /** Added after the emissive colour. */
  emissive?: string;
  uniforms?: Record<string, IUniform>;
}

export function createSurface(u: SurfaceUniforms, kind: SurfaceKind, o: SurfaceOptions): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: TWO_SIDED.has(kind) ? DoubleSide : FrontSide });
  mat.name = `surface-${kind}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, ...o.uniforms });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSetPos;\nvarying vec3 vSetNor;\nvarying vec2 vSetUv;\nvarying float vAbove;\n${o.vertexPars ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vertexNormal ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSetPos = position;\nvSetNor = normal;\nvSetUv = uv;\nvAbove = ${o.above};\n${o.vertexPosition ?? ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_PARS}\n${o.fragmentPars ?? ''}`)
      .replace('#include <color_fragment>', COLOR[kind])
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, gHeight);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emissive ?? ''}`);
  };
  return mat;
}
