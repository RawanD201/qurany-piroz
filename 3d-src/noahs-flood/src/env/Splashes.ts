/**
 * Where the rain lands near the viewer: each drop throws up a small crown, on the ground or
 * on the sea, and is gone in a fifth of a second. Every splash finds its own next place, so
 * nothing is moved by the processor.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial } from 'three';
import { mulberry32 } from '../core/math';
import type { SharedUniforms } from '../core/uniforms';
import { LAND_SINK_GLSL } from '../world/terrainHeight';
import { createWaterUniforms } from './Water';
import { WATER_COMMON } from './water/waterShader';

const VERT = /* glsl */ `
${WATER_COMMON}
${LAND_SINK_GLSL}
uniform sampler2D uTerrainTex;
uniform vec2 uTerrainUv;
uniform float uRain;
attribute vec3 aSeed;
attribute vec2 aCorner;
varying vec2 vAt;
varying float vAge;
varying float vShow;
#include <fog_pars_vertex>
const float BOX = 26.0;
void main() {
  float t = uTime * (3.6 + aSeed.z * 1.6) + aSeed.z * 41.0;
  float turn = floor(t);
  vAge = fract(t);
  vec2 jump = fract(sin(vec2(turn * 12.99 + aSeed.x * 311.7, turn * 78.23 + aSeed.y * 127.1)) * 43758.5);
  vec2 xz = cameraPosition.xz + mod(jump * BOX - cameraPosition.xz, BOX) - BOX * 0.5;
  float y = -1e3;
  vec2 huv = xz * uTerrainUv.x + uTerrainUv.y;
  if (all(greaterThan(huv, vec2(0.0))) && all(lessThan(huv, vec2(1.0)))) y = texture2D(uTerrainTex, huv).r - landSunk(xz);
  float sea = uWaterLevel;
  for (int i = 0; i < WAVE_COUNT; i++) sea += uWaveB[i].x * uWaves * sin(uWaveA[i].z * dot(uWaveA[i].xy, xz) - uWaveA[i].w * uTime + uWaveB[i].z);
  y = max(y, sea);
  vec3 at = vec3(xz.x, y, xz.y);
  float d = distance(at, cameraPosition);
  float size = (0.022 + 0.034 * fract(aSeed.x * 57.3)) * (0.5 + vAge);
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - at + vec3(1e-4)));
  at += side * aCorner.x * size + vec3(0.0, (aCorner.y * 0.5 + 0.5) * size * 1.5 * (0.35 + sin(min(vAge * 1.5, 1.0) * 2.4)), 0.0);
  vAt = vec2(aCorner.x, aCorner.y * 0.5 + 0.5);
  vShow = step(aSeed.z, uRain) * (1.0 - vAge) * (1.0 - vAge) * smoothstep(0.8, 2.2, d) * (1.0 - smoothstep(8.0, 13.0, d));
  vec4 mvPosition = viewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAG = /* glsl */ `
uniform vec3 uSkyHorizon;
uniform float uLightning;
varying vec2 vAt;
varying float vAge;
varying float vShow;
#include <fog_pars_fragment>
void main() {
  // Two leaning walls of water, and the drops that leave them.
  float lean = abs(vAt.x) - (0.16 + vAt.y * 0.5);
  float wall = smoothstep(0.42, 0.0, abs(lean)) * smoothstep(0.95, 0.1, vAt.y + vAge * 0.4);
  float drop = smoothstep(0.13, 0.05, length(vec2(vAt.x * 0.9 + 0.1, vAt.y - 0.5 - vAge * 0.4)));
  float a = max(wall, drop) * vShow;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uSkyHorizon * (1.5 + uLightning * 2.0), a * 0.5);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class Splashes {
  readonly mesh: Mesh;
  private readonly geometry = new BufferGeometry();
  private readonly material: ShaderMaterial;

  constructor(count: number, u: SharedUniforms) {
    const rand = mulberry32(4711);
    const seed = new Float32Array(count * 12);
    const corner = new Float32Array(count * 8);
    const index = new Uint32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const s = [rand(), rand(), rand()];
      for (let c = 0; c < 4; c++) {
        seed.set(s, (i * 4 + c) * 3);
        corner.set([c % 2 ? 1 : -1, c < 2 ? -1 : 1], (i * 4 + c) * 2);
      }
      const b = i * 4;
      index.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], i * 6);
    }
    this.geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 12), 3));
    this.geometry.setAttribute('aSeed', new BufferAttribute(seed, 3));
    this.geometry.setAttribute('aCorner', new BufferAttribute(corner, 2));
    this.geometry.setIndex(new BufferAttribute(index, 1));
    this.material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: createWaterUniforms(u), transparent: true, depthWrite: false, fog: true, side: DoubleSide });
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.name = 'rain-splashes';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
