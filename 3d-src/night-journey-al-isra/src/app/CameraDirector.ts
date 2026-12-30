/**
 * Guided-mode camera: follows each chapter's camera keys (in world space or
 * relative to the symbolic light in its heading frame), comes to it from
 * wherever the camera currently is on a way that touches nothing, never dips
 * into the ground or anything that stands on it, and keeps the horizon level.
 * Between far-apart places it cuts, through a short darkening. Motion is slow;
 * reduced motion removes the gentle drift.
 */
import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { CameraKey, LightPose } from '../core/types';
import { clamp, clamp01, easeInOutSine, lerp, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { terrainHeight } from '../world/terrainHeight';
import { CameraGuard, type Air, type Path } from '../controls/solid/guard';

const DEFAULT_FOV = 55;
/** Room around the camera, more than its near plane reaches, and its height above the ground (m). */
const ROOM = 0.5;
const LOW = 1.4;
/** From farther away than this it does not fly to the next place, it cuts (m). */
const GLIDE = 90;

/** Cubic from b to c whose pace fits the time between the keys (ta < tb < tc < td), so that it does not overshoot. */
function glide(a: number, b: number, c: number, d: number, ta: number, tb: number, tc: number, td: number, s: number): number {
  const span = tc - tb;
  const mb = tc > ta ? ((c - a) / (tc - ta)) * span : 0;
  const mc = td > tb ? ((d - b) / (td - tb)) * span : 0;
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * b + (s3 - 2 * s2 + s) * mb + (3 * s2 - 2 * s3) * c + (s3 - s2) * mc;
}

const TAU = Math.PI * 2;

/** A small near plane on the ground, closer than anything can come, and a larger one high in the air (depth precision). */
export function nearPlane(height: number): number {
  return height < 2.6 ? 0.15 : clamp(height * 0.012, 0.25, 4);
}

/** Where the start screen looks from, circling above the houses of Makkah. */
export function attractPlace(time: number, reducedMotion: boolean, out: Vector3): Vector3 {
  const a = 2.2 + time * (reducedMotion ? 0.003 : 0.01);
  const x = Math.cos(a) * 190;
  const z = Math.sin(a) * 190;
  return out.set(x, Math.max(terrainHeight(x, z) + 26, 58), z);
}

export class CameraDirector {
  private keys: readonly CameraKey[] = [];
  private readonly pts: Vector3[] = [];
  private readonly aims: Vector3[] = [];
  /** Where each key looks: compass bearing and height above the horizon (radians). */
  private readonly yaws: number[] = [];
  private readonly pitches: number[] = [];
  private fresh = true;
  private seconds = 60;
  /** 1 = full picture, 0 = dark (around a cut). */
  shade = 1;
  private readonly tmpPos = new Vector3();
  private readonly tmpLook = new Vector3();
  private readonly blendPos = new Vector3();
  private readonly blendQuat = new Quaternion();
  private readonly targetQuat = new Quaternion();
  private blendFov = DEFAULT_FOV;
  private blendElapsed = 0;
  private blendDuration = 0;
  private blendPath: Path | null = null;
  private readonly blendEnd = new Vector3();
  /** The shot it was in: a new one begins with a cut. */
  private shot = 0;
  private readonly guard: CameraGuard;
  /** Smoothed light frame (the path's heading changes gently). */
  private readonly lightPos = new Vector3();
  private lightYaw = 0;
  private lightInit = false;

  constructor(private readonly camera: PerspectiveCamera, air: Air) {
    this.guard = new CameraGuard(air, { room: ROOM, low: LOW });
  }

  /** Whether the camera can glide from one point to another without touching anything. */
  open(from: Vector3, to: Vector3): boolean {
    const d = from.distanceTo(to);
    return d < 0.3 || (d < GLIDE && this.guard.route(from, to) !== null);
  }

  setKeys(keys: readonly CameraKey[], seconds: number): void {
    this.keys = [...keys].sort((a, b) => a.t - b.t);
    this.seconds = seconds;
    this.fresh = true;
    while (this.pts.length < this.keys.length) {
      this.pts.push(new Vector3());
      this.aims.push(new Vector3());
      this.yaws.push(0);
      this.pitches.push(0);
    }
  }

  /** Start blending from the camera's current pose into the path over `seconds`. */
  blendFromCurrent(seconds: number): void {
    this.blendPos.copy(this.camera.position);
    this.blendQuat.copy(this.camera.quaternion);
    this.blendFov = this.camera.fov;
    this.blendElapsed = 0;
    this.blendDuration = seconds;
    if (seconds <= 0) this.guard.reset();
  }

  /** Go straight to the path (behind a fade). */
  cut(): void {
    this.blendDuration = 0;
    this.guard.reset();
  }

  /** Snap the smoothed light frame (after a jump). */
  snapLight(light: Readonly<LightPose>): void {
    this.lightPos.copy(light.position);
    this.lightYaw = light.yaw;
    this.lightInit = true;
  }

  private resolve(v: Vector3, p: readonly [number, number, number], space: 'world' | 'light' | undefined): Vector3 {
    if (space !== 'light') return v.set(p[0], p[1], p[2]);
    const c = Math.cos(this.lightYaw);
    const s = Math.sin(this.lightYaw);
    const lp = this.lightPos;
    // Local +Z = travel direction, +X = to the left of travel (heading frame), +Y up.
    return v.set(lp.x + p[0] * c + p[2] * s, lp.y + p[1], lp.z - p[0] * s + p[2] * c);
  }

  /** Position the camera for normalised chapter time u. */
  update(u: number, light: Readonly<LightPose>, time: number, dt: number, reducedMotion: boolean): void {
    const keys = this.keys;
    if (keys.length === 0) return;
    if (!this.lightInit || dt <= 0) this.snapLight(light);
    else {
      const k = 1 - Math.exp(-dt * 6);
      this.lightPos.lerp(light.position, k);
      let d = light.yaw - this.lightYaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.lightYaw += d * (1 - Math.exp(-dt * 1.2));
    }
    const n = keys.length;
    // Looks are kept as bearings: turning from one to the next pans along the
    // horizon and never swings through the sky or the ground.
    for (let i = 0; i < n; i++) {
      const key = keys[i];
      const p = this.resolve(this.pts[i], key.pos, key.space);
      const l = this.tmpLook.copy(this.resolve(this.aims[i], key.look, key.lookSpace ?? key.space)).sub(p).normalize();
      const near = this.fresh ? (i > 0 ? this.yaws[i - 1] : 0) : this.yaws[i];
      const yaw = Math.atan2(l.x, l.z);
      this.yaws[i] = yaw + Math.round((near - yaw) / TAU) * TAU;
      this.pitches[i] = Math.asin(Math.max(-1, Math.min(1, l.y)));
    }
    this.fresh = false;

    // Keys between two cuts belong together.
    const whole = clamp01(u);
    let first = 0;
    let last = n - 1;
    this.shade = 1;
    for (let k = 1; k < n; k++) {
      if (!keys[k].cut) continue;
      this.shade = Math.min(this.shade, smoothstep(0.08, 0.7, Math.abs(whole - keys[k].t) * this.seconds));
      if (whole >= keys[k].t) first = k;
      else {
        last = k - 1;
        break;
      }
    }
    // Each shot eases in and out a little.
    const from = keys[first].t;
    const to = Math.max(from + 1e-4, last < n - 1 ? keys[last + 1].t : keys[last].t);
    const part = clamp01((whole - from) / (to - from));
    const x = from + (to - from) * lerp(part, easeInOutSine(part), first === 0 && last === n - 1 ? 0.5 : 0.25);
    let i = first;
    while (i < last - 1 && x > keys[i + 1].t) i++;
    const c = Math.min(i + 1, last);
    const a = Math.max(first, i - 1);
    const d = Math.min(last, c + 1);
    const span = keys[c].t - keys[i].t;
    const s = span > 0 ? clamp01((x - keys[i].t) / span) : 0;
    const P = this.pts;
    const [ta, tb, tc, td] = [keys[a].t, keys[i].t, keys[c].t, keys[d].t];
    const mix = (va: number, vb: number, vc: number, vd: number): number => (span > 0 ? glide(va, vb, vc, vd, ta, tb, tc, td, s) : vb);
    this.tmpPos.set(mix(P[a].x, P[i].x, P[c].x, P[d].x), mix(P[a].y, P[i].y, P[c].y, P[d].y), mix(P[a].z, P[i].z, P[c].z, P[d].z));
    let yaw = mix(this.yaws[a], this.yaws[i], this.yaws[c], this.yaws[d]);
    let pitch = mix(this.pitches[a], this.pitches[i], this.pitches[c], this.pitches[d]);
    // Moving past one thing: keep it where it belongs in the picture.
    const A = this.aims;
    if (span > 0 && A[i].distanceTo(A[c]) < 0.4 * Math.min(A[i].distanceTo(P[i]), A[c].distanceTo(P[c]))) {
      const hold = smoothstep(0, 0.3, s) * smoothstep(0, 0.3, 1 - s);
      const l = this.tmpLook.lerpVectors(A[i], A[c], s).sub(this.tmpPos).normalize();
      const off = Math.atan2(l.x, l.z) - yaw;
      yaw += Math.atan2(Math.sin(off), Math.cos(off)) * hold;
      pitch += (Math.asin(Math.max(-1, Math.min(1, l.y))) - pitch) * hold;
    }
    let fov = lerp(keys[i].fov ?? DEFAULT_FOV, keys[c].fov ?? DEFAULT_FOV, easeInOutSine(s));
    // Tall, narrow screens see a little more above and below, so that they do not lose the sides.
    fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * MathUtils.clamp(1.05 / this.camera.aspect, 1, 1.5)));
    const flat = Math.cos(pitch);
    this.tmpLook.set(Math.sin(yaw) * flat, Math.sin(pitch), Math.cos(yaw) * flat).multiplyScalar(40).add(this.tmpPos);

    // A very gentle drift (none with reduced motion).
    if (!reducedMotion) {
      const amp = 0.12;
      this.tmpPos.x += worldNoise.noise(time * 0.09, 3.1) * amp;
      this.tmpPos.y += worldNoise.noise(time * 0.08, 7.7) * amp * 0.6;
      this.tmpLook.x += worldNoise.noise(time * 0.05, 1.3) * amp * 1.5;
      this.tmpLook.y += worldNoise.noise(time * 0.06, 5.9) * amp * 0.8;
    }
    const cam = this.camera;
    if (first !== this.shot) {
      this.guard.reset();
      // A glide that is under way ends with the shot it led into.
      if (this.blendElapsed > 0) this.blendDuration = 0;
    }
    this.shot = first;
    if (this.blendDuration > 0 && this.blendElapsed === 0) {
      this.blendEnd.copy(this.tmpPos);
      this.blendPath = this.open(this.blendPos, this.tmpPos) ? this.guard.route(this.blendPos, this.tmpPos) : null;
      if (!this.blendPath) this.cut();
    }
    cam.position.copy(this.tmpPos);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.tmpLook);

    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      this.targetQuat.copy(cam.quaternion);
      // The way found, moved along with where it leads.
      const p = this.blendPath!(t);
      cam.position.set(p.x, p.y, p.z).addScaledVector(this.tmpLook.subVectors(this.tmpPos, this.blendEnd), t);
      cam.quaternion.slerpQuaternions(this.blendQuat, this.targetQuat, t);
      fov = lerp(this.blendFov, fov, t);
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }

    this.guard.keep(cam.position, dt);

    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = MathUtils.clamp(fov, 20, 80);
      cam.updateProjectionMatrix();
    }
  }
}
