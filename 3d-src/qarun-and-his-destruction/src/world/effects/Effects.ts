import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { DestructionState, FrameContext, QualityProfile } from '../../core/types';
import { CRACK_REACH, HOLLOW_GROW, ruinHeight } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { ESTATE } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { Particles } from './Particles';

/** A part of the dwelling that raises dust as it sinks. */
export interface CollapseSource {
  x: number;
  y: number;
  z: number;
  delay: number;
  size: number;
}

const DUST: [number, number, number] = [0.6, 0.51, 0.41];
const DARK_DUST: [number, number, number] = [0.44, 0.36, 0.29];
const SMOKE: [number, number, number] = [0.36, 0.34, 0.32];
const DEBRIS: [number, number, number] = [0.26, 0.19, 0.14];

/**
 * Atmosphere and destruction effects. Every effect is an artistic
 * visualisation of the ground swallowing the dwelling (28:81): dust shaken
 * from the walls, dust rising from fissures as they open, clouds of dust as
 * each part sinks, and dust drifting over the hollow afterwards. There is no
 * fire, lava or explosion. Also gentle hearth smoke on an ordinary day.
 */
export class Effects {
  readonly object = new THREE.Group();
  readonly particles: Particles;
  private readonly rng = createRng(6006);
  private smokeAcc = 0;
  private driftAcc = 0;
  private crackAcc = 0;
  private shakeAcc = 0;
  private collapse: CollapseSource[] = [];
  private triggered: Uint8Array = new Uint8Array(0);
  private readonly scale: number;
  smokeSources: THREE.Vector3[] = [];

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Effects';
    this.scale = opts.quality.particleScale;
    this.particles = new Particles(opts.shared, 6000 * opts.quality.particleScale);
    this.object.add(this.particles.points);
  }

  setCollapseSources(list: CollapseSource[]): void {
    this.collapse = list;
    this.triggered = new Uint8Array(list.length);
  }

  setViewportScale(scale: number): void {
    this.particles.setViewportScale(scale);
  }

  /** Reset transient effects (e.g. when a chapter is replayed). */
  reset(): void {
    this.particles.clear();
    this.triggered.fill(0);
  }

  private ground(x: number, z: number, ruin: number): number {
    return sampleGrid(this.opts.grid, x, z) + ruinHeight(x, z, ruin);
  }

  /** A random point on the edge of the ground that gives way (just outside the outer wall). */
  private rimPoint(spread: number): [number, number] {
    const a = this.rng() * Math.PI * 2;
    const ex = Math.cos(a);
    const ez = Math.sin(a);
    const s = 1 / Math.max(Math.abs(ex) / (ESTATE.hw + HOLLOW_GROW), Math.abs(ez) / (ESTATE.hd + HOLLOW_GROW));
    const out = (this.rng() - 0.3) * spread;
    return [ESTATE.x + ex * (s + out), ESTATE.z + ez * (s + out)];
  }

  update(ctx: FrameContext, d: Readonly<DestructionState>, env: { daylight: number; wind: number; intact: boolean }): void {
    const dt = ctx.dt;
    const P = this.particles;
    const sc = this.scale * (ctx.reducedMotion ? 0.6 : 1);
    const windDir = 0.6;
    P.setWind(Math.cos(windDir) * (0.5 + env.wind * 2.6), Math.sin(windDir) * (0.5 + env.wind * 2.6) * 0.5);
    const active = d.phase !== 'none' && d.phase !== 'done';

    if (dt > 0 && active) {
      // Dust shaken from the walls while the ground trembles.
      if (d.tremor > 0.05 && d.sink < 0.4) {
        this.shakeAcc += dt * 16 * sc * d.tremor;
        while (this.shakeAcc > 1) {
          this.shakeAcc -= 1;
          const x = ESTATE.x + (this.rng() - 0.5) * ESTATE.hw * 2;
          const z = ESTATE.z + (this.rng() - 0.5) * ESTATE.hd * 2;
          P.emit({ x, y: ESTATE.y + 2 + this.rng() * 5, z, count: 1, spread: 2, spreadY: 1, vel: [0, -0.4, 0], velSpread: 0.5, life: [4, 7], size: [1.5, 6], color: DUST, kind: 0 });
        }
      }
      // Dust jets from the fissures as they open, mostly along the edge that gives way.
      const opening = d.crack * (1 - d.crack) * 4 + d.sink * (1 - d.sink) * 3;
      if (opening > 0.02) {
        this.crackAcc += dt * 16 * sc * Math.min(1.4, opening);
        while (this.crackAcc > 1) {
          this.crackAcc -= 1;
          const [x, z] = this.rng() < 0.75 ? this.rimPoint(CRACK_REACH * 0.25 * d.crack) : [ESTATE.x + (this.rng() - 0.5) * ESTATE.hw * 1.8, ESTATE.z + (this.rng() - 0.5) * ESTATE.hd * 1.8];
          const y = this.ground(x, z, d.ruin);
          P.emit({ x, y: y + 0.6, z, count: 2, spread: 2.5, spreadY: 0.6, vel: [0, 2.4 + this.rng() * 2.4, 0], velSpread: 1.2, life: [5, 9], size: [2.5, 11], color: this.rng() < 0.6 ? DUST : DARK_DUST, kind: 0 });
          if (this.rng() < 0.3) P.emit({ x, y: y + 0.5, z, count: Math.round(3 * sc) + 1, spread: 1, vel: [0, 4.5, 0], velSpread: 2.5, life: [1.2, 2.2], size: [0.3, 0.25], color: DEBRIS, kind: 2 });
        }
      }
      // A cloud of dust as each part of the dwelling goes down.
      if (d.sink > 0 && d.sink < 1) {
        for (let i = 0; i < this.collapse.length; i++) {
          if (this.triggered[i]) continue;
          const c = this.collapse[i];
          const lt = clamp01((d.sink - c.delay * 0.3) / 0.72);
          if (lt < 0.2) continue;
          this.triggered[i] = 1;
          if (this.rng() > 0.5 + sc * 0.5) continue;
          const gy = this.ground(c.x, c.z, d.ruin);
          P.emit({ x: c.x, y: gy + 1.5, z: c.z, count: Math.max(3, Math.round(5 * sc)), spread: Math.min(12, c.size * 0.45 + 3), spreadY: 3, vel: [0, 1.2 + this.rng() * 1.6, 0], velSpread: 1.8, life: [8, 14], size: [6, 22], color: this.rng() < 0.6 ? DUST : DARK_DUST, kind: 0 });
          if (this.rng() < 0.5) P.emit({ x: c.x, y: gy + 3, z: c.z, count: Math.round(4 * sc) + 1, spread: c.size * 0.3, vel: [0, 5, 0], velSpread: 3.5, life: [1.6, 2.8], size: [0.5, 0.4], color: DEBRIS, kind: 2 });
        }
      }
    }
    if (d.sink <= 0) this.triggered.fill(0);

    if (dt > 0) {
      // Hearth smoke on an ordinary day.
      if (env.intact && env.daylight > 0.75 && d.phase === 'none' && this.opts.quality.level !== 'low') {
        this.smokeAcc += dt * this.smokeSources.length * 0.9;
        while (this.smokeAcc > 1) {
          this.smokeAcc -= 1;
          const s = this.smokeSources[Math.floor(this.rng() * this.smokeSources.length)];
          if (s) P.emit({ x: s.x, y: s.y, z: s.z, count: 1, spread: 0.4, vel: [0, 0.6, 0], velSpread: 0.2, life: [9, 13], size: [0.9, 8], color: SMOKE, kind: 1 });
        }
      }
      // Faint dust still drifting over the hollow afterwards.
      if (d.ruin > 0.7) {
        this.driftAcc += dt * 1.6 * sc * (0.3 + d.dust);
        while (this.driftAcc > 1) {
          this.driftAcc -= 1;
          const x = ESTATE.x + (this.rng() - 0.5) * ESTATE.hw * 2;
          const z = ESTATE.z + (this.rng() - 0.5) * ESTATE.hd * 2;
          P.emit({ x, y: this.ground(x, z, d.ruin) + 1.2, z, count: 1, spread: 5, vel: [0.7, 0.15, 0.25], velSpread: 0.35, life: [10, 16], size: [4, 16], color: DUST, kind: 0 });
        }
      }
    }
    P.flush();
  }

  dispose(): void {
    this.particles.dispose();
    this.object.removeFromParent();
  }
}
