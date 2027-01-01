/**
 * Grass, wild flowers and standing crops around the viewer. Tufts sit on a
 * wrapping lattice that travels with the camera; each reads the terrain map
 * (height, growth, dryness) in the vertex shader, so it grows exactly where the
 * ground is green. Three layers: a dense one near the feet and two wider ones.
 */
import { BufferAttribute, DoubleSide, type IUniform, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshLambertMaterial, type Texture, type Vector3, type WebGLProgramParametersWithUniforms } from 'three';
import type { SurfaceUniforms } from '../gfx/uniforms';

/** Side of the square each layer covers, in metres. */
const SPAN = [34, 110, 300] as const;
/** Above this height over the ground single tufts are no longer visible. */
const MAX_ALTITUDE = 75;

export interface GrassOptions {
  uniforms: SurfaceUniforms;
  count: number;
  /** R height (metres), G growth 0..1, B dryness 0..1. */
  map: Texture;
  /** Corner and side of the square that the map covers. */
  bounds: { minX: number; minZ: number; size: number };
  /** Spring flowers among the grass. */
  flowers: boolean;
  ground: (x: number, z: number) => number;
  /**
   * GLSL run once per tuft, where `xz` (the place), `grassGround` (the map there),
   * `grassSize` and `vGrass` (its colour) may be changed and `grassCrop` set to 1
   * for corn that stands in the ear.
   */
  hook?: { pars: string; place: string; ground: string; uniforms: Record<string, IUniform> };
}

/** Where the flower sits on a tuft (metres). */
const FLOWER = [0.05, 0.4, 0.03] as const;

export class Grass {
  readonly mesh: Mesh;
  private readonly geometry: InstancedBufferGeometry;
  private readonly material: MeshLambertMaterial;

  constructor(private readonly o: GrassOptions) {
    let seed = 2718;
    const rand = (): number => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    const pos: number[] = [];
    const nrm: number[] = [];
    const tip: number[] = [];
    const idx: number[] = [];
    for (let b = 0; b < 6; b++) {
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
    if (o.flowers) {
      // A stem and a shallow cup of petals.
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
    const seeds = new Float32Array(o.count * 4);
    for (let i = 0; i < o.count; i++) seeds.set([rand(), rand(), 0.7 + rand() * 0.75, i < o.count * 0.4 ? 0 : i < o.count * 0.7 ? 1 : 2], i * 4);
    g.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 4));
    g.instanceCount = o.count;
    this.geometry = g;

    const u = o.uniforms;
    const { minX, minZ, size } = o.bounds;
    const f = (v: number): string => v.toFixed(4);
    this.material = new MeshLambertMaterial({ side: DoubleSide });
    this.material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, { uGrassMap: { value: o.map }, uNoiseTex: u.uNoiseTex, uTime: u.uTime, uWindV: u.uWindV }, o.hook?.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute vec4 aSeed; // x, z offset 0..1 · size · layer
attribute float aTip;
uniform sampler2D uGrassMap;
uniform sampler2D uNoiseTex;
uniform float uTime;
uniform vec2 uWindV;
varying vec3 vGrass;
varying float vTip;
varying vec3 vPetal;
varying float vCrop;
vec3 grassAt;
float grassBloom;
float grassSize;
float grassYaw;
float grassCrop;
vec4 grassGround;
${o.hook?.pars ?? ''}`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `{
  float span = aSeed.w < 0.5 ? ${f(SPAN[0])} : aSeed.w < 1.5 ? ${f(SPAN[1])} : ${f(SPAN[2])};
  vec2 xz = (floor((cameraPosition.xz - aSeed.xy * span) / span + 0.5) + aSeed.xy) * span;
  grassCrop = 0.0;
  ${o.hook?.place ?? ''}
  vec2 mapUv = (xz - vec2(${f(minX)}, ${f(minZ)})) / ${f(size)};
  grassGround = texture2D(uGrassMap, mapUv);
  float inside = step(0.0, min(mapUv.x, mapUv.y)) * step(max(mapUv.x, mapUv.y), 1.0);
  vec4 n = texture2D(uNoiseTex, xz * 0.037);
  float cover = smoothstep(0.34, 0.6, grassGround.g * 0.95 + (n.g - 0.5) * 1.2) * inside;
  float dist = distance(xz, cameraPosition.xz);
  float edge = 1.0 - smoothstep(span * 0.36, span * 0.49, dist);
  // The widest layer stands in only where the finer ones have thinned out.
  if (aSeed.w > 1.5) edge *= smoothstep(${f(SPAN[1] * 0.3)}, ${f(SPAN[1] * 0.45)}, dist);
  grassSize = aSeed.z * cover * edge * (aSeed.w < 0.5 ? 0.75 : aSeed.w < 1.5 ? 1.5 : 2.1);
  grassSize *= step(aSeed.z * 0.7, cover + 0.1);
  grassYaw = aSeed.x * 91.0 + aSeed.y * 57.0;
  vec3 lush = vec3(0.135, 0.165, 0.068);
  vec3 dry = vec3(0.39, 0.335, 0.195);
  vGrass = mix(lush, dry, clamp(grassGround.b + (n.r - 0.5) * 0.7 + (aSeed.z - 1.0) * 0.4, 0.0, 1.0));
  // Flowers in drifts of one colour: poppies, yellow daisies, white camomile.
  float drift = texture2D(uNoiseTex, xz * 0.019 + 0.6).r;
  float pick = fract(aSeed.x * 53.7 + aSeed.y * 19.3);
  grassBloom = step(0.8, pick) * smoothstep(0.5, 0.62, texture2D(uNoiseTex, xz * 0.028 + 0.17).g) * step(0.4, cover);
  vPetal = drift < 0.44 ? vec3(0.62, 0.045, 0.018) : drift < 0.55 ? vec3(0.78, 0.5, 0.03) : vec3(0.72, 0.71, 0.62);
  ${o.hook?.ground ?? ''}
  grassBloom *= 1.0 - step(0.5, grassCrop);
  grassAt = vec3(xz.x, grassGround.r - 0.03, xz.y);
}
#include <beginnormal_vertex>
objectNormal = normalize(vec3(objectNormal.x, 1.6, objectNormal.z));`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
{
  float c = cos(grassYaw);
  float s = sin(grassYaw);
  bool petal = aTip > 1.5;
  vec3 p = position;
  // Tufts without a flower fold its petals into the tip of their first blade.
  if (petal) p = mix(vec3(${FLOWER.map((v) => v.toFixed(3)).join(', ')}), p, grassBloom);
  // Corn stands taller and straighter than grass.
  p *= mix(vec3(1.0), vec3(0.8, 1.75, 0.8), grassCrop);
  p *= grassSize;
  p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
  float w = length(uWindV);
  float gust = texture2D(uNoiseTex, grassAt.xz * 0.012 - uWindV * uTime * 0.035).r;
  float along = min(aTip, 1.0);
  float bend = along * along * grassSize * (0.05 + w * 0.42 * gust + sin(uTime * 2.6 + grassAt.x * 0.8 + grassAt.z * 0.6) * 0.045 * (0.4 + w));
  p.xz += (w > 0.001 ? uWindV / w : vec2(1.0, 0.0)) * bend;
  p.y -= bend * 0.35;
  transformed = grassAt + p;
  vTip = aTip;
  vCrop = grassCrop;
}`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGrass;\nvarying float vTip;\nvarying vec3 vPetal;\nvarying float vCrop;')
        .replace(
          '#include <color_fragment>',
          'diffuseColor.rgb = vTip > 1.5 ? mix(vPetal, vec3(0.3, 0.2, 0.02), smoothstep(2.55, 2.75, vTip)) : vGrass * (0.42 + vTip * 0.95) * (1.0 + vCrop * 0.3 * smoothstep(0.7, 0.9, vTip));',
        )
        // Both sides of a blade are lit like the ground it stands on.
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
    };
    this.mesh = new Mesh(g, this.material);
    this.mesh.name = 'Grass';
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
  }

  update(eye: Vector3): void {
    this.mesh.visible = eye.y - this.o.ground(eye.x, eye.z) < MAX_ALTITUDE;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}
