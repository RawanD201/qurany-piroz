import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { EventState, FrameContext, QualityProfile } from '../../core/types';
import type { Army } from '../army/Army';
import { UNIT_D, UNIT_W, formation, placeOnRoute } from '../army/formation';
import type { Birds } from '../birds/Birds';
import { TIMING } from '../event';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { HALT_U } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { Particles } from './Particles';

interface Stone {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  size: number;
}

const DUST: [number, number, number] = [0.66, 0.52, 0.36];
const DARK_DUST: [number, number, number] = [0.5, 0.4, 0.3];
const SMOKE: [number, number, number] = [0.42, 0.4, 0.38];
const GRAVITY = 9.8;

/** Random point inside formation block `i` placed at the halt (world x, z). */
function pointInBlock(F: ReturnType<typeof formation>, i: number, rng: () => number): [number, number] {
  const u = F.units[i];
  const p = placeOnRoute(HALT_U, u.back, u.side);
  const lx = (rng() - 0.5) * UNIT_W * 1.15;
  const lz = (rng() - 0.5) * UNIT_D * 1.1;
  const c = Math.cos(p.heading);
  const s = Math.sin(p.heading);
  return [p.x + lx * c + lz * s, p.z - lx * s + lz * c];
}

/**
 * Effects of the event and the atmosphere. Every effect is an ARTISTIC
 * VISUALISATION: the Quran says the birds "pelted them with stones of baked
 * clay" (105:4) and gives no size, speed or manner. Stones are shown as small,
 * dark clay pellets falling at a slant with a faint streak, raising puffs of
 * dust where they land — nothing fiery, nothing graphic. Also: dust raised by
 * the marching army, smoke at the encampment, the haze over the plain, and
 * scattered stones and debris in the aftermath.
 */
export class Effects {
  readonly object = new THREE.Group();
  readonly particles: Particles;
  private readonly stones: Stone[] = [];
  private readonly stoneMesh: THREE.InstancedMesh;
  private readonly trailMesh: THREE.InstancedMesh;
  private readonly trailAttr: THREE.InstancedBufferAttribute;
  private readonly groundStones: THREE.InstancedMesh;
  private readonly debris: THREE.InstancedMesh;
  private readonly fillU: { uFill: THREE.IUniform<number>; uDebris: THREE.IUniform<number> };
  private readonly rng = createRng(6006);
  private readonly F = formation(16);
  private spawnAcc = 0;
  private hazeAcc = 0;
  private marchAcc = 0;
  private smokeAcc = 0;
  private driftAcc = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly sv = new THREE.Vector3();
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly scale: number;
  /** Called on a stone impact (world x, z) — throttled by the App for sound. */
  onImpact: ((x: number, z: number) => void) | null = null;
  /** Fire places at the encampment (smoke while the army is in camp). */
  fires: THREE.Vector3[] = [];

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Effects';
    const q = opts.quality;
    this.scale = q.particleScale;
    this.particles = new Particles(opts.shared, 6000 * q.particleScale + 600);

    // Falling stones: small, dark pellets of baked clay with a faint dusty streak.
    const n = q.stoneCount;
    for (let i = 0; i < n; i++) this.stones.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, size: 1 });
    const sg = new THREE.DodecahedronGeometry(1, 0);
    const sm = new THREE.MeshStandardMaterial({ color: 0x6a3a24, roughness: 0.95, metalness: 0 });
    sm.name = 'Stones';
    this.stoneMesh = new THREE.InstancedMesh(sg, sm, n);
    this.stoneMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.stoneMesh.frustumCulled = false;
    this.stoneMesh.count = 0;
    this.stoneMesh.userData.hotspot = 'stones';

    const tg = new THREE.PlaneGeometry(1, 1);
    this.trailAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.trailAttr.setUsage(THREE.DynamicDrawUsage);
    tg.setAttribute('aTrail', this.trailAttr);
    const tm = new THREE.ShaderMaterial({
      name: 'StoneTrails',
      uniforms: { uFogColor: opts.shared.uFogColor, uFogDensity: opts.shared.uFogDensity, uSunColor: opts.shared.uSunColor, uSkyColor: opts.shared.uSkyColor },
      vertexShader: /* glsl */ `
        attribute vec4 aTrail;
        uniform float uFogDensity;
        varying float vT;
        varying float vFog;
        varying float vX;
        void main() {
          vec3 head = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          vec3 dir = normalize(aTrail.xyz);
          float len = aTrail.w;
          float tt = position.y + 0.5;
          vec3 view = normalize(cameraPosition - head);
          vec3 side = normalize(cross(dir, view));
          float dist = length(cameraPosition - head);
          float w = (0.03 + dist * 0.0007) * (1.0 - tt * 0.7);
          vec3 p = head - dir * len * tt + side * position.x * w;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vT = tt;
          vX = position.x * 2.0;
          float d = length(mv.xyz);
          vFog = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        varying float vT;
        varying float vFog;
        varying float vX;
        void main() {
          float a = (1.0 - vT) * (1.0 - vX * vX) * 0.32;
          if (a < 0.01) discard;
          vec3 col = vec3(0.36, 0.3, 0.25) * (uSunColor * 0.5 + uSkyColor * 0.3);
          col = mix(col, uFogColor, vFog);
          gl_FragColor = vec4(col * a, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.trailMesh = new THREE.InstancedMesh(tg, tm, n);
    this.trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.trailMesh.frustumCulled = false;
    this.trailMesh.count = 0;
    this.trailMesh.renderOrder = 32;

    // Stones lying on the plain, revealed as they fall; and scattered debris in the aftermath.
    this.fillU = { uFill: { value: 0 }, uDebris: { value: 0 } };
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const gsN = Math.round(1100 * (0.4 + 0.6 * q.particleScale));
    const gsGeo = new THREE.DodecahedronGeometry(0.07, 0);
    const gsT = new Float32Array(gsN);
    for (let i = 0; i < gsN; i++) gsT[i] = this.rng();
    gsGeo.setAttribute('aT', new THREE.InstancedBufferAttribute(gsT, 1));
    const reveal = (mat: THREE.MeshStandardMaterial, key: 'uFill' | 'uDebris') => {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms[key] = this.fillU[key];
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\nattribute float aT;\nuniform float ${key};`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nif (aT > ${key}) transformed *= 0.0;`);
      };
    };
    const gsMat = new THREE.MeshStandardMaterial({ color: 0x5e3624, roughness: 0.95 });
    gsMat.name = 'GroundStones';
    reveal(gsMat, 'uFill');
    this.groundStones = new THREE.InstancedMesh(gsGeo, gsMat, gsN);
    this.groundStones.name = 'GroundStones';
    this.groundStones.userData.hotspot = 'stones';
    for (let i = 0; i < gsN; i++) {
      const [x, z] = pointInBlock(this.F, Math.floor(this.rng() * this.F.units.length), this.rng);
      this.e.set(this.rng() * 6, this.rng() * 6, 0);
      this.q.setFromEuler(this.e);
      const s = 0.7 + this.rng() * 0.9;
      this.m.compose(this.v.set(x, ground(x, z) + 0.02, z), this.q, this.sv.set(s, s * 0.8, s));
      this.groundStones.setMatrixAt(i, this.m);
    }
    this.groundStones.frustumCulled = false;

    // Debris: broken shafts and dry, broken stalks strewn over the plain — an artistic echo of 105:5.
    const dN = Math.round(2600 * (0.35 + 0.65 * q.particleScale));
    const dGeo = new THREE.BoxGeometry(0.035, 0.02, 1);
    const dT = new Float32Array(dN);
    for (let i = 0; i < dN; i++) dT[i] = this.rng();
    dGeo.setAttribute('aT', new THREE.InstancedBufferAttribute(dT, 1));
    const dMat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
    dMat.name = 'Debris';
    reveal(dMat, 'uDebris');
    this.debris = new THREE.InstancedMesh(dGeo, dMat, dN);
    this.debris.name = 'Debris';
    this.debris.userData.hotspot = 'aftermath';
    const straw = [0xb79e6e, 0xa88c5c, 0x9a7e52, 0xc4ad80, 0x6e5440].map((c) => new THREE.Color(c));
    for (let i = 0; i < dN; i++) {
      const [x, z] = pointInBlock(this.F, Math.floor(this.rng() * this.F.units.length), this.rng);
      const jx = x + (this.rng() - 0.5) * 14;
      const jz = z + (this.rng() - 0.5) * 14;
      this.e.set((this.rng() - 0.5) * 0.15, this.rng() * Math.PI * 2, (this.rng() - 0.5) * 0.2, 'YXZ');
      this.q.setFromEuler(this.e);
      const len = 0.25 + this.rng() * this.rng() * 1.6;
      this.m.compose(this.v.set(jx, ground(jx, jz) + 0.02, jz), this.q, this.sv.set(1 + this.rng(), 1, len));
      this.debris.setMatrixAt(i, this.m);
      this.debris.setColorAt(i, straw[Math.floor(this.rng() * straw.length)]);
    }
    this.debris.frustumCulled = false;
    this.debris.receiveShadow = true;

    this.object.add(this.particles.points, this.stoneMesh, this.trailMesh, this.groundStones, this.debris);
  }

  setViewportScale(scale: number): void {
    this.particles.setViewportScale(scale);
  }

  /** Reset transient effects (e.g. when a chapter is replayed). */
  reset(): void {
    this.particles.clear();
    for (const s of this.stones) s.active = false;
    this.spawnAcc = 0;
  }

  private ground(x: number, z: number): number {
    return sampleGrid(this.opts.grid, x, z);
  }

  update(ctx: FrameContext, ev: Readonly<EventState>, env: { wind: number; aftermath: boolean; army: Army; birds: Birds; camp: boolean }): void {
    const dt = ctx.dt;
    const P = this.particles;
    const sc = this.scale * (ctx.reducedMotion ? 0.6 : 1);
    P.setWind(0.6 + env.wind * 2.4, -0.3 - env.wind);

    // Stones on the ground and debris.
    const t = ev.time;
    this.fillU.uFill.value = env.aftermath ? 1 : t < 0 ? 0 : clamp01((t - TIMING.peltStart) / (TIMING.peltEnd - TIMING.peltStart));
    this.fillU.uDebris.value = env.aftermath ? 1 : clamp01(ev.settled * 1.2);
    this.groundStones.visible = this.fillU.uFill.value > 0;
    this.debris.visible = this.fillU.uDebris.value > 0;

    this.updateStones(ctx, ev, env, sc);

    if (dt > 0) {
      // Haze of dust over the army while the stones fall.
      if (ev.dust > 0.02) {
        this.hazeAcc += dt * 14 * sc * ev.dust;
        while (this.hazeAcc > 1) {
          this.hazeAcc -= 1;
          const [x, z] = pointInBlock(this.F, Math.floor(this.rng() * this.F.units.length), this.rng);
          P.emit({ x, y: this.ground(x, z) + 2, z, count: 1, spread: 10, spreadY: 2, vel: [0, 1.2 + this.rng() * 1.5, 0], velSpread: 1.2, life: [12, 20], size: [10, 34], color: this.rng() < 0.7 ? DUST : DARK_DUST, kind: 0 });
        }
      }
      // Dust kicked up behind the marching army.
      const army = env.army;
      if (army.marching > 0.05) {
        this.marchAcc += dt * 9 * sc * army.marching;
        const boxes = army.unitBoxes();
        while (this.marchAcc > 1 && boxes.length) {
          this.marchAcc -= 1;
          const b = boxes[Math.floor(this.rng() * boxes.length)];
          const x = b.x + (this.rng() - 0.5) * 18;
          const z = b.z + (this.rng() - 0.5) * 18;
          P.emit({ x, y: this.ground(x, z) + 0.8, z, count: 1, spread: 4, vel: [0, 0.5, 0], velSpread: 0.6, life: [8, 13], size: [3, 14], color: DUST, kind: 0 });
        }
      }
      // Smoke from the encampment's fires.
      if (env.camp && this.fires.length && this.opts.quality.level !== 'low') {
        this.smokeAcc += dt * this.fires.length * 0.6;
        while (this.smokeAcc > 1) {
          this.smokeAcc -= 1;
          const s = this.fires[Math.floor(this.rng() * this.fires.length)];
          P.emit({ x: s.x, y: s.y, z: s.z, count: 1, spread: 0.3, vel: [0, 0.8, 0], velSpread: 0.2, life: [10, 15], size: [0.8, 9], color: SMOKE, kind: 1 });
        }
      }
      // A little dust drifting over the still plain afterwards.
      if (env.aftermath || ev.settled > 0.5) {
        this.driftAcc += dt * 1.6 * sc;
        while (this.driftAcc > 1) {
          this.driftAcc -= 1;
          const [x, z] = pointInBlock(this.F, Math.floor(this.rng() * this.F.units.length), this.rng);
          P.emit({ x, y: this.ground(x, z) + 1, z, count: 1, spread: 8, vel: [0.8, 0.15, -0.3], velSpread: 0.3, life: [10, 16], size: [4, 16], color: DUST, kind: 0 });
        }
      }
    }
    P.flush();
  }

  private updateStones(ctx: FrameContext, ev: Readonly<EventState>, env: { army: Army; birds: Birds }, sc: number): void {
    const dt = ctx.dt;
    const S = this.stones;
    const army = env.army;
    if (dt > 0 && ev.pelting > 0.01 && army.state === 'struck') {
      const meanFall = 1.8;
      this.spawnAcc += (ev.pelting * S.length * dt) / meanFall;
      const flocks = env.birds.flocks;
      while (this.spawnAcc > 1) {
        this.spawnAcc -= 1;
        const s = S.find((x) => !x.active);
        if (!s) break;
        // Aim at a block the stones are reaching now (or soon).
        let target = -1;
        for (let tries = 0; tries < 8; tries++) {
          const i = Math.floor(this.rng() * this.F.units.length);
          const st = army.unitStrikeTime(i);
          if (ev.time > st - 2 && ev.time < st + 3) {
            target = i;
            break;
          }
          if (target < 0 && st < ev.time + 2) target = i;
        }
        if (target < 0) continue;
        const [tx, tz] = pointInBlock(this.F, target, this.rng);
        const ty = this.ground(tx, tz);
        // From the nearest flock above.
        let best = -1;
        let bd = Infinity;
        flocks.forEach((f, k) => {
          if (!f.visible) return;
          const d = Math.hypot(f.x - tx, f.z - tz);
          if (d < bd) {
            bd = d;
            best = k;
          }
        });
        if (best < 0) continue;
        const f = flocks[best];
        const ox = f.x + (this.rng() - 0.5) * f.spread;
        const oy = f.y + (this.rng() - 0.5) * f.spread * 0.4;
        const oz = f.z + (this.rng() - 0.5) * f.spread;
        const T = 1.4 + this.rng() * 1.0;
        s.active = true;
        s.x = ox;
        s.y = oy;
        s.z = oz;
        s.vx = (tx - ox) / T;
        s.vz = (tz - oz) / T;
        s.vy = (ty - oy + 0.5 * GRAVITY * T * T) / T;
        s.spin = this.rng() * 10;
        s.size = 0.09 + this.rng() * 0.07;
      }
    }
    let n = 0;
    for (const s of S) {
      if (!s.active) continue;
      if (dt > 0) {
        s.vy -= GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        s.spin += dt * 8;
        const g = this.ground(s.x, s.z);
        if (s.y <= g) {
          s.active = false;
          this.particles.emit({ x: s.x, y: g + 0.4, z: s.z, count: Math.max(1, Math.round(3 * sc)), spread: 0.8, spreadY: 0.4, vel: [0, 1.6, 0], velSpread: 1.4, life: [2.5, 5], size: [1, 4.5], color: DUST, kind: 0 });
          this.onImpact?.(s.x, s.z);
          continue;
        }
      }
      this.e.set(s.spin, s.spin * 0.7, 0);
      this.q.setFromEuler(this.e);
      this.v.set(s.x, s.y, s.z);
      // Slightly enlarged with distance so the falling stones stay visible.
      const dist = this.v.distanceTo(ctx.camera.position);
      this.sv.setScalar(s.size * Math.max(1, dist / 90));
      this.m.compose(this.v, this.q, this.sv);
      this.stoneMesh.setMatrixAt(n, this.m);
      this.m.makeTranslation(s.x, s.y, s.z);
      this.trailMesh.setMatrixAt(n, this.m);
      const speed = Math.hypot(s.vx, s.vy, s.vz);
      this.trailAttr.setXYZW(n, s.vx, s.vy, s.vz, Math.min(5, speed * 0.12));
      n++;
    }
    for (let i = n; i < this.stoneMesh.count; i++) this.stoneMesh.setMatrixAt(i, this.zero);
    this.stoneMesh.count = n;
    this.trailMesh.count = n;
    this.stoneMesh.instanceMatrix.needsUpdate = true;
    this.trailMesh.instanceMatrix.needsUpdate = true;
    this.trailAttr.needsUpdate = true;
  }

  dispose(): void {
    this.particles.dispose();
    for (const m of [this.stoneMesh, this.trailMesh, this.groundStones, this.debris]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
    this.object.removeFromParent();
  }
}
