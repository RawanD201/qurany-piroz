import * as THREE from 'three';
import { clamp01, easeInCubic, easeInOutCubic, easeOutCubic, smooth01 } from '../core/math';
import type { Path } from '../controls/solid/guard';
import type { ICameraRig } from '../core/modules';
import type { CameraShot, Ease, ShotPoint } from '../core/types';

export interface CameraRigOptions {
  groundHeight: (x: number, z: number) => number;
  getFocus: (subject: 'crowd' | 'pursuers', out: THREE.Vector3) => THREE.Vector3;
  /** An open way through the air from one view to the next; null where there is none, and the view cuts. */
  way?: (from: THREE.Vector3, to: THREE.Vector3) => Path | null;
}

const DEFAULT_FOV = 55;

/** The shots are composed for a wide screen; an upright one sees more above and below, so that less is lost at the sides. */
function fovFor(fov: number, aspect: number): number {
  const wider = Math.min(1.8, Math.max(1, Math.pow(1.3 / aspect, 0.55)));
  if (wider === 1) return fov;
  return Math.min(96, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * wider) * 180) / Math.PI);
}

/** Metres the camera may glide when it leaves one view for another. */
const MAX_GLIDE = 700;

function ease(kind: Ease | undefined, t: number): number {
  switch (kind ?? 'inOut') {
    case 'linear':
      return clamp01(t);
    case 'in':
      return easeInCubic(t);
    case 'out':
      return easeOutCubic(t);
    default:
      return easeInOutCubic(t);
  }
}

interface Prepared {
  shot: CameraShot;
  start: number;
  end: number;
  posCurve?: THREE.CatmullRomCurve3;
  targetCurve?: THREE.CatmullRomCurve3;
  position?: THREE.Vector3;
  target?: THREE.Vector3;
  center?: THREE.Vector3;
}

/**
 * Plays scripted camera shots (static, path, orbit, follow) back to back and
 * blends smoothly from wherever the camera was. With reduced motion, sweeping
 * moves are replaced by gentle, nearly static framings.
 */
export class CameraRig implements ICameraRig {
  reducedMotion = false;
  private shots: Prepared[] = [];
  private time = 0;
  private total = 0;
  private blendIn = 2;
  private _active = false;
  private readonly fromPos = new THREE.Vector3();
  private readonly fromQuat = new THREE.Quaternion();
  private fromFov = DEFAULT_FOV;
  private readonly pos = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();
  private readonly lookObj = new THREE.Object3D();
  private readonly followPos = new THREE.Vector3();
  private readonly followTarget = new THREE.Vector3();
  private followInit = false;
  private fov = DEFAULT_FOV;
  private captured = false;
  /** The glide from the view before, and where it ends. */
  private glide: Path | null = null;
  private readonly glideTo = new THREE.Vector3();

  constructor(private readonly opts: CameraRigOptions) {}

  get active(): boolean {
    return this._active;
  }

  private resolve(p: ShotPoint, out = new THREE.Vector3()): THREE.Vector3 {
    const [x, y, z] = p;
    const yy = typeof y === 'number' ? y : this.opts.groundHeight(x, z) + y.ground;
    return out.set(x, yy, z);
  }

  play(shots: CameraShot[], opts: { blendIn?: number; startTime?: number } = {}): void {
    let t = 0;
    this.shots = shots.map((shot) => {
      const p: Prepared = { shot, start: t, end: t + shot.duration };
      t += shot.duration;
      if (shot.kind === 'path') {
        const pts = shot.points.map((q) => this.resolve(q));
        p.posCurve = new THREE.CatmullRomCurve3(pts.length > 1 ? pts : [pts[0], pts[0].clone()], false, 'centripetal');
        if (shot.targets !== 'ahead') {
          const tg = shot.targets.map((q) => this.resolve(q));
          p.targetCurve = new THREE.CatmullRomCurve3(tg.length > 1 ? tg : [tg[0], tg[0].clone()], false, 'centripetal');
        }
      } else if (shot.kind === 'static') {
        p.position = this.resolve(shot.position);
        p.target = this.resolve(shot.target);
      } else if (shot.kind === 'orbit') {
        p.center = this.resolve(shot.center);
      }
      return p;
    });
    this.total = t;
    this.time = opts.startTime ?? 0;
    this.blendIn = this.reducedMotion ? Math.min(0.8, opts.blendIn ?? 2) : (opts.blendIn ?? 2);
    this._active = this.shots.length > 0;
    this.captured = false;
    this.followInit = false;
  }

  stop(): void {
    this._active = false;
    this.shots = [];
  }

  private evaluate(time: number, dt: number): void {
    const t = Math.min(time, Math.max(0, this.total - 1e-4));
    const p = this.shots.find((s) => t >= s.start && t < s.end) ?? this.shots[this.shots.length - 1];
    const shot = p.shot;
    const local = shot.duration > 0 ? clamp01((t - p.start) / shot.duration) : 1;
    this.fov = shot.fov ?? DEFAULT_FOV;
    const rm = this.reducedMotion;
    switch (shot.kind) {
      case 'static':
        this.pos.copy(p.position as THREE.Vector3);
        this.target.copy(p.target as THREE.Vector3);
        break;
      case 'path': {
        // Reduced motion: hold a framing near the end of the move instead of sweeping.
        const u = rm ? 0.85 + 0.15 * local : ease(shot.ease, local);
        const curve = p.posCurve as THREE.CatmullRomCurve3;
        curve.getPoint(u, this.pos);
        if (p.targetCurve) {
          p.targetCurve.getPoint(u, this.target);
        } else {
          curve.getPoint(Math.min(1, u + 0.02), this.tmp);
          this.target.copy(this.tmp).sub(this.pos).normalize().multiplyScalar(50).add(this.pos);
          this.target.y = this.pos.y + (this.tmp.y - this.pos.y) * 0.5;
        }
        break;
      }
      case 'orbit': {
        const u = rm ? 0.5 : ease(shot.ease, local);
        const deg = shot.fromDeg + (shot.toDeg - shot.fromDeg) * u;
        const a = (deg * Math.PI) / 180;
        const c = p.center as THREE.Vector3;
        this.pos.set(c.x + Math.cos(a) * shot.radius, c.y + shot.height, c.z - Math.sin(a) * shot.radius);
        this.target.copy(c);
        break;
      }
      case 'follow': {
        this.opts.getFocus(shot.subject, this.tmp);
        const [ox, oy, oz] = shot.offset;
        const [lx, ly, lz] = shot.lookOffset ?? [0, 0, 0];
        const wantPos = new THREE.Vector3(this.tmp.x + ox, this.tmp.y + oy, this.tmp.z + oz);
        const wantTarget = new THREE.Vector3(this.tmp.x + lx, this.tmp.y + ly, this.tmp.z + lz);
        const ground = this.opts.groundHeight(wantPos.x, wantPos.z) + 1.2;
        if (wantPos.y < ground) wantPos.y = ground;
        if (!this.followInit) {
          this.followPos.copy(wantPos);
          this.followTarget.copy(wantTarget);
          this.followInit = true;
        }
        const k = 1 - Math.exp(-(rm ? 0.8 : 1.6) * dt);
        this.followPos.lerp(wantPos, k);
        this.followTarget.lerp(wantTarget, k);
        this.pos.copy(this.followPos);
        this.target.copy(this.followTarget);
        break;
      }
    }
    // Never put the camera inside the ground.
    const g = this.opts.groundHeight(this.pos.x, this.pos.z) + 0.8;
    if (this.pos.y < g) this.pos.y = g;
  }

  update(dt: number, camera: THREE.PerspectiveCamera): boolean {
    if (!this._active) return false;
    if (!this.captured) {
      this.fromPos.copy(camera.position);
      this.fromQuat.copy(camera.quaternion);
      this.fromFov = camera.fov;
      this.captured = true;
      this.glide = null;
      if (this.blendIn > 0 && this.opts.way) {
        // Led around whatever stands between the two; and where the shot will be by then.
        this.evaluate(this.time + this.blendIn, 0);
        this.followInit = false;
        this.glideTo.copy(this.pos);
        if (this.fromPos.distanceTo(this.pos) <= MAX_GLIDE) this.glide = this.opts.way(this.fromPos, this.glideTo);
        if (!this.glide) this.blendIn = 0;
      }
    }
    this.time += dt;
    this.evaluate(this.time, dt);
    this.lookObj.position.copy(this.pos);
    this.lookObj.lookAt(this.target);
    // Object3D.lookAt points +z at the target for non-cameras; flip to camera convention.
    this.lookObj.rotateY(Math.PI);
    // From one place to another far away the view cuts: a glide would run through the hills.
    if (this.blendIn > 0 && this.fromPos.distanceTo(this.pos) > MAX_GLIDE) this.blendIn = 0;
    const b = this.blendIn > 0 ? smooth01(this.time / this.blendIn) : 1;
    if (this.glide && b < 1) {
      const p = this.glide(b);
      camera.position.set(p.x, p.y, p.z).addScaledVector(this.pos.sub(this.glideTo), b);
    } else camera.position.copy(this.fromPos).lerp(this.pos, b);
    camera.quaternion.copy(this.fromQuat).slerp(this.lookObj.quaternion, b);
    const fov = this.fromFov + (fovFor(this.fov, camera.aspect) - this.fromFov) * b;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    return true;
  }
}
