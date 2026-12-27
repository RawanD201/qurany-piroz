/**
 * Particles (no textures):
 *   - dust motes drifting in the air around the viewer (more with haze/dust),
 *   - soft dust and smoke puffs drawn as camera-facing billboards:
 *       · hearth smoke while the settlement lives (thin, rising),
 *       · small puffs where the she-camel's feet land,
 *       · dust kicked up when she sinks to the ground (restrained),
 *       · dust streaming down the cliffs while the ground trembles,
 *       · the wave of dust that rolls through the valley after the blast and
 *         the clouds that hide the houses as they collapse; they settle with
 *         env.dust.
 * Everything driven by the environment is a pure function of it (plus time);
 * footfall puffs live in a small ring buffer.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  NormalBlending,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from 'three';
import type { EnvState, FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { HOUSES, SQUARE } from './layout';
import { MASSIF_SHAPES, terrainHeight } from './terrainHeight';

export interface EffectsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  hearths: readonly Vector3[];
}

const MOTE_VERT = /* glsl */ `
uniform float uTime;
uniform float uBox;
uniform float uSize;
uniform vec2 uWind;
attribute float aSeed;
varying float vAlpha;
void main() {
  vec3 drift = vec3(uWind.x * 2.0 + 0.15, 0.05 + 0.08 * sin(aSeed * 31.0 + uTime * 0.3), uWind.y * 2.0 + 0.1) * uTime;
  vec3 p = position * uBox + drift;
  vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
  vec3 wp = cameraPosition + rel;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = length(rel);
  vAlpha = smoothstep(uBox * 0.5, uBox * 0.25, d) * smoothstep(0.3, 1.2, d);
  gl_PointSize = uSize * (0.6 + fract(aSeed * 7.13)) / max(0.5, -mv.z) * 60.0;
}
`;

const MOTE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.0, length(c));
  gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
}
`;

const PUFF_VERT = /* glsl */ `
attribute vec2 aPuff; // x: alpha, y: tint (0 dust, 1 smoke)
varying vec2 vUv;
varying float vAlpha;
varying float vTint;
varying float vSeed;
#include <fog_pars_vertex>
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float size = length(instanceMatrix[0].xyz);
  vec4 mvPosition = viewMatrix * vec4(center, 1.0);
  mvPosition.xy += position.xy * size;
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vAlpha = aPuff.x;
  vTint = aPuff.y;
  vSeed = fract(center.x * 0.137 + center.z * 0.071);
  #include <fog_vertex>
}
`;

const PUFF_FRAG = /* glsl */ `
uniform vec3 uSunColor;
uniform float uDaylight;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
varying float vTint;
varying float vSeed;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 p = vUv * 2.0;
  float r = length(p);
  float n = vn(p * 2.2 + vSeed * 17.0 + uTime * 0.05) * 0.6 + vn(p * 5.0 - vSeed * 9.0) * 0.4;
  float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.6) * vAlpha;
  if (a < 0.004) discard;
  vec3 dust = pow(vec3(0.78, 0.66, 0.5), vec3(2.2));
  vec3 smoke = pow(vec3(0.62, 0.6, 0.58), vec3(2.2));
  vec3 base = mix(dust, smoke, vTint);
  vec3 col = base * (0.18 + 0.9 * uDaylight) * mix(vec3(1.0), uSunColor, 0.5) * (0.75 + 0.35 * (1.0 - vUv.y));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

interface Source {
  x: number;
  z: number;
  y: number;
  /** Distance from the valley centre (the blast wave reaches it later). */
  dist: number;
  seed: number;
  kind: 'cliff' | 'house' | 'ground';
}

export class Effects implements SceneModule {
  readonly object = new Group();
  private readonly motes: Points;
  private readonly moteMat: ShaderMaterial;
  private readonly moteGeo: BufferGeometry;
  private readonly puffs: InstancedMesh;
  private readonly puffMat: ShaderMaterial;
  private readonly puffGeo: PlaneGeometry;
  private readonly puffAttr: InstancedBufferAttribute;
  private readonly capacity: number;
  private readonly sources: Source[] = [];
  private readonly hearths: readonly Vector3[];
  private readonly steps: Array<{ x: number; y: number; z: number; t: number }> = [];
  private stepHead = 0;
  private readonly m4 = new Matrix4();
  private n = 0;
  private time = 0;

  constructor(opts: EffectsOptions) {
    this.object.name = 'effects';
    const q = opts.quality;
    const U = opts.uniforms;
    this.hearths = opts.hearths;

    // Dust motes.
    const count = q.dustCount;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const rand = mulberry32(99);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = rand() - 0.5;
      pos[i * 3 + 1] = rand() - 0.5;
      pos[i * 3 + 2] = rand() - 0.5;
      seed[i] = rand();
    }
    this.moteGeo = new BufferGeometry();
    this.moteGeo.setAttribute('position', new BufferAttribute(pos, 3));
    this.moteGeo.setAttribute('aSeed', new BufferAttribute(seed, 1));
    this.moteMat = new ShaderMaterial({
      vertexShader: MOTE_VERT,
      fragmentShader: MOTE_FRAG,
      uniforms: {
        uTime: U.uTime,
        uWind: U.uWind,
        uBox: { value: 28 },
        uSize: { value: 0.05 },
        uColor: { value: new Vector3(1, 0.9, 0.7) },
        uOpacity: { value: 0.3 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.motes = new Points(this.moteGeo, this.moteMat);
    this.motes.frustumCulled = false;
    this.object.add(this.motes);

    // Puffs.
    this.capacity = q.level === 'low' ? 320 : 640;
    this.puffGeo = new PlaneGeometry(1, 1);
    this.puffAttr = new InstancedBufferAttribute(new Float32Array(this.capacity * 2), 2);
    this.puffAttr.setUsage(DynamicDrawUsage);
    this.puffGeo.setAttribute('aPuff', this.puffAttr);
    this.puffMat = new ShaderMaterial({
      vertexShader: PUFF_VERT,
      fragmentShader: PUFF_FRAG,
      uniforms: UniformsUtils.merge([UniformsLib.fog, {}]),
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
      fog: true,
    });
    this.puffMat.uniforms.uSunColor = U.uSunColor;
    this.puffMat.uniforms.uDaylight = U.uDaylight;
    this.puffMat.uniforms.uTime = U.uTime;
    this.puffs = new InstancedMesh(this.puffGeo, this.puffMat, this.capacity);
    this.puffs.instanceMatrix.setUsage(DynamicDrawUsage);
    this.puffs.frustumCulled = false;
    this.puffs.renderOrder = 5;
    this.object.add(this.puffs);

    // Where dust rises during the event: along the carved cliffs, at the houses, on open ground.
    const r2 = mulberry32(4242);
    for (const s of MASSIF_SHAPES) {
      if (s.def.tier !== 'near') continue;
      for (const f of s.facades) {
        for (let k = 0; k < 2; k++) {
          const x = f.footX + f.nx * (2 + r2() * 3) + f.tx * (r2() - 0.5) * f.def.width;
          const z = f.footZ + f.nz * (2 + r2() * 3) + f.tz * (r2() - 0.5) * f.def.width;
          this.sources.push({ x, z, y: f.base + 1 + f.def.height * r2() * 0.6, dist: Math.hypot(x, z), seed: r2(), kind: 'cliff' });
        }
      }
    }
    for (const h of HOUSES) {
      for (let k = 0; k < 3; k++) {
        const x = h.x + (r2() - 0.5) * h.halfX * 2;
        const z = h.z + (r2() - 0.5) * h.halfZ * 2;
        this.sources.push({ x, z, y: terrainHeight(x, z) + 1.5, dist: Math.hypot(x, z), seed: r2(), kind: 'house' });
      }
    }
    for (let k = 0; k < 40; k++) {
      const a = r2() * Math.PI * 2;
      const r = 20 + r2() * 260;
      const x = SQUARE.center[0] + 40 + Math.cos(a) * r;
      const z = SQUARE.center[1] + Math.sin(a) * r * 0.8;
      this.sources.push({ x, z, y: terrainHeight(x, z) + 1, dist: Math.hypot(x, z), seed: r2(), kind: 'ground' });
    }
    for (let i = 0; i < 24; i++) this.steps.push({ x: 0, y: -1000, z: 0, t: -100 });
  }

  /** A small puff where a foot lands. */
  footfall(pos: Vector3): void {
    const s = this.steps[this.stepHead];
    s.x = pos.x;
    s.y = pos.y + 0.12;
    s.z = pos.z;
    s.t = this.time;
    this.stepHead = (this.stepHead + 1) % this.steps.length;
  }

  private emit(x: number, y: number, z: number, size: number, alpha: number, tint: number): void {
    if (this.n >= this.capacity || alpha < 0.004 || size <= 0) return;
    this.m4.makeScale(size, size, size);
    this.m4.setPosition(x, y, z);
    this.puffs.setMatrixAt(this.n, this.m4);
    this.puffAttr.setXY(this.n, Math.min(1, alpha), tint);
    this.n++;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    this.time = t;
    this.n = 0;

    // Motes.
    const day = smoothstep(-6, 8, env.sunElevation);
    this.moteMat.uniforms.uOpacity.value = (0.12 + env.haze * 0.4 + env.dust * 0.9 + env.quake * 0.4) * (0.25 + 0.75 * day);

    this.hearthSmoke(env, t);
    this.footPuffs(t);
    this.fallDust(env, ctx);
    this.eventDust(env, t);

    this.puffs.count = this.n;
    this.puffs.instanceMatrix.needsUpdate = true;
    this.puffAttr.needsUpdate = true;
  }

  private hearthSmoke(env: Readonly<EnvState>, t: number): void {
    const level = env.life * (1 - smoothstep(0.05, 0.2, env.blast));
    if (level < 0.02) return;
    const per = 7;
    this.hearths.forEach((h, k) => {
      for (let i = 0; i < per; i++) {
        const life = 9;
        const age = (t + (i / per) * life + k * 1.7) % life;
        const u = age / life;
        const y = h.y + u * 7.5;
        const drift = u * u * 4;
        const a = (1 - u) * smoothstep(0, 0.08, u) * 0.22 * level;
        this.emit(h.x + drift * 0.8 + Math.sin(t * 0.7 + i) * 0.2, y, h.z + drift * 0.4, 0.5 + u * 2.6, a, 1);
      }
    });
  }

  private footPuffs(t: number): void {
    for (const s of this.steps) {
      const age = t - s.t;
      if (age < 0 || age > 1.6) continue;
      const u = age / 1.6;
      this.emit(s.x, s.y + u * 0.3, s.z, 0.35 + u * 0.7, (1 - u) * 0.28, 0);
    }
  }

  private fallDust(env: Readonly<EnvState>, ctx: FrameContext): void {
    const f = env.camelFall;
    if (f <= 0.02 || env.camel < 0.05) return;
    const k = smoothstep(0.02, 0.4, f) * (1 - smoothstep(0.85, 1, f) * 0.6);
    const p = ctx.camel.position;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 0.9 + (i % 3) * 0.5 + f * 1.2;
      this.emit(p.x + Math.cos(a) * r, p.y + 0.3 + f * 0.6, p.z + Math.sin(a) * r * 1.4, 1.2 + f * 1.6, 0.18 * k * env.camel, 0);
    }
  }

  private eventDust(env: Readonly<EnvState>, t: number): void {
    const quake = env.quake;
    const blast = env.blast;
    const linger = env.dust;
    if (quake < 0.01 && blast < 0.01 && linger < 0.01) return;
    const wave = clamp01((blast - 0.12) / 0.5);
    const radius = wave * 520;
    for (const s of this.sources) {
      // The wave reaches each place in turn; dust rises there and lingers.
      const reached = smoothstep(s.dist - 30, s.dist, radius);
      let a = reached * (0.35 + 0.4 * (1 - wave)) + linger * 0.22;
      let lift = reached * (4 + s.seed * 8) + linger * 2;
      if (s.kind === 'cliff') {
        // Dust pours down the rock while it trembles.
        a += quake * 0.35;
        lift += quake * 2;
      }
      if (s.kind === 'house') {
        // The collapse throws up a dense cloud (and hides the change to ruins).
        const c = smoothstep(0.3, 0.5, env.ruin) * (1 - smoothstep(0.65, 1, env.ruin));
        a += c * 0.85;
        lift += c * 4;
      }
      a = clamp01(a);
      if (a < 0.01) continue;
      const sway = Math.sin(t * 0.2 + s.seed * 9) * 2;
      const size = 6 + s.seed * 6 + lift * 0.8;
      this.emit(s.x + sway, s.y + lift * 0.5, s.z, size, a * 0.55, 0.15);
      this.emit(s.x - sway * 0.6 + 3, s.y + lift * 0.9 + 2, s.z + 2, size * 1.3, a * 0.35, 0.2);
    }
  }

  dispose(): void {
    this.moteGeo.dispose();
    this.moteMat.dispose();
    this.puffGeo.dispose();
    this.puffMat.dispose();
    this.puffs.dispose();
    this.object.clear();
  }
}
