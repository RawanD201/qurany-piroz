import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { Particles } from './Particles';

export interface DustSource {
  /** Walking agents' positions (x, z) to raise dust at, sampled by the caller. */
  points: Array<[number, number]>;
  /** 0..1 strength (running raises more). */
  strength: number;
}

export interface EffectsFrame {
  ground: (x: number, z: number) => number;
  dust: DustSource[];
  /** Agents walking through water (x, z). */
  splashes: Array<[number, number]>;
  fires: Array<{ x: number; y: number; z: number }>;
  fireLevel: number;
  wind: number;
}

const DUST: [number, number, number] = [0.5, 0.42, 0.32];
const SMOKE: [number, number, number] = [0.5, 0.48, 0.46];
const SPRAY: [number, number, number] = [0.85, 0.88, 0.88];

/**
 * Particle effects (all artistic reconstruction): dust raised by marching and
 * fleeing soldiers, splashes at the ford, smoke from campfires, and — only
 * when the traditional depiction is switched on — the arc of a slung stone.
 */
export class Effects {
  readonly object = new THREE.Group();
  readonly particles: Particles;
  private readonly sling: SlingArc;
  private dustTimer = 0;
  private smokeTimer = 0;
  private splashTimer = 0;
  private readonly scale: number;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile }) {
    this.object.name = 'Effects';
    this.scale = opts.quality.particleScale;
    this.particles = new Particles(opts.shared, 6000 * Math.max(0.35, this.scale));
    this.sling = new SlingArc();
    this.object.add(this.particles.points, this.sling.object);
  }

  setViewportScale(scale: number): void {
    this.particles.setViewportScale(scale);
  }

  reset(): void {
    this.particles.clear();
    this.sling.stop();
  }

  /** A small puff of dust (e.g. where Jalut falls). */
  puff(x: number, y: number, z: number, amount = 1): void {
    this.particles.emit({ x, y: y + 0.4, z, count: Math.round(40 * amount * this.scale + 8), spread: 1.6, spreadY: 0.6, vel: [0, 0.6, 0], velSpread: 1.4, life: [2.5, 4.5], size: [1.2, 4.5], color: DUST, kind: 0 });
  }

  /** Traditional depiction only: the swing of a sling at `from`, then a stone's arc to `to`. */
  playSling(from: THREE.Vector3, to: THREE.Vector3, whirlSeconds: number, flightSeconds: number, onHit: () => void): void {
    this.sling.start(from, to, whirlSeconds, flightSeconds, onHit);
  }

  stopSling(): void {
    this.sling.stop();
  }

  update(ctx: FrameContext, f: EffectsFrame): void {
    const dt = ctx.dt;
    this.particles.setWind(0.6 + f.wind * 1.4, 0.3);
    if (dt > 0) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = 0.14;
        for (const src of f.dust) {
          const k = clamp01(src.strength);
          for (const [x, z] of src.points) {
            const y = f.ground(x, z);
            this.particles.emit({ x, y: y + 0.15, z, count: 1, spread: 0.8, spreadY: 0.2, vel: [0, 0.25 + k * 0.4, 0], velSpread: 0.35 + k * 0.6, life: [2.5, 4.5 + k], size: [0.6 + k, 1.8 + k * 3], color: DUST, kind: 0 });
          }
        }
      }
      this.splashTimer -= dt;
      if (this.splashTimer <= 0 && f.splashes.length) {
        this.splashTimer = 0.08;
        for (const [x, z] of f.splashes) {
          this.particles.emit({ x, y: f.ground(x, z) + 0.45, z, count: 2, spread: 0.3, vel: [0, 1.6, 0], velSpread: 0.7, life: [0.5, 0.9], size: [0.12, 0.2], color: SPRAY, kind: 2 });
        }
      }
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0 && f.fireLevel > 0.05) {
        this.smokeTimer = 0.45;
        for (const fire of f.fires) {
          this.particles.emit({ x: fire.x, y: fire.y + 1.0, z: fire.z, count: 1, spread: 0.3, vel: [0, 0.5, 0], velSpread: 0.2, life: [5, 8], size: [0.8, 4], color: SMOKE, kind: 1 });
        }
      }
    }
    this.sling.update(ctx);
    this.particles.flush();
  }

  dispose(): void {
    this.particles.dispose();
    this.sling.dispose();
    this.object.removeFromParent();
  }
}

/**
 * An abstract sling: a faint circling trail beside the light, then a small
 * stone flying in an arc with a fading trail. Shown ONLY with the
 * "traditional depiction" setting, always captioned as 1 Samuel 17 —
 * Quran 2:251 does not say how Jalut was killed.
 */
class SlingArc {
  readonly object = new THREE.Group();
  private readonly ring: THREE.Mesh;
  private readonly stone: THREE.Mesh;
  private readonly trail: THREE.Line;
  private readonly trailPos: Float32Array;
  private readonly trailN = 24;
  private from = new THREE.Vector3();
  private to = new THREE.Vector3();
  private t = -1;
  private whirl = 2;
  private flight = 0.7;
  private hit: (() => void) | null = null;

  constructor() {
    this.object.name = 'TraditionalSling';
    const ringGeo = new THREE.TorusGeometry(0.75, 0.025, 4, 40, Math.PI * 1.4);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    this.ring = new THREE.Mesh(ringGeo, ringMat);
    this.ring.renderOrder = 37;
    const stoneGeo = new THREE.IcosahedronGeometry(0.06, 0);
    const stoneMat = new THREE.MeshBasicMaterial({ color: 0xd8cfc0 });
    this.stone = new THREE.Mesh(stoneGeo, stoneMat);
    this.trailPos = new Float32Array(this.trailN * 3);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3).setUsage(THREE.DynamicDrawUsage));
    const tm = new THREE.LineBasicMaterial({ color: 0xfff2d8, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    this.trail = new THREE.Line(tg, tm);
    this.trail.frustumCulled = false;
    this.object.add(this.ring, this.stone, this.trail);
    this.stop();
  }

  start(from: THREE.Vector3, to: THREE.Vector3, whirl: number, flight: number, onHit: () => void): void {
    this.from.copy(from);
    this.to.copy(to);
    this.whirl = whirl;
    this.flight = flight;
    this.hit = onHit;
    this.t = 0;
    for (let i = 0; i < this.trailN; i++) this.trailPos.set([from.x, from.y, from.z], i * 3);
  }

  stop(): void {
    this.t = -1;
    this.hit = null;
    this.ring.visible = false;
    this.stone.visible = false;
    this.trail.visible = false;
  }

  private arc(u: number, out: THREE.Vector3): THREE.Vector3 {
    out.copy(this.from).lerp(this.to, u);
    out.y += Math.sin(Math.PI * u) * Math.max(2, this.from.distanceTo(this.to) * 0.06);
    return out;
  }

  update(ctx: FrameContext): void {
    if (this.t < 0) return;
    this.t += ctx.dt;
    const t = this.t;
    if (t < this.whirl) {
      this.ring.visible = true;
      this.stone.visible = false;
      this.trail.visible = false;
      this.ring.position.set(this.from.x, this.from.y + 0.5, this.from.z);
      this.ring.rotation.set(Math.PI / 2 - 0.35, 0, t * 14);
      (this.ring.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.min(1, t * 2);
      return;
    }
    this.ring.visible = false;
    const u = (t - this.whirl) / this.flight;
    if (u >= 1) {
      const cb = this.hit;
      this.stop();
      cb?.();
      return;
    }
    const p = this.arc(Math.min(1, u), new THREE.Vector3());
    this.stone.visible = true;
    this.trail.visible = true;
    this.stone.position.copy(p);
    // Shift the trail and add the newest point.
    this.trailPos.copyWithin(3, 0, (this.trailN - 1) * 3);
    this.trailPos.set([p.x, p.y, p.z], 0);
    (this.trail.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    for (const o of [this.ring, this.stone]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.trail.geometry.dispose();
    (this.trail.material as THREE.Material).dispose();
    this.object.removeFromParent();
  }
}
