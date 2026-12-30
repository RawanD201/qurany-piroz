/**
 * Guided-mode camera: follows each chapter's camera keys (in world space or
 * relative to the she-camel, in her heading frame), blends smoothly from wherever
 * the camera currently is, and never goes through the ground, the rock, a thing or a
 * figure: a blend takes an open way, and a CameraGuard looks after every frame.
 * The horizon always stays level.
 */
import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import type { CameraKey, CamelPose } from '../core/types';
import { clamp01, easeInOutSine, lerp } from '../core/math';
import { worldNoise } from '../core/noise';
import { CameraGuard, type Air, type Path } from '../controls/solid/guard';
import { terrainHeight } from '../world/terrainHeight';
import { drawnAngle, type MassifShape } from '../world/rock/massifShape';

const DEFAULT_FOV = 55;

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export class CameraDirector {
  private keys: readonly CameraKey[] = [];
  /** The keys as they were given. */
  path: readonly CameraKey[] = [];
  private readonly pts: Vector3[] = [];
  private readonly looks: Vector3[] = [];
  private readonly tmpPos = new Vector3();
  private readonly tmpLook = new Vector3();
  private readonly blendPos = new Vector3();
  private readonly blendQuat = new Quaternion();
  private readonly targetQuat = new Quaternion();
  private blendFov = DEFAULT_FOV;
  private blendElapsed = 0;
  private blendDuration = 0;
  /** Where the blend was to end when it began, and the open way there. */
  private readonly goal = new Vector3();
  private way: Path | null = null;
  /** No open way: the camera waits where it is until `cut`. */
  private waiting = false;
  private guard: CameraGuard | null = null;

  constructor(private readonly camera: PerspectiveCamera, private readonly rocks: readonly MassifShape[]) {}

  /** What the camera has to keep out of, once the world is built. */
  watch(air: Air): void {
    this.guard = new CameraGuard(air, { room: 0.45 });
  }

  setKeys(keys: readonly CameraKey[]): void {
    this.path = keys;
    this.keys = [...keys].sort((a, b) => a.t - b.t);
    while (this.pts.length < this.keys.length) {
      this.pts.push(new Vector3());
      this.looks.push(new Vector3());
    }
  }

  /**
   * Start blending from the camera's current pose into the path over `seconds`; `u`: the
   * chapter time it starts at. False where no open way leads there: the camera then stays
   * where it is until `cut` is called, behind a fade.
   */
  blendFromCurrent(seconds: number, camel: Readonly<CamelPose>, u = 0): boolean {
    this.blendPos.copy(this.camera.position);
    this.blendQuat.copy(this.camera.quaternion);
    this.blendFov = this.camera.fov;
    this.blendElapsed = 0;
    this.blendDuration = seconds;
    this.waiting = false;
    this.way = null;
    if (!this.guard || seconds <= 0 || !this.keys.length) return true;
    this.pose(u, camel);
    this.keepClear(this.tmpPos);
    this.goal.copy(this.tmpPos);
    this.way = this.guard.route(this.blendPos.clone(), this.goal.clone());
    this.waiting = !this.way;
    return !this.waiting;
  }

  /** Straight to the path, without a blend. */
  cut(): void {
    this.blendDuration = 0;
    this.waiting = false;
    this.way = null;
    this.guard?.reset();
  }

  private resolve(v: Vector3, p: readonly [number, number, number], space: 'world' | 'camel' | undefined, camel: Readonly<CamelPose>): Vector3 {
    if (space !== 'camel') return v.set(p[0], p[1], p[2]);
    const c = Math.cos(camel.yaw);
    const s = Math.sin(camel.yaw);
    const cp = camel.position;
    return v.set(cp.x + p[0] * c + p[2] * s, cp.y + p[1], cp.z - p[0] * s + p[2] * c);
  }

  /** Works out the path's position (tmpPos) and the point looked at (tmpLook) for chapter time u; returns the field of view. */
  private pose(u: number, camel: Readonly<CamelPose>): number {
    const keys = this.keys;
    const n = keys.length;
    // Looks are interpolated as unit view directions, which keeps motion smooth
    // even when neighbouring targets are at very different distances.
    for (let i = 0; i < n; i++) {
      const k = keys[i];
      const p = this.resolve(this.pts[i], k.pos, k.space, camel);
      this.resolve(this.looks[i], k.look, k.lookSpace ?? k.space, camel).sub(p).normalize();
    }

    const x = lerp(clamp01(u), easeInOutSine(u), 0.5);
    let i = 0;
    while (i < n - 2 && x > keys[i + 1].t) i++;
    let fov = keys[0].fov ?? DEFAULT_FOV;
    if (n === 1 || x <= keys[0].t) {
      this.tmpPos.copy(this.pts[0]);
      this.tmpLook.copy(this.looks[0]);
    } else if (x >= keys[n - 1].t) {
      this.tmpPos.copy(this.pts[n - 1]);
      this.tmpLook.copy(this.looks[n - 1]);
      fov = keys[n - 1].fov ?? DEFAULT_FOV;
    } else {
      const span = keys[i + 1].t - keys[i].t;
      const s = span > 0 ? (x - keys[i].t) / span : 1;
      const a = Math.max(0, i - 1);
      const b = i;
      const c = i + 1;
      const d = Math.min(n - 1, i + 2);
      const P = this.pts;
      const L = this.looks;
      this.tmpPos.set(
        catmullRom(P[a].x, P[b].x, P[c].x, P[d].x, s),
        catmullRom(P[a].y, P[b].y, P[c].y, P[d].y, s),
        catmullRom(P[a].z, P[b].z, P[c].z, P[d].z, s),
      );
      this.tmpLook.set(
        catmullRom(L[a].x, L[b].x, L[c].x, L[d].x, s),
        catmullRom(L[a].y, L[b].y, L[c].y, L[d].y, s),
        catmullRom(L[a].z, L[b].z, L[c].z, L[d].z, s),
      );
      fov = lerp(keys[b].fov ?? DEFAULT_FOV, keys[c].fov ?? DEFAULT_FOV, easeInOutSine(s));
    }
    this.tmpLook.normalize().multiplyScalar(20).add(this.tmpPos);
    return fov;
  }

  /** Position the camera for normalised chapter time u. */
  update(u: number, camel: Readonly<CamelPose>, time: number, dt: number, reducedMotion: boolean): void {
    if (this.keys.length === 0 || this.waiting) return;
    let fov = this.pose(u, camel);

    // Subtle handheld drift (disabled for reduced motion).
    if (!reducedMotion) {
      const amp = 0.1;
      this.tmpPos.x += worldNoise.noise(time * 0.13, 3.1) * amp;
      this.tmpPos.y += worldNoise.noise(time * 0.11, 7.7) * amp * 0.6;
      this.tmpLook.x += worldNoise.noise(time * 0.07, 1.3) * amp * 1.2;
      this.tmpLook.y += worldNoise.noise(time * 0.09, 5.9) * amp * 0.6;
    }
    this.keepClear(this.tmpPos);

    const cam = this.camera;
    cam.position.copy(this.tmpPos);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.tmpLook);

    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      this.targetQuat.copy(cam.quaternion);
      if (this.way) {
        const p = this.way(t);
        cam.position.set(p.x, p.y, p.z).addScaledVector(this.tmpPos.sub(this.goal), t);
      } else cam.position.lerpVectors(this.blendPos, this.tmpPos, t);
      cam.quaternion.slerpQuaternions(this.blendQuat, this.targetQuat, t);
      fov = lerp(this.blendFov, fov, t);
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }
    this.guard?.keep(cam.position, dt);

    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = MathUtils.clamp(fov, 25, 80);
      cam.updateProjectionMatrix();
    }
  }

  /** Keep the camera above the ground and outside the rock. */
  private keepClear(p: Vector3): void {
    const floor = terrainHeight(p.x, p.z) + 1.3;
    if (p.y < floor) p.y = floor;
    for (const s of this.rocks) {
      const dx = p.x - s.cx;
      const dz = p.z - s.cz;
      if (dx * dx + dz * dz > (s.maxRadius + 2) ** 2) continue;
      const d = Math.hypot(dx, dz);
      const th = drawnAngle(Math.atan2(dz, dx));
      const r = s.heightProfileRadius(th, p.y) + 1.5;
      if (p.y < s.topHeight(th, Math.min(1, d / Math.max(1, r))) + 2 && d < r) {
        const k = r / Math.max(d, 1e-3);
        p.x = s.cx + dx * k;
        p.z = s.cz + dz * k;
      }
    }
  }
}
