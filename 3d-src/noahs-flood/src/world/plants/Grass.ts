/**
 * Grass around the viewer. Tufts sit on a wrapping lattice that travels with the
 * camera; each reads the terrain map (height, how grassy, how dry) in the vertex
 * shader, so it grows exactly where the ground is green, never on lanes, rock or
 * under water. Two layers: a dense one near the feet and a wider, taller one.
 */
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshLambertMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import type { FrameContext } from '../../core/types';
import type { SharedUniforms } from '../../core/uniforms';
import { mulberry32 } from '../../core/math';
import { LAND_SINK_GLSL, terrainHeight } from '../terrainHeight';

/** Side of the square each layer covers, in metres. */
const NEAR = 34;
const FAR = 110;
/** Above this height over the ground single tufts are no longer visible. */
const MAX_ALTITUDE = 45;

const VERT_PARS = /* glsl */ `
#include <common>
attribute vec4 aSeed; // x, z offset 0..1 · size · layer
attribute float aTip;
uniform sampler2D uTerrainTex;
uniform vec2 uTerrainUv;
uniform sampler2D uNoiseTex;
uniform float uTime;
uniform vec2 uWind;
uniform float uWaterLevel;
${LAND_SINK_GLSL}
uniform float uMudLine;
varying vec3 vGrass;
varying float vTip;
varying vec3 vPetal;
vec3 grassAt;
float grassBloom;
float grassSize;
float grassYaw;
vec4 grassGround;
`;

const PLACE = /* glsl */ `
{
  float span = mix(${NEAR.toFixed(1)}, ${FAR.toFixed(1)}, aSeed.w);
  vec2 xz = (floor((cameraPosition.xz - aSeed.xy * span) / span + 0.5) + aSeed.xy) * span;
  grassGround = texture2D(uTerrainTex, xz * uTerrainUv.x + uTerrainUv.y);
  grassGround.r -= landSunk(xz);
  vec4 n = texture2D(uNoiseTex, xz * 0.037);
  float cover = smoothstep(0.34, 0.6, grassGround.g * 0.95 + (n.g - 0.5) * 1.2);
  float dist = distance(xz, cameraPosition.xz);
  float edge = 1.0 - smoothstep(span * 0.36, span * 0.49, dist);
  // Lies flat and thin after the flood has been over it.
  float drowned = step(0.5, uMudLine) * step(grassGround.r, uMudLine);
  grassSize = aSeed.z * cover * edge * mix(1.0, 0.5, drowned) * mix(0.75, 1.5, aSeed.w) * step(uWaterLevel - 0.2, grassGround.r);
  grassSize *= step(aSeed.z * 0.7, cover + 0.1);
  grassYaw = aSeed.x * 91.0 + aSeed.y * 57.0;
  grassAt = vec3(xz.x, grassGround.r - 0.03, xz.y);
  vec3 lush = vec3(0.115, 0.175, 0.045);
  vec3 dry = vec3(0.36, 0.3, 0.125);
  vGrass = mix(lush, dry, clamp(grassGround.b + (n.r - 0.5) * 0.7 + (aSeed.z - 1.0) * 0.4, 0.0, 1.0));
  vGrass = mix(vGrass, vec3(0.2, 0.155, 0.09), drowned * 0.6 * n.a * 1.6);
  // Spring flowers, in drifts of one colour: poppies, yellow daisies, white camomile.
  float drift = texture2D(uNoiseTex, xz * 0.019 + 0.6).r;
  float pick = fract(aSeed.x * 53.7 + aSeed.y * 19.3);
  grassBloom = step(0.8, pick) * smoothstep(0.5, 0.62, texture2D(uNoiseTex, xz * 0.028 + 0.17).g) * (1.0 - drowned) * step(0.4, cover);
  vPetal = drift < 0.44 ? vec3(0.62, 0.045, 0.018) : drift < 0.55 ? vec3(0.78, 0.5, 0.03) : vec3(0.72, 0.71, 0.62);
}
`;

/** Where the flower sits on a tuft (metres). */
const FLOWER = [0.05, 0.4, 0.03] as const;

const SHAPE = /* glsl */ `
#include <begin_vertex>
{
  float c = cos(grassYaw);
  float s = sin(grassYaw);
  bool petal = aTip > 1.5;
  vec3 p = position;
  // Tufts without a flower fold its petals into the tip of their first blade.
  if (petal) p = mix(vec3(${FLOWER.map((v) => v.toFixed(3)).join(', ')}), p, grassBloom);
  p *= grassSize;
  p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
  float w = length(uWind);
  float gust = texture2D(uNoiseTex, grassAt.xz * 0.012 - uWind * uTime * 0.035).r;
  float along = min(aTip, 1.0);
  float bend = along * along * grassSize * (0.05 + w * 0.42 * gust + sin(uTime * 2.6 + grassAt.x * 0.8 + grassAt.z * 0.6) * 0.045 * (0.4 + w));
  p.xz += (w > 0.001 ? uWind / w : vec2(1.0, 0.0)) * bend;
  p.y -= bend * 0.35;
  transformed = grassAt + p;
  vTip = aTip;
}
`;

export class Grass {
  readonly mesh: Mesh;
  private readonly geometry: InstancedBufferGeometry;
  private readonly material: MeshLambertMaterial;

  constructor(count: number, u: SharedUniforms) {
    const rand = mulberry32(2718);
    const pos: number[] = [];
    const nrm: number[] = [];
    const tip: number[] = [];
    const idx: number[] = [];
    const blades = 6;
    for (let b = 0; b < blades; b++) {
      const a = b * 2.4 + rand() * 0.6;
      const h = 0.24 + rand() * 0.2;
      const lean = 0.05 + rand() * 0.17;
      const ox = Math.cos(a * 1.9) * (0.04 + rand() * 0.13);
      const oz = Math.sin(a * 1.9) * (0.04 + rand() * 0.13);
      const w = 0.011 + rand() * 0.006;
      const start = tip.length;
      for (let k = 0; k <= 2; k++) {
        const t = k / 2;
        for (const s of k === 2 ? [0] : [-1, 1]) {
          pos.push(ox + Math.cos(a) * lean * t * t - Math.sin(a) * s * w * (1 - t * 0.55), h * t, oz + Math.sin(a) * lean * t * t + Math.cos(a) * s * w * (1 - t * 0.55));
          nrm.push(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3);
          tip.push(t);
        }
      }
      idx.push(start, start + 1, start + 2, start + 1, start + 3, start + 2, start + 2, start + 3, start + 4);
    }
    // The flower: a stem and a shallow cup of petals.
    {
      const [fx, fy, fz] = FLOWER;
      const start = tip.length;
      const put = (x: number, y: number, z: number, t: number): void => {
        pos.push(x, y, z);
        nrm.push(0, 1, 0);
        tip.push(t);
      };
      put(fx, fy - 0.012, fz, 3);
      for (let k = 0; k < 6; k++) put(fx + Math.cos((k / 6) * 6.2832) * 0.042, fy + 0.012, fz + Math.sin((k / 6) * 6.2832) * 0.042, 2);
      for (let k = 0; k < 6; k++) idx.push(start, start + 1 + ((k + 1) % 6), start + 1 + k);
      const stem = tip.length;
      put(fx - 0.004, 0, fz, 0);
      put(fx + 0.004, 0, fz, 0);
      put(fx, fy, fz, 1);
      idx.push(stem, stem + 1, stem + 2);
    }
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nrm), 3));
    g.setAttribute('aTip', new BufferAttribute(new Float32Array(tip), 1));
    g.setIndex(idx);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      seeds.set([rand(), rand(), 0.7 + rand() * 0.75, i < count * 0.55 ? 0 : 1], i * 4);
    }
    g.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 4));
    g.instanceCount = count;
    this.geometry = g;

    this.material = new MeshLambertMaterial({ side: DoubleSide });
    this.material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, {
        uTerrainTex: u.uTerrainTex,
        uTerrainUv: u.uTerrainUv,
        uNoiseTex: u.uNoiseTex,
        uTime: u.uTime,
        uWind: u.uWind,
        uWaterLevel: u.uWaterLevel,
        uLandSink: u.uLandSink,
        uMudLine: u.uMudLine,
        uWetness: u.uWetness,
      });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', VERT_PARS)
        .replace('#include <beginnormal_vertex>', `${PLACE}\n#include <beginnormal_vertex>\nobjectNormal = normalize(vec3(objectNormal.x, 1.6, objectNormal.z));`)
        .replace('#include <begin_vertex>', SHAPE);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGrass;\nvarying float vTip;\nvarying vec3 vPetal;\nuniform float uWetness;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = (vTip > 1.5 ? mix(vPetal, vec3(0.3, 0.2, 0.02), smoothstep(2.55, 2.75, vTip)) : vGrass * (0.42 + vTip * 0.95)) * mix(1.0, 0.72, uWetness);')
        // Both sides of a blade are lit like the ground it stands on.
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
    };
    this.mesh = new Mesh(g, this.material);
    this.mesh.name = 'grass';
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
  }

  update(ctx: FrameContext): void {
    const c = ctx.camera.position;
    const ground = Math.max(terrainHeight(c.x, c.z), ctx.env.waterLevel);
    this.mesh.visible = c.y - ground < MAX_ALTITUDE && ctx.env.waterLevel < 90 && !ctx.viewer.inHold;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
