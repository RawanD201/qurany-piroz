/**
 * The symbolic path of light from al-Masjid al-Haram to al-Masjid al-Aqsa, and
 * the pose of the light derived from the environment.
 *
 * The path rises quietly from al-Hijr beside the Kaaba, climbs above the
 * mountains of Makkah, crosses the compressed country to the north at a height
 * that clears every ridge, and comes down onto the sanctuary platform in
 * Jerusalem. It is a smooth centripetal Catmull-Rom curve, re-sampled by arc
 * length so that env.lightPath (0..1) moves at an even pace.
 */
import { Vector3 } from 'three';
import type { EnvState, LightPose } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { LANDING, LIGHT_START, PLATFORM, ROUTE_DIR, ROUTE_LENGTH, platformToWorld, routePoint } from './layout';
import { terrainHeight } from './terrainHeight';

/** Height of the light's centre above the ground when it stands. */
export const LIGHT_STAND = 1.05;
/** How high the light rises above the platform at the end of the ascent (symbolic). */
export const ASCENT_HEIGHT = 1700;

/** Highest ground within `radius` of (x, z) (coarse sampling). */
function maxGround(x: number, z: number, radius: number): number {
  let m = -Infinity;
  for (let r = 0; r <= radius; r += radius / 3) {
    const n = r === 0 ? 1 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      m = Math.max(m, terrainHeight(x + Math.cos(a) * r, z + Math.sin(a) * r));
    }
  }
  return m;
}

function controlPoints(): Vector3[] {
  const pts: Vector3[] = [];
  const s = LIGHT_START;
  const ground0 = terrainHeight(s.x, s.z);
  pts.push(new Vector3(s.x, ground0 + LIGHT_STAND, s.z));
  pts.push(new Vector3(s.x, ground0 + 16, s.z));
  pts.push(new Vector3(s.x + ROUTE_DIR.x * 20, ground0 + 70, s.z + ROUTE_DIR.z * 20));
  // Across the land: one calm arc that clears every ridge by a wide margin, low enough
  // for the towns below to be seen, with only a gentle sway from side to side.
  const along: number[] = [];
  for (let a = 900; a <= 10900; a += 1000) along.push(a);
  const xz = along.map((a) => routePoint(a, 110 * Math.sin((a / 12000) * Math.PI) * Math.sin(a / 1900) + 60 * smoothstep(1500, 3200, a) * (1 - smoothstep(3600, 5600, a))));
  const need = xz.map(([x, z], i) => maxGround(x, z, 520) + (i === 0 ? 150 : 205));
  // A smooth cover over all of them: raised wherever the ground asks for more.
  let ys = need.slice();
  for (let pass = 0; pass < 14; pass++) {
    ys = ys.map((y, i) => Math.max(need[i], (ys[Math.max(0, i - 1)] + 2 * y + ys[Math.min(ys.length - 1, i + 1)]) / 4));
  }
  xz.forEach(([x, z], i) => pts.push(new Vector3(x, ys[i], z)));
  const [lx, lz] = platformToWorld(LANDING.u, LANDING.v);
  const [ax, az] = routePoint(ROUTE_LENGTH - 480, 30);
  pts.push(new Vector3(ax, PLATFORM.y + 185, az));
  pts.push(new Vector3(lx - ROUTE_DIR.x * 30, PLATFORM.y + 70, lz - ROUTE_DIR.z * 30));
  pts.push(new Vector3(lx, PLATFORM.y + 15, lz));
  pts.push(new Vector3(lx, PLATFORM.y + LIGHT_STAND, lz));
  return pts;
}

/** Centripetal Catmull-Rom between p1 and p2. */
function catmull(p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, t: number, out: Vector3): Vector3 {
  const alpha = 0.5;
  const t01 = Math.pow(p0.distanceTo(p1), alpha) || 1e-4;
  const t12 = Math.pow(p1.distanceTo(p2), alpha) || 1e-4;
  const t23 = Math.pow(p2.distanceTo(p3), alpha) || 1e-4;
  const m1 = new Vector3()
    .subVectors(p2, p1)
    .add(new Vector3().subVectors(p1, p0).divideScalar(t01).sub(new Vector3().subVectors(p2, p0).divideScalar(t01 + t12)).multiplyScalar(t12));
  const m2 = new Vector3()
    .subVectors(p2, p1)
    .add(new Vector3().subVectors(p3, p2).divideScalar(t23).sub(new Vector3().subVectors(p3, p1).divideScalar(t12 + t23)).multiplyScalar(t12));
  const t2 = t * t;
  const t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1;
  const b = t3 - 2 * t2 + t;
  const c = -2 * t3 + 3 * t2;
  const d = t3 - t2;
  return out.set(
    a * p1.x + b * m1.x + c * p2.x + d * m2.x,
    a * p1.y + b * m1.y + c * p2.y + d * m2.y,
    a * p1.z + b * m1.z + c * p2.z + d * m2.z,
  );
}

/** Dense, arc-length parameterised samples of the journey path. */
export class JourneyPath {
  readonly samples: Float32Array;
  readonly lengths: Float32Array;
  readonly count: number;
  readonly totalLength: number;

  constructor(samplesPerSegment = 80) {
    const cp = controlPoints();
    const pts: Vector3[] = [];
    const tmp = new Vector3();
    for (let i = 0; i < cp.length - 1; i++) {
      const p0 = cp[Math.max(0, i - 1)];
      const p1 = cp[i];
      const p2 = cp[i + 1];
      const p3 = cp[Math.min(cp.length - 1, i + 2)];
      // Mirror the end tangents so the vertical start and end stay vertical.
      const a = i === 0 ? new Vector3().copy(p1).multiplyScalar(2).sub(p2) : p0;
      const d = i === cp.length - 2 ? new Vector3().copy(p2).multiplyScalar(2).sub(p1) : p3;
      const n = Math.max(6, Math.round(samplesPerSegment * Math.min(1, p1.distanceTo(p2) / 600)));
      for (let k = 0; k < n; k++) pts.push(catmull(a, p1, p2, d, k / n, tmp).clone());
    }
    pts.push(cp[cp.length - 1].clone());
    this.count = pts.length;
    this.samples = new Float32Array(this.count * 3);
    this.lengths = new Float32Array(this.count);
    let L = 0;
    for (let i = 0; i < this.count; i++) {
      if (i > 0) L += pts[i].distanceTo(pts[i - 1]);
      this.lengths[i] = L;
      pts[i].toArray(this.samples, i * 3);
    }
    this.totalLength = L;
  }

  /** Point at normalised arc length u (0..1). */
  pointAt(u: number, out: Vector3): Vector3 {
    const target = clamp01(u) * this.totalLength;
    const L = this.lengths;
    let lo = 0;
    let hi = this.count - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (L[mid] < target) lo = mid;
      else hi = mid;
    }
    const span = L[hi] - L[lo];
    const t = span > 0 ? (target - L[lo]) / span : 0;
    const S = this.samples;
    return out.set(
      S[lo * 3] + (S[hi * 3] - S[lo * 3]) * t,
      S[lo * 3 + 1] + (S[hi * 3 + 1] - S[lo * 3 + 1]) * t,
      S[lo * 3 + 2] + (S[hi * 3 + 2] - S[lo * 3 + 2]) * t,
    );
  }

  /** Normalised arc length of sample i. */
  uAt(i: number): number {
    return this.lengths[i] / this.totalLength;
  }
}

/** The single shared path instance. */
export const JOURNEY = new JourneyPath();

/**
 * Pose of the symbolic light for an environment state. Pure function of `env`
 * (plus the previous yaw for smoothing), allocation-free.
 */
export class LightPoseSolver {
  readonly pose: LightPose = { position: new Vector3(), yaw: 0, height: 0, visible: 0, upright: 1 };
  private readonly ahead = new Vector3();
  private readonly behind = new Vector3();

  update(env: Readonly<EnvState>): LightPose {
    const p = this.pose;
    JOURNEY.pointAt(env.lightPath, p.position);
    const a = Math.max(0, env.ascend);
    if (a > 0) p.position.y += Math.pow(a, 1.6) * ASCENT_HEIGHT;
    // Heading from a look-ahead along the path (the route's direction near the ends).
    JOURNEY.pointAt(Math.min(1, env.lightPath + 0.01), this.ahead);
    JOURNEY.pointAt(Math.max(0, env.lightPath - 0.01), this.behind);
    let dx = this.ahead.x - this.behind.x;
    let dz = this.ahead.z - this.behind.z;
    if (Math.hypot(dx, dz) < 1) {
      dx = ROUTE_DIR.x;
      dz = ROUTE_DIR.z;
    }
    // The return journey faces back toward Makkah.
    if (env.trailAnchor > 0.5) {
      dx = -dx;
      dz = -dz;
    }
    p.yaw = Math.atan2(dx, dz);
    p.height = p.position.y - terrainHeight(p.position.x, p.position.z);
    p.upright = 1 - smoothstep(3, 30, p.height);
    p.visible = clamp01(env.light) * (1 - smoothstep(0.62, 0.95, a));
    return p;
  }
}
