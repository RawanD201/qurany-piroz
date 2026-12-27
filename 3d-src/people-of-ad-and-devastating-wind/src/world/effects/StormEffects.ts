import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import type { FrameContext, QualityProfile, StormState } from '../../core/types';
import type { HeightGrid } from '../heightGrid';
import { WIND_DIR } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { ARRIVE_DONE } from '../storm';
import { DustWall } from './DustWall';
import { LooseObjects } from './LooseObjects';
import { Particles } from './Particles';
import { ScreenDust } from './ScreenDust';
import { StormLayer, stormLayerSpecs } from './StormParticles';

export interface StormView {
  /** Ground height under the camera. */
  camGround: number;
  /** 0..1 the leading edge has passed the camera. */
  inside: number;
  /** Ground height on the leading edge nearest the camera (for the dust wall's base). */
  frontGround: number;
  /** Screen-space direction of the wind (for the dust veil). */
  screenDir: THREE.Vector2;
  aspect: number;
}

const WALL_SHADE = new THREE.Color(0x1e130b);
const WALL_WARM = new THREE.Color(0.85, 0.55, 0.32);

/**
 * Everything the storm adds to the scene: wind-driven sand and dust around
 * the camera, the approaching wall of dust, loose objects carried away, dust
 * bursts where structures give way, and the dust veil over the view.
 */
export class StormEffects {
  readonly object = new THREE.Group();
  readonly screen = new ScreenDust();
  private readonly layers: StormLayer[];
  private readonly wall: DustWall;
  private readonly loose: LooseObjects;
  private readonly bursts: Particles;
  private readonly lit = new THREE.Color();
  private readonly shade = new THREE.Color();
  private budget = 0;
  /** 0..1 how much of the upwind horizon the approaching dust fills (for the sky). */
  wallAmount = 0;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'StormEffects';
    const q = opts.quality;
    this.layers = stormLayerSpecs(q.particleScale).map((spec, i) => new StormLayer(opts.shared, spec, 1000 + i * 77));
    this.wall = new DustWall(opts.shared, q.level);
    this.loose = new LooseObjects(opts.shared, opts.grid);
    this.bursts = new Particles(opts.shared, q.level === 'low' ? 1200 : q.level === 'medium' ? 2400 : 3600);
    this.object.add(this.wall.object, this.loose.object, this.bursts.points, ...this.layers.map((l) => l.mesh));
  }

  setViewportScale(scale: number): void {
    this.bursts.setViewportScale(scale);
  }

  /** Dust thrown up where a structure gives way. */
  burst(x: number, y: number, z: number, size: number, distance: number): void {
    if (distance > 900 || this.budget < 1) return;
    this.budget -= 1;
    const n = Math.min(40, Math.round(8 + size * 2.2));
    const c = this.opts.shared.uDustColor.value;
    this.bursts.emit({
      x, y: y + 1, z, count: n, spread: Math.max(2, size * 0.5), spreadY: size * 0.4, vel: [WIND_DIR[0] * 6, 1.5, WIND_DIR[1] * 6], velSpread: 3,
      life: [3, 7], size: [3 + size * 0.3, 10 + size * 0.8], color: [c.r * 0.4 + 0.03, c.g * 0.4 + 0.026, c.b * 0.4 + 0.022], kind: 0,
    });
  }

  reset(): void {
    this.bursts.clear();
  }

  update(ctx: FrameContext, storm: Readonly<StormState>, view: StormView): void {
    this.budget = Math.min(6, this.budget + ctx.realDt * 6);
    const active = storm.phase !== 'calm' && storm.phase !== 'done';
    const settleFade = 1 - smoothstep(0.35, 1, storm.settle);
    const motion = ctx.reducedMotion ? 0.65 : 1;
    const cam = ctx.camera.position;
    for (const l of this.layers) l.update(cam, view.camGround, active ? settleFade * motion : 0);
    // The dust wall: visible while it approaches and passes, fading once the camera is inside.
    const t = storm.time;
    const opacity = active ? smoothstep(0, 5, t) * (1 - view.inside) * (1 - smoothstep(ARRIVE_DONE, ARRIVE_DONE + 30, t)) : 0;
    this.wallAmount = opacity;
    const dc = this.opts.shared.uDustColor.value;
    this.lit.copy(dc).multiplyScalar(1.05).lerp(WALL_WARM, 0.2);
    this.shade.copy(WALL_SHADE).lerp(dc, 0.18);
    this.wall.update(storm.front, opacity, view.frontGround, this.lit, this.shade);
    // Bursts drift with the wind.
    const w = storm.windIn * 9;
    this.bursts.setWind(WIND_DIR[0] * w, WIND_DIR[1] * w);
    this.bursts.flush();
    const veil = active ? clamp01(view.inside * storm.dust * 0.85 * settleFade) : 0;
    this.screen.update(ctx.time, veil, view.screenDir, dc, view.aspect, ctx.reducedMotion);
  }

  renderOverlay(renderer: THREE.WebGLRenderer): void {
    this.screen.render(renderer);
  }

  dispose(): void {
    for (const l of this.layers) l.dispose();
    this.wall.dispose();
    this.loose.dispose();
    this.bursts.dispose();
    this.screen.dispose();
    this.object.removeFromParent();
  }
}
