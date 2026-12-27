/**
 * Guided-mode camera: follows each chapter's camera keys (world or ark space),
 * blends smoothly from wherever the camera currently is, and never dips into
 * terrain or water. Camera roll is always zero (the horizon stays level even
 * when the ark pitches), which keeps motion comfortable.
 */
import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { ArkPose, CameraKey, ChapterDef, EnvState } from '../core/types';
import { clamp01, easeInOutSine, lerp } from '../core/math';
import { worldNoise } from '../core/noise';
import { waveHeightAt } from '../env/waves';
import { seenHeight } from '../world/terrainHeight';
import { ARK } from '../world/layout';

const DEFAULT_FOV = 55;

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export class CameraDirector {
  /** True when the current camera position is defined relative to the ark. */
  onArk = false;

  private keys: readonly CameraKey[] = [];
  private readonly pts: Vector3[] = [];
  /** Where each key looks, as compass bearing and height above the horizon (radians). */
  private readonly yaws: number[] = [];
  private readonly pitches: number[] = [];
  /** The bearings were just set, not carried over from the last frame. */
  private fresh = true;
  private readonly tmpPos = new Vector3();
  private readonly tmpLook = new Vector3();
  private readonly tmpLocal = new Vector3();
  private readonly blendPos = new Vector3();
  private readonly blendQuat = new Quaternion();
  private readonly targetQuat = new Quaternion();
  private blendFov = DEFAULT_FOV;
  private blendElapsed = 0;
  private blendDuration = 0;

  constructor(private readonly camera: PerspectiveCamera) {}

  setChapter(def: ChapterDef): void {
    this.keys = [...def.camera].sort((a, b) => a.t - b.t);
    while (this.pts.length < this.keys.length) {
      this.pts.push(new Vector3());
      this.yaws.push(0);
      this.pitches.push(0);
    }
    this.fresh = true;
  }

  /** Go straight to the path (behind a fade). */
  cut(): void {
    this.blendDuration = 0;
  }

  /** Start blending from the camera's current pose into the path over `seconds`. */
  blendFromCurrent(seconds: number): void {
    this.blendPos.copy(this.camera.position);
    this.blendQuat.copy(this.camera.quaternion);
    this.blendFov = this.camera.fov;
    this.blendElapsed = 0;
    this.blendDuration = seconds;
  }

  /**
   * Position the camera for normalised chapter time u.
   * `time` is the animation clock (for subtle handheld motion).
   */
  update(u: number, ark: Readonly<ArkPose>, env: Readonly<EnvState>, time: number, dt: number, reducedMotion: boolean): void {
    const keys = this.keys;
    if (keys.length === 0) return;
    const n = keys.length;

    // Resolve every key into world space for this frame (the ark moves). Looks are
    // kept as bearings: turning from one to the next pans along the horizon, however
    // far apart the targets are, and never swings through the sky or the sea.
    for (let i = 0; i < n; i++) {
      const k = keys[i];
      const p = this.pts[i].set(k.pos[0], k.pos[1], k.pos[2]);
      if (k.space === 'ark') p.applyMatrix4(ark.matrix);
      const l = this.tmpLook.set(k.look[0], k.look[1], k.look[2]);
      if ((k.lookSpace ?? k.space) === 'ark') l.applyMatrix4(ark.matrix);
      l.sub(p).normalize();
      // Turn the short way round; once chosen, keep to that side as the ark moves.
      const near = this.fresh ? (i > 0 ? this.yaws[i - 1] : 0) : this.yaws[i];
      const yaw = Math.atan2(l.x, l.z);
      this.yaws[i] = yaw + Math.round((near - yaw) / (2 * Math.PI)) * 2 * Math.PI;
      this.pitches[i] = Math.asin(Math.max(-1, Math.min(1, l.y)));
    }
    this.fresh = false;

    // Gentle global easing so chapters start and end softly.
    const x = lerp(clamp01(u), easeInOutSine(u), 0.5);
    let i = 0;
    while (i < n - 2 && x > keys[i + 1].t) i++;
    let s = 0;
    let yaw = this.yaws[0];
    let pitch = this.pitches[0];
    let fov = keys[0].fov ?? DEFAULT_FOV;
    if (n === 1 || x <= keys[0].t) {
      this.tmpPos.copy(this.pts[0]);
      i = 0;
    } else if (x >= keys[n - 1].t) {
      this.tmpPos.copy(this.pts[n - 1]);
      yaw = this.yaws[n - 1];
      pitch = this.pitches[n - 1];
      fov = keys[n - 1].fov ?? DEFAULT_FOV;
      i = n - 1;
    } else {
      const span = keys[i + 1].t - keys[i].t;
      s = span > 0 ? (x - keys[i].t) / span : 1;
      const a = Math.max(0, i - 1);
      const b = i;
      const c = i + 1;
      const d = Math.min(n - 1, i + 2);
      const P = this.pts;
      const Y = this.yaws;
      const H = this.pitches;
      this.tmpPos.set(
        catmullRom(P[a].x, P[b].x, P[c].x, P[d].x, s),
        catmullRom(P[a].y, P[b].y, P[c].y, P[d].y, s),
        catmullRom(P[a].z, P[b].z, P[c].z, P[d].z, s),
      );
      yaw = catmullRom(Y[a], Y[b], Y[c], Y[d], s);
      pitch = catmullRom(H[a], H[b], H[c], H[d], s);
      fov = lerp(keys[b].fov ?? DEFAULT_FOV, keys[c].fov ?? DEFAULT_FOV, easeInOutSine(s));
    }
    const nearest = s < 0.5 ? keys[Math.min(i, n - 1)] : keys[Math.min(i + 1, n - 1)];
    this.onArk = nearest.space === 'ark';

    // Direction → a look-at point a fixed distance ahead.
    this.tmpLook.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(20).add(this.tmpPos);

    // Subtle handheld drift (disabled for reduced motion).
    if (!reducedMotion) {
      const amp = 0.12 + env.storm * 0.18;
      this.tmpPos.x += worldNoise.noise(time * 0.13, 3.1) * amp;
      this.tmpPos.y += worldNoise.noise(time * 0.11, 7.7) * amp * 0.6;
      this.tmpLook.x += worldNoise.noise(time * 0.07, 1.3) * amp * 1.2;
      this.tmpLook.y += worldNoise.noise(time * 0.09, 5.9) * amp * 0.6;
    }

    this.keepClear(this.tmpPos, ark, env, time);

    const cam = this.camera;
    cam.position.copy(this.tmpPos);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.tmpLook);

    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      this.targetQuat.copy(cam.quaternion);
      cam.position.lerpVectors(this.blendPos, this.tmpPos, t);
      cam.quaternion.slerpQuaternions(this.blendQuat, this.targetQuat, t);
      fov = lerp(this.blendFov, fov, t);
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }

    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = MathUtils.clamp(fov, 25, 80);
      cam.updateProjectionMatrix();
    }
  }

  /** Keep the camera above terrain and the water surface (unless it is on/in the ark). */
  private keepClear(p: Vector3, ark: Readonly<ArkPose>, env: Readonly<EnvState>, time: number): void {
    // Over the hull's footprint the deck protects the camera.
    const local = this.tmpLocal.copy(p).applyMatrix4(ark.inverse);
    const onHull =
      env.arkBuild > 0.9 && local.y > 0 && Math.abs(local.x) < ARK.beam / 2 + 0.5 && Math.abs(local.z) < ARK.length / 2;
    if (onHull) return;
    const ground = seenHeight(p.x, p.z, env) + 1.4;
    const water = env.waterLevel + waveHeightAt(p.x, p.z, time, env.waves) + 1.2;
    const floor = Math.max(ground, water);
    if (p.y < floor) p.y = floor;
  }
}
