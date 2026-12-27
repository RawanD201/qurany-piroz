import * as THREE from 'three';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { Crowd } from '../characters/Crowd';
import type { SharedUniforms } from '../sharedUniforms';
import { Particles } from './Particles';

/**
 * Restrained environmental effects: dust raised by hurrying feet and hooves,
 * and a haze of dust over the plain while the circumstances change. There is
 * no fire, no blood and nothing that shows injury.
 */
export class Effects {
  readonly object = new THREE.Group();
  private readonly particles: Particles;
  private readonly scale: number;
  private dustLevel = 0;
  private dustTarget = 0;
  private hazeTimer = 0;
  private kickBudget = 0;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; ground: (x: number, z: number) => number; crowds: Crowd[]; horses: Crowd }) {
    this.object.name = 'Effects';
    this.scale = opts.quality.particleScale;
    this.particles = new Particles(opts.shared, 4000 * this.scale + 400);
    this.object.add(this.particles.points);
  }

  /** 0..1 dust hanging over the plain (smoothed). */
  get dust(): number {
    return this.dustLevel;
  }

  setDust(level: number, instant = false): void {
    this.dustTarget = Math.max(0, Math.min(1, level));
    if (instant) this.dustLevel = this.dustTarget;
  }

  setViewportScale(scale: number): void {
    this.particles.setViewportScale(scale);
  }

  reset(): void {
    this.particles.clear();
  }

  update(ctx: FrameContext, wind: number): void {
    const dt = ctx.dt;
    this.dustLevel += (this.dustTarget - this.dustLevel) * Math.min(1, dt * 0.35);
    this.particles.setWind(1.2 + wind * 1.5, 0.5);
    if (dt > 0) {
      const ground = this.opts.ground;
      // Dust from feet and hooves (only when moving quickly).
      this.kickBudget += dt * 60 * this.scale;
      const horses = this.opts.horses;
      while (this.kickBudget >= 1) {
        this.kickBudget -= 1;
        const a = horses.sampleMoving(4);
        if (a) {
          this.particles.emit({
            x: a.x,
            y: ground(a.x, a.z) + 0.3,
            z: a.z,
            count: 1,
            spread: 1.2,
            vel: [0, 0.6, 0],
            velSpread: 0.8,
            life: [2.5, 4.5],
            size: [2.2, 7],
            color: [0.34, 0.29, 0.22],
            kind: 0,
          });
        }
        const crowd = this.opts.crowds[Math.floor(Math.random() * this.opts.crowds.length)];
        const p = crowd.sampleMoving(2.1);
        if (p && Math.random() < 0.5) {
          this.particles.emit({
            x: p.x,
            y: ground(p.x, p.z) + 0.15,
            z: p.z,
            count: 1,
            spread: 0.8,
            vel: [0, 0.4, 0],
            velSpread: 0.5,
            life: [1.8, 3.2],
            size: [1.2, 3.6],
            color: [0.34, 0.29, 0.22],
            kind: 0,
          });
        }
      }
      // A haze over the plain.
      this.hazeTimer -= dt;
      if (this.dustLevel > 0.05 && this.hazeTimer <= 0) {
        this.hazeTimer = 0.12 / Math.max(0.2, this.scale);
        const x = -330 + (Math.random() - 0.5) * 420;
        const z = -120 + (Math.random() - 0.5) * 260;
        this.particles.emit({
          x,
          y: ground(x, z) + 2 + Math.random() * 6,
          z,
          count: Math.max(1, Math.round(2 * this.dustLevel * this.scale + 0.5)),
          spread: 18,
          spreadY: 4,
          vel: [0.6, 0.3, 0.2],
          velSpread: 0.5,
          life: [7, 12],
          size: [12, 26],
          color: [0.33, 0.28, 0.21],
          kind: 0,
        });
      }
    }
    this.particles.flush();
  }

  dispose(): void {
    this.particles.dispose();
    this.object.removeFromParent();
  }
}
