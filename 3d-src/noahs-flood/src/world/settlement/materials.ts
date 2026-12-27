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
  vec3 n = normalize(vSetNor);
  vec2 w = vSetUv;
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
  float broad = texture2D(uNoiseTex, w * 0.047 + 0.3).r;
  float mid = texture2D(uNoiseTex, w * 0.21).g;
  float trowel = texture2D(uNoiseTex, w * vec2(0.42, 0.85)).r;
  float grain = texture2D(uNoiseTex, w * 1.15).a;
  float straw = smoothstep(0.7, 0.86, texture2D(uNoiseTex, w * vec2(0.55, 2.3) + broad).a);
  // Courses of brick where the plaster has fallen.
  float gone = smoothstep(0.605, 0.63, texture2D(uNoiseTex, w * 0.083 + 0.71).r + (mid - 0.5) * 0.3) * wall;
  vec2 b = vec2(w.x / 0.38, w.y / 0.135);
  b.x += mod(floor(b.y), 2.0) * 0.5;
  vec2 f = fract(b);
  vec2 edge = smoothstep(vec2(0.0), vec2(0.05, 0.12), f) * smoothstep(vec2(0.0), vec2(0.05, 0.12), 1.0 - f);
  float near = 1.0 - smoothstep(0.25, 0.7, fwidth(b.y));
  float brick = mix(0.85, edge.x * edge.y, near);
  float each = setHash(floor(b));
  vec3 plaster = diffuseColor.rgb * (0.8 + broad * 0.36) * (0.9 + trowel * 0.2) * (0.92 + grain * 0.16) * (1.0 + straw * 0.14);
  vec3 bricks = diffuseColor.rgb * vec3(0.86, 0.8, 0.74) * mix(1.0, 0.8 + each * 0.34, near) * (0.62 + 0.38 * brick) * (0.9 + grain * 0.2);
  diffuseColor.rgb = mix(plaster, bricks, gone);
  // Rain has run down from the roof beams; earth has splashed up from the street.
  float run = texture2D(uNoiseTex, vec2(w.x * 0.72, w.y * 0.045)).a;
  diffuseColor.rgb *= 1.0 - wall * 0.2 * smoothstep(0.52, 0.8, run);
  float up = aboveGround();
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.142, 0.086), 0.5 * (1.0 - smoothstep(0.0, 0.85, up + mid * 0.6 - 0.2)));
  diffuseColor.rgb *= mix(1.0, 0.62, uWetness);
  gHeight = mix(trowel * 0.02 + grain * 0.004 + straw * 0.002, brick * 0.012 * near + grain * 0.004 - 0.012, gone);
  gRough = 0.96 - uWetness * 0.28;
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
