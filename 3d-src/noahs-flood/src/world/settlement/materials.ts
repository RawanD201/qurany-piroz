/**
 * Surfaces of the settlement: mud plaster that has fallen away from the bricks
 * in places and is stained by the ground, weathered wood, coarse undyed cloth
 * and fired clay. `uv` holds metres along the wall and up it (see kit.ts).
 */
import { DoubleSide, MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { BUMP_GLSL } from '../../gfx/glsl';

const FRAGMENT_PARS = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform sampler2D uRockTex;
uniform sampler2D uTerrainTex;
uniform vec2 uTerrainUv;
uniform float uWetness;
varying vec3 vSetPos;
varying vec3 vSetNor;
varying vec2 vSetUv;
${BUMP_GLSL}
float gHeight;
float gRough;
float setHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float aboveGround() { return vSetPos.y - texture2D(uTerrainTex, vSetPos.xz * uTerrainUv.x + uTerrainUv.y).r; }
`;

const ADOBE = /* glsl */ `
#include <color_fragment>
{
  // River clay: buff, not orange.
  diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * vec3(1.16, 0.99, 0.76), 0.62);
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
  float up = aboveGround() + (mid - 0.5) * 0.5 + (broad - 0.5) * 0.5;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + vec3(0.105, 0.078, 0.05), wall * 0.72 * (1.0 - smoothstep(0.0, 0.7, up)));
  diffuseColor.rgb *= 1.0 + 0.1 * wall * smoothstep(0.35, 0.65, up) * (1.0 - smoothstep(0.65, 1.1, up));
  // The wall swells and hollows by a finger; a wave, for the texels of the noise would show as ruled lines.
  float swell = sin(w.x * 1.9 + w.y * 0.6 + mid * 1.2) + sin(w.y * 2.3 - w.x * 0.7 + 1.0);
  gHeight = mix(trowel * 0.017 + swell * 0.004 + grain * 0.0026 + straw * 0.0011 - crack * 0.004, brick * 0.012 * near + grain * 0.005 + trowel * 0.006 - 0.02, gone);
  diffuseColor.rgb *= mix(1.0, 0.58, uWetness);
  gRough = 0.96 - uWetness * 0.4;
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
  diffuseColor.rgb *= mix(1.0, 0.62, uWetness);
  gHeight = g * 0.004;
  gRough = 0.86 - uWetness * 0.3;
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
  diffuseColor.rgb *= mix(1.0, 0.6, uWetness);
  gHeight = (a + b) * 0.0025;
  gRough = 0.97 - uWetness * 0.2;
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
  float up = aboveGround();
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.4 * (1.0 - smoothstep(0.0, 0.4, up + mid * 0.3 - 0.1)));
  diffuseColor.rgb *= mix(1.0, 0.62, uWetness);
  gHeight = mid * 0.012 + grain * 0.004;
  gRough = 0.9 - uWetness * 0.4;
}
`;

const CLAY = /* glsl */ `
#include <color_fragment>
{
  float ring = texture2D(uNoiseTex, vec2(vSetPos.x * 0.08, vSetPos.y * 1.7)).a;
  float mottled = texture2D(uNoiseTex, vSetPos.xy * 0.7 + vSetPos.z * 0.6).r;
  diffuseColor.rgb *= (0.88 + ring * 0.2) * (0.72 + mottled * 0.56);
  float up = aboveGround();
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.175, 0.11), 0.5 * (1.0 - smoothstep(0.0, 0.3, up)));
  diffuseColor.rgb *= mix(1.0, 0.66, uWetness);
  gHeight = ring * 0.002;
  gRough = 0.78 - uWetness * 0.35;
}
`;

function surface(u: SharedUniforms, color: string, side?: typeof DoubleSide): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, ...(side === undefined ? {} : { side }) });
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uNoiseTex = u.uNoiseTex;
    shader.uniforms.uRockTex = u.uRockTex;
    shader.uniforms.uTerrainTex = u.uTerrainTex;
    shader.uniforms.uTerrainUv = u.uTerrainUv;
    shader.uniforms.uWetness = u.uWetness;
    // The settlement is built in world coordinates.
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSetPos;\nvarying vec3 vSetNor;\nvarying vec2 vSetUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSetPos = position;\nvSetNor = normal;\nvSetUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_PARS}`)
      .replace('#include <color_fragment>', color)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, gHeight);');
  };
  return mat;
}

export interface SettlementMaterials {
  adobe: MeshStandardMaterial;
  wood: MeshStandardMaterial;
  cloth: MeshStandardMaterial;
  stone: MeshStandardMaterial;
  clay: MeshStandardMaterial;
}

export function createSettlementMaterials(u: SharedUniforms): SettlementMaterials {
  return {
    adobe: surface(u, ADOBE),
    wood: surface(u, WOOD),
    cloth: surface(u, CLOTH, DoubleSide),
    stone: surface(u, STONE),
    clay: surface(u, CLAY, DoubleSide),
  };
}
