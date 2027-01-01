/**
 * Surfaces of buildings and everyday things, all drawn from the shared noise:
 * mud plaster fallen away from its bricks and stained by the ground, dressed
 * stone, weathered wood, coarse undyed cloth and fired clay; and what the Prophet's Mosque
 * was built of: laid brick, trunks of palms, their fronds, and walls of ribs under mud.
 * `uv` holds metres along the wall and up it (see kit.ts).
 */
import { DoubleSide, FrontSide, MeshDepthMaterial, MeshStandardMaterial, type IUniform, type WebGLProgramParametersWithUniforms } from 'three';
import { BUMP_GLSL } from '../gfx/glsl';
import type { SurfaceUniforms } from '../gfx/uniforms';

export type SurfaceKind = 'adobe' | 'masonry' | 'wood' | 'cloth' | 'stone' | 'clay' | 'tile' | 'dark' | 'brick' | 'trunk' | 'frond' | 'wattle';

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

/** Rough lava stones of every size, fitted together with mud between them. */
const MASONRY = /* glsl */ `
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.041 + 0.17).r;
  float mid = texture2D(uNoiseTex, w * 0.23).g;
  float fine = texture2D(uNoiseTex, w * 0.9).r;
  float grain = texture2D(uNoiseTex, w * 1.9).a;
  vec2 size = vec2(0.5, 0.33);
  vec2 g = w / size + (vec2(fine, mid) - 0.5) * 0.22;
  vec2 ip = floor(g), fp = g - ip;
  float d1 = 9.0, d2 = 9.0;
  vec2 which = ip;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = vec2(float(i), float(j));
    vec2 o = c + 0.14 + 0.72 * vec2(setHash(ip + c), setHash(ip + c + 43.7)) - fp;
    // Broad stones lie flat: nearer up and down than along.
    float d = length(o * size * vec2(0.86, 1.25));
    if (d < d1) { d2 = d1; d1 = d; which = ip + c; } else if (d < d2) d2 = d;
  }
  float near = 1.0 - smoothstep(0.1, 0.55, fwidth(g.y));
  float hewn = texture2D(uRockTex, w * 0.41 + 0.2).b;
  float edge = d2 - d1 + (fine - 0.5) * 0.02 + (hewn - 0.5) * 0.04;
  float stone = mix(0.86, smoothstep(0.012, 0.075, edge), near);
  float each = setHash(which + 9.3);
  vec3 face = diffuseColor.rgb * mix(1.0, 0.62 + each * 0.78, near) * mix(vec3(1.0), vec3(1.14, 0.98, 0.86), step(0.72, each) * near);
  face *= (0.8 + broad * 0.36) * (0.84 + fine * 0.3) * (0.82 + grain * 0.34) * (0.72 + hewn * 0.56);
  vec3 mud = vec3(0.2, 0.145, 0.095) * (0.75 + mid * 0.5);
  diffuseColor.rgb = mix(mud * mix(0.62, 1.0, broad), face, stone);
  float run = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 0.021), 3.5).r * 0.72 + mid * 0.28;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.55, 0.78, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.19, 0.125), 0.4 * wall * (1.0 - smoothstep(0.0, 0.8, vAbove + mid * 0.5 - 0.2)));
  gHeight = (smoothstep(0.0, 0.13, edge) * 0.042 + each * 0.014) * near + hewn * 0.02 * stone + fine * 0.005 + grain * 0.004;
  gRough = 0.94;
}
`;

/**
 * Unbaked brick, a cubit long, half as wide and a quarter thick: one course lies along the
 * wall and the next across it. Mud holds them and is smeared over them in places.
 */
const BRICK = /* glsl */ `
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.047 + 0.3).r;
  float mid = texture2D(uNoiseTex, w * 0.21).g;
  float fine = texture2D(uNoiseTex, w * 0.9).r;
  float grain = texture2D(uNoiseTex, w * 1.9).a;
  float straw = smoothstep(0.68, 0.84, texture2D(uNoiseTex, w * vec2(0.6, 2.4) + broad).a);
  vec2 q = w + (vec2(fine, mid) - 0.5) * vec2(0.03, 0.02);
  float row = q.y / 0.14;
  float i = floor(row);
  float across = mod(i, 2.0);
  float len = mix(0.52, 0.26, across);
  float c = q.x / len + mix(0.25, 0.0, across) + setHash(vec2(i, 3.1)) * 0.12;
  vec2 f = vec2(fract(c), fract(row));
  vec2 cell = vec2(floor(c), i);
  float each = setHash(cell), other = setHash(cell + 17.3);
  float near = 1.0 - smoothstep(0.22, 0.75, fwidth(row));
  vec2 d = min(f, 1.0 - f) * vec2(len, 0.14);
  // Corners have worn round, and some are knocked off.
  float edge = min(d.x, d.y) - 0.012 * smoothstep(0.03, 0.0, max(d.x, d.y)) + (fine - 0.5) * 0.012 * (0.5 + other);
  float brick = smoothstep(0.002, 0.015, edge);
  float smear = smoothstep(0.47, 0.6, texture2D(uNoiseTex, w * 0.11 + 0.57).r + (mid - 0.5) * 0.34);
  float relief = near * (1.0 - 0.72 * smear);
  vec3 face = diffuseColor.rgb * mix(1.0, 0.84 + each * 0.27, near * (1.0 - 0.5 * smear)) * mix(vec3(1.0), vec3(1.03, 0.98, 0.93), step(0.6, other) * near);
  face *= (0.8 + broad * 0.36) * (0.84 + fine * 0.3) * (0.88 + grain * 0.24) * (1.0 + straw * 0.13);
  vec3 joint = diffuseColor.rgb * vec3(0.76, 0.72, 0.67) * (0.75 + mid * 0.4);
  diffuseColor.rgb = mix(joint, face, mix(1.0, mix(0.9, brick, near), 1.0 - 0.7 * smear));
  float run = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 0.021), 3.5).r * 0.72 + mid * 0.28;
  diffuseColor.rgb *= 1.0 - wall * 0.18 * smoothstep(0.55, 0.78, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.45 * wall * (1.0 - smoothstep(0.1, 1.1, vAbove + mid * 0.6 - 0.2)));
  gHeight = (brick * 0.016 + each * 0.007) * relief + smear * 0.006 + fine * 0.007 + grain * 0.0025;
  gRough = 0.96;
}
`;

/** The trunk of a date palm: rows of what is left of its leaves wind up it. `uv.x`: 0.115 m from scale to scale. */
const PALM_TRUNK = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vSetUv;
  float broad = texture2D(uNoiseTex, w * vec2(0.4, 0.17)).r;
  float fibre = texture2D(uNoiseTex, vec2(w.x * 3.1, w.y * 0.34)).a;
  float fine = texture2D(uNoiseTex, w * 1.3).r;
  // Where leaves were cut away: flat scars like lozenges, half of them worn smooth.
  vec2 b = vec2(w.x / 0.115, w.y / 0.066 + (fine - 0.5) * 0.5);
  b.x += mod(floor(b.y), 2.0) * 0.5 + (fibre - 0.5) * 0.12;
  vec2 f = fract(b);
  float each = setHash(floor(b) + 5.7);
  float near = 1.0 - smoothstep(0.25, 0.8, max(fwidth(b.x), fwidth(w.y / 0.066)));
  float side = abs(f.x * 2.0 - 1.0);
  // The upper lip of each stands out a little, and shades the next.
  float lip = 0.94 - 0.34 * side - 0.16 * each;
  float scar = smoothstep(0.0, lip, f.y) * (1.0 - smoothstep(lip, lip + 0.22, f.y));
  float worn = smoothstep(0.36, 0.62, broad + (each - 0.5) * 0.42);
  float s = mix(0.62, scar, near * (1.0 - 0.72 * worn));
  vec3 bark = diffuseColor.rgb * mix(vec3(0.6, 0.56, 0.51), vec3(1.1, 1.08, 1.05), s) * (0.86 + each * 0.24 * near) * (0.7 + fibre * 0.56) * (0.84 + broad * 0.32);
  diffuseColor.rgb = mix(bark, bark * vec3(0.99, 1.0, 1.03) + 0.015, worn);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.15, 0.1), 0.4 * (1.0 - smoothstep(0.0, 0.5, vAbove + fine * 0.3 - 0.1)));
  gHeight = s * 0.012 * near + fibre * 0.006;
  gRough = 0.93;
}
`;

/** What is left of a frond: `uv.x` runs from -1 at the tips on one side over the rib to 1, `uv.y` along it in metres. */
const FROND_CUT = /* glsl */ `
float frondAt(vec2 uv, float wide, out float leaf, out float each) {
  float a = abs(uv.x);
  float s = (uv.y - a * 0.17) / 0.034;
  each = setHash(vec2(floor(s) + 0.5, sign(uv.x) * 3.0));
  leaf = abs(fract(s) - 0.5) * 2.0;
  float end = 0.7 + 0.3 * each;
  float body = 0.93 * (1.0 - smoothstep(0.35, 1.0, a / end) * 0.6);
  // Far away the leaflets run into one another.
  if (a < 0.07 || wide > 0.75) return 1.0;
  return step(a, end) * step(leaf, body);
}
`;
const FROND = /* glsl */ `
#include <color_fragment>
{
  float leaf, each;
  float wide = fwidth((vSetUv.y - abs(vSetUv.x) * 0.17) / 0.034);
  if (frondAt(vSetUv, wide, leaf, each) < 0.5) discard;
  float a = abs(vSetUv.x);
  float near = 1.0 - smoothstep(0.3, 0.75, wide);
  float broad = texture2D(uNoiseTex, vSetPos.xz * 0.13).r;
  float grain = texture2D(uNoiseTex, vSetUv * vec2(0.5, 2.1)).a;
  float rib = 1.0 - smoothstep(0.05, 0.09, a);
  vec3 dry = diffuseColor.rgb * mix(1.0, 0.66 + each * 0.62, near) * (1.0 - 0.5 * leaf * leaf * near) * (0.8 + grain * 0.34) * (0.72 + broad * 0.56);
  diffuseColor.rgb = mix(dry, diffuseColor.rgb * vec3(1.16, 1.06, 0.9) * (0.8 + grain * 0.3), rib * near);
  // From above they are grey with dust, and mud has run between them.
  if (gl_FrontFacing) {
    float dust = texture2D(uNoiseTex, vSetPos.xz * 0.31 + 0.2).r * 0.6 + texture2D(uNoiseTex, vSetPos.xz * 1.3).g * 0.4;
    diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.97, 0.95, 0.95), vec3(0.3, 0.235, 0.16) * (0.7 + dust * 0.7), 0.35 + 0.5 * smoothstep(0.38, 0.62, dust));
  }
  gHeight = ((1.0 - leaf) * 0.006 + rib * 0.012) * near;
  gRough = 0.9;
}
`;

/** A wall of palm ribs set side by side and tied, under a coat of mud that has fallen here and there. */
const WATTLE = /* glsl */ `
#include <color_fragment>
{
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.061 + 0.13).r;
  float mid = texture2D(uNoiseTex, w * 0.27).g;
  float fine = texture2D(uNoiseTex, w * 1.1).r;
  float grain = texture2D(uNoiseTex, w * vec2(2.4, 0.5)).a;
  float at = (w.x + (mid - 0.5) * 0.03) / 0.047;
  float near = 1.0 - smoothstep(0.25, 0.8, fwidth(at));
  float round = sqrt(max(0.0, 1.0 - pow(fract(at) * 2.0 - 1.0, 2.0)));
  float each = setHash(vec2(floor(at), 2.0));
  float tie = 1.0 - smoothstep(0.018, 0.03, abs(fract(w.y / 0.62 + 0.3) - 0.5) * 0.62);
  float coat = smoothstep(0.4, 0.46, texture2D(uNoiseTex, w * 0.09 + 0.37).r + (mid - 0.5) * 0.42 + (fine - 0.5) * 0.14);
  vec3 ribs = vec3(0.4, 0.31, 0.19) * (0.6 + each * 0.7) * (0.35 + 0.65 * mix(0.7, round, near)) * (0.75 + grain * 0.5);
  ribs = mix(ribs, vec3(0.3, 0.22, 0.13) * (0.7 + grain * 0.6), tie * near);
  vec3 mudCoat = diffuseColor.rgb * (0.78 + broad * 0.4) * (0.86 + mid * 0.24) * (0.88 + fine * 0.24) * (0.94 + 0.08 * round * near);
  diffuseColor.rgb = mix(ribs, mudCoat, max(coat, 1.0 - wall));
  float run = texture2D(uNoiseTex, vec2(w.x * 0.19, w.y * 0.021), 3.5).r * 0.72 + mid * 0.28;
  diffuseColor.rgb *= 1.0 - wall * 0.18 * smoothstep(0.55, 0.78, run);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.45 * wall * (1.0 - smoothstep(0.0, 0.8, vAbove + mid * 0.5 - 0.2)));
  gHeight = mix((round * 0.014 + tie * 0.012) * near, 0.02 + fine * 0.006 + round * 0.002 * near, coat);
  gRough = 0.95;
}
`;

const DARK_ROOM = /* glsl */ `
#include <color_fragment>
gHeight = 0.0;
gRough = 1.0;
`;

const COLOR: Record<SurfaceKind, string> = { adobe: ADOBE, masonry: MASONRY, wood: WOOD, cloth: CLOTH, stone: STONE, clay: CLAY, tile: TILE, dark: DARK_ROOM, brick: BRICK, trunk: PALM_TRUNK, frond: FROND, wattle: WATTLE };
const TWO_SIDED: ReadonlySet<SurfaceKind> = new Set<SurfaceKind>(['cloth', 'clay', 'frond']);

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
      .replace('#include <common>', `#include <common>\n${FRAGMENT_PARS}\n${kind === 'frond' ? FROND_CUT : ''}\n${o.fragmentPars ?? ''}`)
      .replace('#include <color_fragment>', COLOR[kind])
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, gHeight);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directSpecular *= clamp((1.0 - gRough) * 5.0, 0.0, 1.0);\n${o.light ?? ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emissive ?? ''}`);
  };
  return mat;
}

/** Lets the light fall between the leaflets of fronds, and through the gaps they leave. */
export function frondShadow(): MeshDepthMaterial {
  const m = new MeshDepthMaterial({ side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 4 });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSetUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSetUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vSetUv;\nfloat setHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (abs(vSetUv.x) > 0.7 + 0.3 * setHash(vec2(floor(vSetUv.y / 0.11), sign(vSetUv.x))) || (abs(vSetUv.x) > 0.08 && setHash(vec2(floor(vSetUv.y / 0.17), floor(vSetUv.x * 2.0))) < 0.52)) discard;');
  };
  m.customProgramCacheKey = () => 'frond-shadow';
  return m;
}
