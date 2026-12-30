import * as THREE from 'three';
import { clamp01, easeInCubic, easeInOutCubic, easeOutCubic, smooth01 } from '../core/math';
import { CameraGuard, type Air, type Path } from '../controls/solid/guard';
import type { ICameraRig } from '../core/modules';
import type { CameraShot, Ease, FollowSubject, ShotFrame, ShotPoint } from '../core/types';

export interface CameraRigOptions {
  getFocus: (subject: FollowSubject, out: THREE.Vector3) => THREE.Vector3;
  getFrame: (frame: ShotFrame, out: THREE.Matrix4) => THREE.Matrix4;
  clampCamera: (pos: THREE.Vector3) => THREE.Vector3;
  /** What the camera must not get into. */
  air?: Air;
  /** Sets the ship and the fish where they will be in so many seconds; 0 brings them back. */
  foresee?: (seconds: number) => void;
}

const DEFAULT_FOV = 55;
/** Beyond this distance the rig cuts to the first shot instead of blending (m). */
const CUT_DISTANCE = 40;
/** The way round to the first shot may be this much longer than the straight one. */
const LONGER = { times: 1.6, metres: 8 };
/** Room kept around the camera, and what is left of it close to where it sets out (m). */
const ROOM = 0.4;
const TIGHT = 0.22;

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
 * blends smoothly from wherever the camera was: straight, or round what is in
 * between; where no open way leads there it cuts, behind the fade in which every
 * chapter begins. Shots may be expressed in a moving frame (the great fish, the
 * ship) so the camera travels with it — or stays inside it. With reduced motion, sweeping moves become gentle, nearly
 * static framings.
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
  private readonly frameM = new THREE.Matrix4();
  private readonly lookObj = new THREE.Object3D();
  private readonly followPos = new THREE.Vector3();
  private readonly followTarget = new THREE.Vector3();
  private followInit = false;
  private fov = DEFAULT_FOV;
  private captured = false;
  private lastShot: Prepared | null = null;
  /** The way to the first shot, to where it is at `wayEnd`. */
  private way: Path | null = null;
  private readonly wayEnd = new THREE.Vector3();
  private readonly guard: CameraGuard | null;

  constructor(private readonly opts: CameraRigOptions) {
    this.guard = opts.air ? new CameraGuard(opts.air, { room: ROOM }) : null;
  }

  get active(): boolean {
    return this._active;
  }

  private static v(p: ShotPoint): THREE.Vector3 {
    return new THREE.Vector3(p[0], p[1], p[2]);
  }

  play(shots: CameraShot[], opts: { blendIn?: number; startTime?: number } = {}): void {
    let t = 0;
    this.shots = shots.map((shot) => {
      const p: Prepared = { shot, start: t, end: t + shot.duration };
      t += shot.duration;
      if (shot.kind === 'path') {
        const pts = shot.points.map((q) => CameraRig.v(q));
        p.posCurve = new THREE.CatmullRomCurve3(pts.length > 1 ? pts : [pts[0], pts[0].clone()], false, 'centripetal');
        if (shot.targets !== 'ahead') {
          const tg = shot.targets.map((q) => CameraRig.v(q));
          p.targetCurve = new THREE.CatmullRomCurve3(tg.length > 1 ? tg : [tg[0], tg[0].clone()], false, 'centripetal');
        }
      } else if (shot.kind === 'static') {
        p.position = CameraRig.v(shot.position);
        p.target = CameraRig.v(shot.target);
      } else if (shot.kind === 'orbit') {
        p.center = CameraRig.v(shot.center);
      }
      return p;
    });
    this.total = t;
    this.time = opts.startTime ?? 0;
    this.blendIn = this.reducedMotion ? Math.min(0.8, opts.blendIn ?? 2) : (opts.blendIn ?? 2);
    this._active = this.shots.length > 0;
    this.captured = false;
    this.followInit = false;
    this.lastShot = null;
  }

  stop(): void {
    this._active = false;
    this.shots = [];
  }

  private evaluate(time: number, dt: number): void {
    const t = Math.min(time, Math.max(0, this.total - 1e-4));
    const p = this.shots.find((s) => t >= s.start && t < s.end) ?? this.shots[this.shots.length - 1];
    if (p !== this.lastShot) {
      // A cut to the next shot: nothing is carried over from the last one.
      this.followInit = false;
      this.lastShot = p;
      this.guard?.reset();
    }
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
    // Shots in a moving frame: transform both points into the world.
    if (shot.frame && shot.frame !== 'world' && shot.kind !== 'follow') {
      this.opts.getFrame(shot.frame, this.frameM);
      this.pos.applyMatrix4(this.frameM);
      this.target.applyMatrix4(this.frameM);
    }
    this.opts.clampCamera(this.pos);
  }

  /** The first shot as it will be `seconds` from now, with the ship and the fish where they will be then. */
  private ahead(seconds: number, dt: number): void {
    this.opts.foresee?.(seconds);
    this.evaluate(this.time + seconds, dt);
  }

  /** Brings everything back to this moment. */
  private back(): void {
    this.opts.foresee?.(0);
    this.followInit = false;
    this.evaluate(this.time, 0);
  }

  /** Whether one can fly along `way` while the first shot already goes on. */
  private flies(way: Path): boolean {
    const { guard } = this;
    if (!guard) return true;
    const from = this.fromPos.clone();
    const to = new THREE.Vector3();
    const n = 40;
    let open = guard.open(from.x, from.y, from.z, TIGHT);
    for (let i = 1; i <= n && open; i++) {
      this.ahead((this.blendIn * i) / n, this.blendIn / n);
      this.along(way, smooth01(i / n), to);
      open = guard.clear(from, to, Math.min(to.distanceTo(this.fromPos), to.distanceTo(this.pos)) < 1.5 ? TIGHT : ROOM);
      from.copy(to);
    }
    this.back();
    return open;
  }

  /** Where the camera is with `b` of the way to the first shot done. */
  private along(way: Path, b: number, out: THREE.Vector3): THREE.Vector3 {
    const p = way(b);
    return out.set(p.x + (this.pos.x - this.wayEnd.x) * b, p.y + (this.pos.y - this.wayEnd.y) * b, p.z + (this.pos.z - this.wayEnd.z) * b);
  }

  /** An open way from where the camera is to the first shot, straight if it can be; null where there is none worth flying. */
  private wayIn(): Path | null {
    const { fromPos, wayEnd } = this;
    // Far apart (another place, or inside / outside the fish): never fly through the world.
    if (fromPos.distanceTo(this.pos) > CUT_DISTANCE) return null;
    this.ahead(this.blendIn, 0);
    wayEnd.copy(this.pos);
    this.back();
    const from = fromPos.clone();
    const straight: Path = (t) => ({ x: from.x + (wayEnd.x - from.x) * t, y: from.y + (wayEnd.y - from.y) * t, z: from.z + (wayEnd.z - from.z) * t });
    if (this.flies(straight)) return straight;
    const round = this.guard?.route(from, wayEnd);
    if (!round) return null;
    let length = 0;
    let p = round(0);
    for (let i = 1; i <= 40; i++) {
      const q = round(i / 40);
      length += Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
      p = q;
    }
    const direct = from.distanceTo(wayEnd);
    return length <= Math.max(direct * LONGER.times, direct + LONGER.metres) && this.flies(round) ? round : null;
  }

  update(dt: number, camera: THREE.PerspectiveCamera): boolean {
    if (!this._active) return false;
    if (!this.captured) {
      this.fromPos.copy(camera.position);
      this.fromQuat.copy(camera.quaternion);
      this.fromFov = camera.fov;
      this.captured = true;
      this.evaluate(this.time, 0);
      this.way = this.blendIn > 0 ? this.wayIn() : null;
      if (!this.way) this.blendIn = 0;
      this.guard?.reset();
    }
    this.time += dt;
    this.evaluate(this.time, dt);
    this.lookObj.position.copy(this.pos);
    this.lookObj.lookAt(this.target);
    // Object3D.lookAt points +z at the target for non-cameras; flip to camera convention.
    this.lookObj.rotateY(Math.PI);
    const b = this.blendIn > 0 ? smooth01(this.time / this.blendIn) : 1;
    if (this.way && b < 1) this.along(this.way, b, camera.position);
    else camera.position.copy(this.pos);
    this.guard?.keep(camera.position, dt);
    camera.quaternion.copy(this.fromQuat).slerp(this.lookObj.quaternion, b);
    const fov = this.fromFov + (this.fov - this.fromFov) * b;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    return true;
  }
}
