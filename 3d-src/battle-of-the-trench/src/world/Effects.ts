/**
 * Particles (no textures):
 *   - dust motes around the viewer; in the storm they become fast streaks of
 *     blown sand,
 *   - soft puffs drawn as camera-facing billboards:
 *       · hearth smoke over the town while it lives (env.life),
 *       · smoke from the camp fires, bent and torn by the wind,
 *       · embers swept off the confederate fires as they are blown out,
 *       · sheets of dust driven across the plain by the great wind (env.dust),
 *       · dust from the columns on the march,
 *       · dust from the trench where the hard rock breaks up.
 * Everything is a pure function of the environment and the clock.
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
import { GHATAFAN_CAMP, GHATAFAN_ROUTE, QURAYSH_CAMP, QURAYSH_ROUTE, TRENCH_ROCK, WIND_ANGLE } from './layout';
import { groundHeight, terrainHeight } from './terrainHeight';

export interface EffectsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  hearths: readonly Vector3[];
  ownFires: readonly Vector3[];
  enemyFires: readonly Vector3[];
}

const MOTE_VERT = /* glsl */ `
uniform float uTime;
uniform float uBox;
uniform float uSize;
uniform vec2 uWind;
uniform float uStorm;
attribute float aSeed;
varying float vAlpha;
varying float vStreak;
void main() {
  float speed = 2.0 + uStorm * 26.0;
  vec3 drift = vec3(uWind.x * speed + 0.15, 0.05 + 0.08 * sin(aSeed * 31.0 + uTime * 0.3) + uStorm * 0.6 * sin(aSeed * 17.0 + uTime * 2.0), uWind.y * speed + 0.1) * uTime;
  vec3 p = position * uBox + drift;
  vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
  rel.y = rel.y * (1.0 - uStorm * 0.7) - uStorm * uBox * 0.15;
  vec3 wp = cameraPosition + rel;
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = length(rel);
  vAlpha = smoothstep(uBox * 0.5, uBox * 0.25, d) * smoothstep(0.3, 1.2, d);
  vStreak = uStorm;
  gl_PointSize = uSize * (0.6 + fract(aSeed * 7.13)) * (1.0 + uStorm * 1.5) / max(0.5, -mv.z) * 60.0;
}
`;

const MOTE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
varying float vStreak;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  c.y *= 1.0 + vStreak * 3.0;
  float a = smoothstep(0.5, 0.0, length(c));
  gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
}
`;

const PUFF_VERT = /* glsl */ `
attribute vec2 aPuff; // x: alpha, y: tint (0 dust, 1 smoke, 2 ember)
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
  if (vTint > 1.5) {
    // Ember: a small hot spark.
    float a = smoothstep(1.0, 0.0, r) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0, 0.55, 0.18) * 2.0 * a, a);
    return;
  }
  float n = vn(p * 2.2 + vSeed * 17.0 + uTime * 0.05) * 0.6 + vn(p * 5.0 - vSeed * 9.0) * 0.4;
  float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.6) * vAlpha;
  if (a < 0.004) discard;
  vec3 dust = pow(vec3(0.66, 0.57, 0.46), vec3(2.2));
  vec3 smoke = pow(vec3(0.58, 0.57, 0.56), vec3(2.2));
  vec3 base = mix(dust, smoke, clamp(vTint, 0.0, 1.0));
  // Dust stays faintly visible at night (moonlight, scattered firelight).
  vec3 col = base * (mix(0.3, 0.16, vTint) + 0.9 * uDaylight) * mix(vec3(1.0), uSunColor, 0.5) * (0.75 + 0.35 * (1.0 - vUv.y));
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

export class Effects implements SceneModule {
  readonly object = new Group();
  private readonly motes: Points;
  private readonly moteMat: ShaderMaterial;
  private readonly moteGeo: BufferGeometry;
  private readonly puffs: InstancedMesh;
  private readonly embers: InstancedMesh;
  private readonly puffMat: ShaderMaterial;
  private readonly emberMat: ShaderMaterial;
  private readonly puffGeo: PlaneGeometry;
  private readonly emberGeo: PlaneGeometry;
  private readonly puffAttr: InstancedBufferAttribute;
  private readonly emberAttr: InstancedBufferAttribute;
  private readonly capacity: number;
  private readonly emberCap: number;
  private readonly hearths: readonly Vector3[];
  private readonly ownFires: readonly Vector3[];
  private readonly enemyFires: readonly Vector3[];
  /** Fixed seeds for the storm's dust sheets. */
  private readonly sheets: Array<{ x: number; z: number; seed: number }> = [];
  private readonly m4 = new Matrix4();
  private readonly xz: [number, number] = [0, 0];
  private n = 0;
  private ne = 0;

  constructor(opts: EffectsOptions) {
    this.object.name = 'effects';
    const q = opts.quality;
    const U = opts.uniforms;
    this.hearths = opts.hearths;
    this.ownFires = opts.ownFires;
    this.enemyFires = opts.enemyFires;

    // Dust motes / blown sand.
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
        uStorm: U.uStorm,
        uBox: { value: 28 },
        uSize: { value: 0.05 },
        uColor: { value: new Vector3(1, 0.9, 0.72) },
        uOpacity: { value: 0.3 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.motes = new Points(this.moteGeo, this.moteMat);
    this.motes.frustumCulled = false;
    this.object.add(this.motes);

    // Puffs (dust and smoke).
    this.capacity = q.level === 'low' ? 420 : 900;
    this.puffGeo = new PlaneGeometry(1, 1);
    this.puffAttr = new InstancedBufferAttribute(new Float32Array(this.capacity * 2), 2);
    this.puffAttr.setUsage(DynamicDrawUsage);
    this.puffGeo.setAttribute('aPuff', this.puffAttr);
    const makeMat = (additive: boolean) => {
      const m = new ShaderMaterial({
        vertexShader: PUFF_VERT,
        fragmentShader: PUFF_FRAG,
        uniforms: UniformsUtils.merge([UniformsLib.fog, {}]),
        transparent: true,
        depthWrite: false,
        blending: additive ? AdditiveBlending : NormalBlending,
        fog: true,
      });
      m.uniforms.uSunColor = U.uSunColor;
      m.uniforms.uDaylight = U.uDaylight;
      m.uniforms.uTime = U.uTime;
      return m;
    };
    this.puffMat = makeMat(false);
    this.puffs = new InstancedMesh(this.puffGeo, this.puffMat, this.capacity);
    this.puffs.instanceMatrix.setUsage(DynamicDrawUsage);
    this.puffs.frustumCulled = false;
    this.puffs.renderOrder = 6;
    this.object.add(this.puffs);

    this.emberCap = q.level === 'low' ? 120 : 300;
    this.emberGeo = new PlaneGeometry(1, 1);
    this.emberAttr = new InstancedBufferAttribute(new Float32Array(this.emberCap * 2), 2);
    this.emberAttr.setUsage(DynamicDrawUsage);
    this.emberGeo.setAttribute('aPuff', this.emberAttr);
    this.emberMat = makeMat(true);
    this.embers = new InstancedMesh(this.emberGeo, this.emberMat, this.emberCap);
    this.embers.instanceMatrix.setUsage(DynamicDrawUsage);
    this.embers.frustumCulled = false;
    this.embers.renderOrder = 7;
    this.object.add(this.embers);

    // Dust sheets: spread over the plain between the camps and the trench.
    const r2 = mulberry32(4242);
    const nSheets = q.level === 'low' ? 70 : 150;
    for (let i = 0; i < nSheets; i++) this.sheets.push({ x: -900 + r2() * 1800, z: -1000 + r2() * 950, seed: r2() });
  }

  private emit(x: number, y: number, z: number, size: number, alpha: number, tint: number): void {
    if (this.n >= this.capacity || alpha < 0.004 || size <= 0) return;
    this.m4.makeScale(size, size, size);
    this.m4.setPosition(x, y, z);
    this.puffs.setMatrixAt(this.n, this.m4);
    this.puffAttr.setXY(this.n, Math.min(1, alpha), tint);
    this.n++;
  }

  private ember(x: number, y: number, z: number, size: number, alpha: number): void {
    if (this.ne >= this.emberCap || alpha < 0.01) return;
    this.m4.makeScale(size, size, size);
    this.m4.setPosition(x, y, z);
    this.embers.setMatrixAt(this.ne, this.m4);
    this.emberAttr.setXY(this.ne, Math.min(1, alpha), 2);
    this.ne++;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    this.n = 0;
    this.ne = 0;

    const day = smoothstep(-6, 8, env.sunElevation);
    this.moteMat.uniforms.uOpacity.value = (0.1 + env.haze * 0.35 + env.dust * 1.1) * (0.3 + 0.7 * day);

    // Wind direction (unit) and strength for the smoke.
    const wx = Math.cos(WIND_ANGLE) * -1;
    const wz = Math.sin(WIND_ANGLE) * -1;
    const w = 0.25 + env.wind * 3;

    this.hearthSmoke(env, t, wx, wz, w);
    this.fireSmoke(env, t, wx, wz, w);
    this.stormDust(env, t, wx, wz, ctx);
    this.columnDust(env, t);
    this.rockDust(env, t);

    this.puffs.count = this.n;
    this.puffs.instanceMatrix.needsUpdate = true;
    this.puffAttr.needsUpdate = true;
    this.embers.count = this.ne;
    this.embers.instanceMatrix.needsUpdate = true;
    this.emberAttr.needsUpdate = true;
  }

  private hearthSmoke(env: Readonly<EnvState>, t: number, wx: number, wz: number, w: number): void {
    const level = env.life * (1 - env.shelter * 0.6);
    if (level < 0.02) return;
    const per = 5;
    this.hearths.forEach((h, k) => {
      if (k % 2 === 1 && env.shelter > 0.5) return;
      for (let i = 0; i < per; i++) {
        const life = 9;
        const age = (t + (i / per) * life + k * 1.7) % life;
        const u = age / life;
        const drift = u * u * 4 * w;
        const a = (1 - u) * smoothstep(0, 0.08, u) * 0.2 * level;
        this.emit(h.x + wx * drift + Math.sin(t * 0.7 + i) * 0.2, h.y + u * 7 / (1 + env.wind * 2), h.z + wz * drift, 0.5 + u * 2.6, a, 1);
      }
    });
  }

  private fireSmoke(env: Readonly<EnvState>, t: number, wx: number, wz: number, w: number): void {
    if (env.fires < 0.02) return;
    // The confederate fires: smoke while lit; embers torn away as they are blown out.
    const lit = env.fires * smoothstep(0.1, 0.4, env.camps) * (1 - env.withdraw);
    const out = env.fireOut;
    this.enemyFires.forEach((f, k) => {
      const seed = ((k * 0.6180339) % 1 + 1) % 1;
      // Per-fire threshold like the flame shader's (approximately).
      const alive = lit * (1 - smoothstep(0.05 + seed * 0.85, 0.11 + seed * 0.85, out));
      if (alive > 0.02) {
        for (let i = 0; i < 3; i++) {
          const life = 6;
          const age = (t + (i / 3) * life + k * 0.9) % life;
          const u = age / life;
          const drift = u * (1.5 + u * 5) * w;
          this.emit(f.x + wx * drift, f.y + 1 + u * 6 / (1 + env.wind * 2.5), f.z + wz * drift, 0.6 + u * 2.4, (1 - u) * smoothstep(0, 0.1, u) * 0.22 * alive, 1);
        }
      }
      // Embers while the wind is taking the fire.
      const dying = env.wind * smoothstep(0.0, 0.5, alive) * (out > 0.02 ? 1 : 0.4) * lit;
      if (dying > 0.05) {
        for (let i = 0; i < 4; i++) {
          const life = 1.6;
          const age = (t * 1.3 + (i / 4) * life + k * 0.37) % life;
          const u = age / life;
          const d = u * 14 * w * 0.5;
          this.ember(f.x + wx * d + Math.sin(i * 7 + k) * 0.8 * u, f.y + 0.5 + u * 2.5 + Math.sin(t * 9 + i) * 0.3, f.z + wz * d + Math.cos(i * 5 + k) * 0.8 * u, 0.09, (1 - u) * dying);
        }
      }
    });
    // Smoke from the believers' fires (sheltered; thin).
    const own = env.fires * Math.max(env.camp, env.guards);
    if (own < 0.02) return;
    this.ownFires.forEach((f, k) => {
      for (let i = 0; i < 3; i++) {
        const life = 7;
        const age = (t + (i / 3) * life + k * 1.3) % life;
        const u = age / life;
        const drift = u * u * 3 * (0.3 + env.wind);
        this.emit(f.x + wx * drift, f.y + 0.8 + u * 5, f.z + wz * drift, 0.5 + u * 2, (1 - u) * smoothstep(0, 0.1, u) * 0.16 * own, 1);
      }
    });
  }

  private stormDust(env: Readonly<EnvState>, t: number, wx: number, wz: number, ctx: FrameContext): void {
    const k = env.dust;
    if (k < 0.02) return;
    // Sheets of dust race across the plain with the wind (wrapping over a long fetch).
    const fetch = 1600;
    const speed = 9 + env.wind * 14;
    const cam = ctx.camera.position;
    for (const s of this.sheets) {
      const along = ((s.seed * fetch + t * speed) % fetch) - fetch / 2;
      const x = s.x + wx * along;
      const z = s.z + wz * along;
      const fadeEnds = 1 - smoothstep(fetch * 0.35, fetch * 0.5, Math.abs(along));
      // Thicker over the confederate camps (where the reports place the storm's force).
      const dq = Math.hypot(x - QURAYSH_CAMP.center[0], z - QURAYSH_CAMP.center[1]);
      const dg = Math.hypot(x - GHATAFAN_CAMP.center[0], z - GHATAFAN_CAMP.center[1]);
      const nearCamp = 1 - smoothstep(150, 420, Math.min(dq, dg));
      const a = k * fadeEnds * (0.14 + 0.3 * nearCamp);
      const y = terrainHeight(x, z);
      const size = 18 + s.seed * 26;
      // Skip sheets right on top of the camera (they would fill the screen).
      if (Math.abs(x - cam.x) < size * 0.5 && Math.abs(z - cam.z) < size * 0.5 && Math.abs(y - cam.y) < size) continue;
      this.emit(x, y + size * 0.3, z, size, a, 0.1);
      if (s.seed > 0.5) this.emit(x - wx * size * 0.6, y + size * 0.18, z - wz * size * 0.6, size * 0.7, a * 0.8, 0.05);
    }
  }

  private columnDust(env: Readonly<EnvState>, t: number): void {
    const arriving = env.approach > 0.01 && env.approach < 0.99;
    const leaving = env.withdraw > 0.01 && env.withdraw < 0.99;
    if (!arriving && !leaving) return;
    const phase = arriving ? env.approach : env.withdraw;
    const k = Math.sin(Math.PI * phase);
    for (const route of [QURAYSH_ROUTE, GHATAFAN_ROUTE]) {
      const L = route.length;
      for (let i = 0; i < 14; i++) {
        const s = ((i / 14 + t * 0.004) % 1) * 520;
        const d = arriving ? L - 520 + s : L - s;
        route.at(d, this.xz);
        const x = this.xz[0];
        const z = this.xz[1];
        const y = terrainHeight(x, z);
        const sway = Math.sin(t * 0.3 + i) * 3;
        this.emit(x + sway, y + 3, z + sway * 0.5, 10 + (i % 3) * 4, 0.12 * k, 0);
      }
    }
  }

  private rockDust(env: Readonly<EnvState>, t: number): void {
    // When the hard rock breaks up (Bukhari 4101), a short-lived cloud of dust.
    const k = smoothstep(0.575, 0.6, env.dig) * (1 - smoothstep(0.62, 0.7, env.dig)) * env.diggers;
    if (k < 0.01) return;
    const [x, z] = TRENCH_ROCK;
    const y = groundHeight(x, z, env.dig);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + t * 0.2;
      const r = 0.8 + (i % 3) * 0.7;
      this.emit(x + Math.cos(a) * r, y + 0.8 + (i % 3) * 0.6, z + Math.sin(a) * r, 1.6 + (i % 3) * 0.8, clamp01(0.4 * k), 0);
    }
  }

  dispose(): void {
    this.moteGeo.dispose();
    this.moteMat.dispose();
    this.puffGeo.dispose();
    this.emberGeo.dispose();
    this.puffMat.dispose();
    this.emberMat.dispose();
    this.puffs.dispose();
    this.embers.dispose();
    this.object.clear();
  }
}

