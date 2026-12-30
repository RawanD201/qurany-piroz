/**
 * Places the she-camel each frame from the environment: env.camelPath is the
 * distance along CAMEL_ROUTE, so her position and heading are a pure function
 * of the story's state (guided playback, free exploration and chapter jumps
 * agree). Her speed is the rate of change of that distance. She walks into
 * nobody: while the visitor stands in her way she waits, and then catches up.
 */
import { Vector3 } from 'three';
import type { CamelPose, EnvState } from '../core/types';
import { clamp01, damp } from '../core/math';
import type { Shape } from '../controls/solid/bodies';
import { CAMEL_ROUTE } from './layout';
import { terrainHeight } from './terrainHeight';

/** The room she takes up: circles from her hind legs to her muzzle. */
export const SHE_CAMEL: Shape = [[-0.72, 0.42], [-0.1, 0.46], [0.5, 0.4], [1.1, 0.3], [1.65, 0.24], [2.12, 0.22]];

/** Fastest she walks to catch up with the story (m/s); further behind than FAR (m) she fades out, and in again where she belongs. */
const HURRY = 2;
const FAR = 30;

export class CamelPoseSolver {
  readonly pose: CamelPose & { behind: number } = { position: new Vector3(), yaw: 0, speed: 0, visible: 0, behind: 0 };
  /** True for one frame after a discontinuous jump (the rig re-plants her feet). */
  jumped = true;
  private lastPath = 0;
  /** How far she is there to be seen, apart from what the story says (0..1). */
  private shown = 1;
  private readonly xz: [number, number] = [0, 0];

  /** `visitor`: whoever she must not walk into, if there is anyone. */
  update(env: Readonly<EnvState>, dt: number, visitor: { x: number; z: number; r: number } | null = null): CamelPose {
    const p = this.pose;
    let d = env.camelPath;
    const lost = dt > 0 && env.camel > 0.02 && Math.abs(d - this.lastPath) >= FAR;
    this.shown = dt > 0 ? clamp01(this.shown + (lost ? -2 : 1) * dt) : 1;
    if (lost && this.shown > 0) d = this.lastPath;
    else if (dt > 0 && !lost && env.camel > 0.02) {
      const { behind } = p;
      // Behind the story she walks at her own pace; else exactly as it says.
      if (behind > 0.01) d = this.lastPath + Math.sign(d - this.lastPath) * Math.min(Math.abs(d - this.lastPath), HURRY * dt);
      if (visitor && d !== this.lastPath && this.meets(d, visitor)) d = this.lastPath;
    }
    p.behind = Math.abs(env.camelPath - d);
    const yaw = CAMEL_ROUTE.at(d, this.xz);
    p.position.set(this.xz[0], terrainHeight(this.xz[0], this.xz[1]), this.xz[1]);
    p.yaw = yaw;
    p.visible = env.camel * this.shown;
    const delta = d - this.lastPath;
    this.jumped = Math.abs(delta) > 3;
    const v = dt > 0 && !this.jumped ? delta / dt : 0;
    p.speed = this.jumped ? 0 : damp(p.speed, v, 8, dt);
    this.lastPath = d;
    return p;
  }

  /** Whether a step to `d` would take her into the visitor, or up against them. */
  private meets(d: number, v: { x: number; z: number; r: number }): boolean {
    const now = this.gap(this.lastPath, v);
    const then = this.gap(d, v);
    return then < 0.3 && then < now - 1e-4;
  }

  /** Room between her, standing at `d`, and the visitor (m). */
  private gap(d: number, v: { x: number; z: number; r: number }): number {
    const yaw = CAMEL_ROUTE.at(d, this.xz);
    let least = Infinity;
    for (const [ahead, r] of SHE_CAMEL) {
      least = Math.min(least, Math.hypot(this.xz[0] + Math.sin(yaw) * ahead - v.x, this.xz[1] + Math.cos(yaw) * ahead - v.z) - r - v.r);
    }
    return least;
  }

  /** Re-evaluate without inferring speed (after a jump in the story). */
  snap(env: Readonly<EnvState>): CamelPose {
    this.lastPath = env.camelPath + 1e6;
    const p = this.update(env, 0);
    this.lastPath = env.camelPath;
    p.speed = 0;
    this.jumped = true;
    return p;
  }
}
