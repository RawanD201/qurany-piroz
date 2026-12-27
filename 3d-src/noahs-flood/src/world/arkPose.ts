/**
 * Computes the ark's world pose from the environment state each frame.
 *
 *   - Horizontal position and heading follow ARK_PATH, parameterised by env.arkPath.
 *   - Height is max(ground under the keel, water level − draft + swell), so the
 *     ark sits on its terrace, lifts off naturally as the water rises, and
 *     settles onto the mountain ledge as the water recedes.
 *   - Pitch/roll come from sampling the shared wave model at bow/stern/sides.
 */
import { CatmullRomCurve3, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { ArkPose, EnvState } from '../core/types';
import { clamp01, damp, dampAngle } from '../core/math';
import { waveHeightAt } from '../env/waves';
import { ARK, ARK_PATH } from './layout';
import { terrainHeight } from './terrainHeight';

const KEEL_SAMPLES = 7;
const HALF_KEEL = ARK.length * 0.42;

export class ArkPoseSolver {
  readonly pose: ArkPose = {
    position: new Vector3(),
    yaw: 0,
    pitch: 0,
    roll: 0,
    grounded: true,
    floating: false,
    rampEnabled: false,
    matrix: new Matrix4(),
    inverse: new Matrix4(),
    velocity: new Vector3(),
  };

  private readonly curve: CatmullRomCurve3;
  private readonly tmpP = new Vector3();
  private readonly tmpT = new Vector3();
  private readonly prevPos = new Vector3();
  private readonly euler = new Euler(0, 0, 0, 'YXZ');
  private readonly quat = new Quaternion();
  private readonly scale = new Vector3(1, 1, 1);
  private initialised = false;

  constructor() {
    this.curve = new CatmullRomCurve3(
      ARK_PATH.map(([x, z]) => new Vector3(x, 0, z)),
      false,
      'centripetal',
    );
  }

  /** XZ position and heading on the path at u (0..1). Allocation-free. */
  pathPoint(u: number, outPos: Vector3): number {
    const t = clamp01(u);
    this.curve.getPointAt(t, outPos);
    // Finite-difference tangent (Curve.getTangentAt allocates per call).
    const t0 = Math.max(0, t - 0.002);
    const t1 = Math.min(1, t + 0.002);
    this.curve.getPointAt(t1, this.tmpT);
    const ax = this.tmpT.x;
    const az = this.tmpT.z;
    this.curve.getPointAt(t0, this.tmpT);
    return Math.atan2(ax - this.tmpT.x, az - this.tmpT.z);
  }

  /** Jump straight to the pose for `env` without smoothing (chapter jumps). */
  snap(env: Readonly<EnvState>, time: number): ArkPose {
    this.initialised = false;
    return this.update(env, time, 0, false);
  }

  update(env: Readonly<EnvState>, time: number, dt: number, reducedMotion: boolean): ArkPose {
    const pose = this.pose;
    const targetYaw = this.pathPoint(env.arkPath, this.tmpP);
    const x = this.tmpP.x;
    const z = this.tmpP.z;
    const fx = Math.sin(targetYaw);
    const fz = Math.cos(targetYaw);

    // Highest ground under the keel line.
    let ground = -Infinity;
    for (let i = 0; i < KEEL_SAMPLES; i++) {
      const s = (i / (KEEL_SAMPLES - 1)) * 2 - 1;
      const h = terrainHeight(x + fx * s * HALF_KEEL, z + fz * s * HALF_KEEL);
      if (h > ground) ground = h;
    }

    // Swell under the hull.
    const w = env.waves;
    const sx = Math.cos(targetYaw); // local +X in world
    const sz = -Math.sin(targetYaw);
    const lon = ARK.length * 0.4;
    const lat = ARK.beam * 0.45;
    const hBow = waveHeightAt(x + fx * lon, z + fz * lon, time, w);
    const hStern = waveHeightAt(x - fx * lon, z - fz * lon, time, w);
    const hPort = waveHeightAt(x + sx * lat, z + sz * lat, time, w);
    const hStar = waveHeightAt(x - sx * lat, z - sz * lat, time, w);
    const hMid = waveHeightAt(x, z, time, w);
    // A long hull averages out the short waves.
    const heave = (hBow + hStern + hPort + hStar + hMid * 2) / 6;
    const floatY = env.waterLevel - ARK.draft + heave;

    const y = Math.max(ground, floatY);
    const grounded = ground >= floatY - 0.05;

    const motion = reducedMotion ? 0.35 : 1;
    const targetPitch = grounded ? 0 : Math.atan2(hBow - hStern, lon * 2) * 0.8 * motion;
    const targetRoll = grounded ? 0 : Math.atan2(hPort - hStar, lat * 2) * 0.35 * motion;
    // Slow, gentle heading drift while afloat.
    const drift = grounded ? 0 : Math.sin(time * 0.045) * 0.05 * (0.3 + env.storm);

    if (!this.initialised || dt <= 0) {
      pose.yaw = targetYaw + drift;
      pose.pitch = targetPitch;
      pose.roll = targetRoll;
      this.prevPos.set(x, y, z);
      pose.velocity.set(0, 0, 0);
      this.initialised = true;
    } else {
      pose.yaw = dampAngle(pose.yaw, targetYaw + drift, 1.2, dt);
      pose.pitch = damp(pose.pitch, targetPitch, 1.6, dt);
      pose.roll = damp(pose.roll, targetRoll, 1.6, dt);
      this.prevPos.copy(pose.position);
    }

    pose.position.set(x, y, z);
    if (dt > 0) {
      pose.velocity.subVectors(pose.position, this.prevPos).divideScalar(dt);
    }
    pose.grounded = grounded;
    pose.floating = !grounded;
    pose.rampEnabled = grounded && env.arkBuild >= 0.99;

    // Pitch positive = bow up. With +Z forward, bow up is a negative rotation about +X.
    this.euler.set(-pose.pitch, pose.yaw, pose.roll, 'YXZ');
    this.quat.setFromEuler(this.euler);
    pose.matrix.compose(pose.position, this.quat, this.scale);
    pose.inverse.copy(pose.matrix).invert();
    return pose;
  }
}
