/**
 * Places the she-camel each frame from the environment: env.camelPath is the
 * distance along CAMEL_ROUTE, so her position and heading are a pure function
 * of the story's state (guided playback, free exploration and chapter jumps
 * agree). Her speed is the rate of change of that distance.
 */
import { Vector3 } from 'three';
import type { CamelPose, EnvState } from '../core/types';
import { damp } from '../core/math';
import { CAMEL_ROUTE } from './layout';
import { terrainHeight } from './terrainHeight';

export class CamelPoseSolver {
  readonly pose: CamelPose = { position: new Vector3(), yaw: 0, speed: 0, visible: 0 };
  /** True for one frame after a discontinuous jump (the rig re-plants her feet). */
  jumped = true;
  private lastPath = 0;
  private readonly xz: [number, number] = [0, 0];

  update(env: Readonly<EnvState>, dt: number): CamelPose {
    const d = env.camelPath;
    const yaw = CAMEL_ROUTE.at(d, this.xz);
    const p = this.pose;
    p.position.set(this.xz[0], terrainHeight(this.xz[0], this.xz[1]), this.xz[1]);
    p.yaw = yaw;
    p.visible = env.camel;
    const delta = d - this.lastPath;
    this.jumped = Math.abs(delta) > 3;
    const v = dt > 0 && !this.jumped ? delta / dt : 0;
    p.speed = this.jumped ? 0 : damp(p.speed, v, 8, dt);
    this.lastPath = d;
    return p;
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
