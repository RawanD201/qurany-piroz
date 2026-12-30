import * as THREE from 'three';
import { angleDelta, clamp01, damp, wrapAngle } from '../../core/math';
import type { FrameContext, HotspotId } from '../../core/types';
import type { XZ } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { type Stride, type Throng, type Walls, stride } from '../../controls/solid/throng';
import { clothGeometry, clothMaterial, figureDepthMaterial, figureGeometry, figureMaterial, poleGeometry, spearGeometry } from './figures';

/** Poses a figure can take (bend, crouch); 'lie' is used only for Jalut's fall. */
export type Pose = 'stand' | 'drink' | 'scoop' | 'rest';

const POSES: Record<Pose, [number, number]> = {
  stand: [0, 0],
  drink: [0.82, 0.86],
  scoop: [0.62, 0.55],
  rest: [0.06, 0.78],
};

export type Action =
  | { kind: 'walk'; path: XZ[]; speed: number }
  | { kind: 'face'; heading: number }
  | { kind: 'pose'; pose: Pose; seconds: number }
  | { kind: 'wait'; seconds: number }
  | { kind: 'hide' }
  | { kind: 'show' }
  /** Endless back-and-forth between points with pauses (daily life). */
  | { kind: 'wander'; points: XZ[]; speed: number; pause: [number, number] }
  /** Tilt forward to the ground over `seconds` (Jalut). */
  | { kind: 'fall'; seconds: number }
  /** Drop the standard this agent carries (if any) where it stands. */
  | { kind: 'drop' };

/** What one agent should do next: an optional teleport, then a queue of actions. */
export interface Plan {
  start?: { x: number; z: number; heading: number };
  actions: Action[];
  /** Fast-forward the queue (snapshot): walks end at their destination, poses apply at once. */
  instant?: boolean;
}

interface Agent {
  x: number;
  z: number;
  heading: number;
  fade: number;
  fadeTarget: number;
  bend: number;
  crouch: number;
  bendTarget: number;
  crouchTarget: number;
  fall: number;
  fallSpeed: number;
  walking: number;
  phase: number;
  queue: Action[];
  t: number;
  seg: number;
  wanderDir: number;
  wanderPause: number;
  spear: boolean;
  /** Not drawn as a figure (e.g. Dawud, who is shown only as a light). */
  ghost: boolean;
  scale: number;
  dirty: boolean;
  /** The room the agent takes up among everybody else, and how it gets past them. */
  body: number;
  stride: Stride;
}

interface Standard {
  bearer: number;
  dropped: boolean;
  x: number;
  z: number;
  rot: number;
  visible: boolean;
}

export interface CrowdOptions {
  name: string;
  shared: SharedUniforms;
  ground: (x: number, z: number) => number;
  count: number;
  colors: (i: number) => THREE.Color;
  /** Which agents carry a spear. */
  spear?: (i: number) => boolean;
  /** Agents who carry a standard. */
  standardBearers?: number[];
  standardColors?: THREE.Color[];
  cloth?: THREE.Texture;
  lite: boolean;
  castShadow: boolean;
  /** Hotspot for an agent (for picking). */
  hotspot: (i: number) => HotspotId;
  /** Uniform scale per agent (default 1). */
  scale?: (i: number) => number;
  /** Everybody who is about, in this crowd and the others. */
  throng: Throng;
  /** What nobody walks through. */
  walls: Walls;
}

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
const AX = new THREE.Vector3(1, 0, 0);

/**
 * A crowd of faceless figures drawn as one instanced mesh. Each agent follows
 * a small queue of actions (walk, face, pose, wait, hide…), so formations and
 * scripted moments (marching, drinking at the river, crossing, the rout) are
 * plain data built by ./formations.ts.
 */
export class Crowd {
  readonly object = new THREE.Group();
  readonly agents: Agent[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly spears: THREE.InstancedMesh | null;
  private readonly poles: THREE.InstancedMesh | null;
  private readonly cloths: THREE.InstancedMesh | null;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly poseAttr: THREE.InstancedBufferAttribute;
  private readonly standards: Standard[] = [];
  private readonly ownGeos: THREE.BufferGeometry[] = [];
  private readonly ownMats: THREE.Material[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly q2 = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private anyDirty = true;
  private readonly bearerOf = new Map<number, number>();

  constructor(private readonly opts: CrowdOptions) {
    this.object.name = opts.name;
    const n = Math.max(1, opts.count);
    const geo = figureGeometry(opts.lite);
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    this.poseAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.poseAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    geo.setAttribute('aPose', this.poseAttr);
    const mat = figureMaterial(opts.shared, opts.name);
    this.ownGeos.push(geo);
    this.ownMats.push(mat);
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.name = `${opts.name}:figures`;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = opts.castShadow;
    this.mesh.frustumCulled = false;
    if (opts.castShadow) {
      const dm = figureDepthMaterial(opts.shared);
      this.ownMats.push(dm);
      this.mesh.customDepthMaterial = dm;
    }
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, opts.colors(i));
      this.mesh.setMatrixAt(i, ZERO);
      this.agents.push({
        x: 0, z: 0, heading: 0, fade: 0, fadeTarget: 0, bend: 0, crouch: 0, bendTarget: 0, crouchTarget: 0,
        fall: 0, fallSpeed: 0, walking: 0, phase: (i * 2.399) % (Math.PI * 2), queue: [], t: 0, seg: 0, wanderDir: 1, wanderPause: 0,
        spear: opts.spear ? opts.spear(i) : false, ghost: false, scale: opts.scale ? opts.scale(i) : 1, dirty: true,
        body: opts.throng.add(undefined, opts.scale ? opts.scale(i) : 1), stride: stride(),
      });
    }
    const spearCount = this.agents.filter((a) => a.spear).length;
    if (spearCount > 0) {
      const sg = spearGeometry();
      const sm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
      sm.name = `${opts.name}:spears`;
      this.ownGeos.push(sg);
      this.ownMats.push(sm);
      this.spears = new THREE.InstancedMesh(sg, sm, n);
      this.spears.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.spears.frustumCulled = false;
      for (let i = 0; i < n; i++) this.spears.setMatrixAt(i, ZERO);
    } else {
      this.spears = null;
    }
    const bearers = (opts.standardBearers ?? []).filter((b) => b < n);
    if (bearers.length && opts.cloth) {
      const pg = poleGeometry();
      const cg = clothGeometry();
      const pm = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.9 });
      const cm = clothMaterial(opts.shared, opts.cloth);
      this.ownGeos.push(pg, cg);
      this.ownMats.push(pm, cm);
      this.poles = new THREE.InstancedMesh(pg, pm, bearers.length);
      this.cloths = new THREE.InstancedMesh(cg, cm, bearers.length);
      for (const im of [this.poles, this.cloths]) {
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.frustumCulled = false;
        im.castShadow = opts.castShadow;
      }
      bearers.forEach((b, k) => {
        this.standards.push({ bearer: b, dropped: false, x: 0, z: 0, rot: 0, visible: false });
        this.bearerOf.set(b, k);
        const cols = opts.standardColors ?? [new THREE.Color(0xb09a70)];
        (this.cloths as THREE.InstancedMesh).setColorAt(k, cols[k % cols.length]);
      });
    } else {
      this.poles = null;
      this.cloths = null;
    }
    this.object.add(this.mesh);
    if (this.spears) this.object.add(this.spears);
    if (this.poles && this.cloths) this.object.add(this.poles, this.cloths);
  }

  get count(): number {
    return this.agents.length;
  }

  /** Draw (or not) agent i as a figure; it keeps moving either way. */
  setGhost(i: number, ghost: boolean): void {
    const a = this.agents[i];
    if (!a || a.ghost === ghost) return;
    a.ghost = ghost;
    a.dirty = true;
    this.anyDirty = true;
  }

  setScale(i: number, scale: number): void {
    const a = this.agents[i];
    if (!a || a.scale === scale) return;
    a.scale = scale;
    this.opts.throng.resize(a.body, scale);
    a.dirty = true;
    this.anyDirty = true;
  }

  /** Assigns plans to agents (index-aligned; missing plans leave agents unchanged). */
  apply(plans: Array<Plan | undefined>): void {
    plans.forEach((p, i) => {
      if (p) this.applyOne(i, p);
    });
    // Whoever is set down anew comes from a place where nobody else is.
    plans.forEach((p, i) => {
      if (p?.start && this.agents[i]) this.clear(this.agents[i]);
    });
    this.anyDirty = true;
  }

  applyOne(i: number, p: Plan): void {
    const a = this.agents[i];
    if (!a) return;
    if (p.start) {
      a.x = p.start.x;
      a.z = p.start.z;
      a.heading = p.start.heading;
      a.walking = 0;
    }
    a.queue = p.actions.slice();
    a.t = 0;
    a.seg = 0;
    a.dirty = true;
    Object.assign(a.stride, stride());
    if (p.instant) this.fastForward(a);
    this.enter(a);
    this.anyDirty = true;
  }

  /** Someone takes up room as long as they are seen. */
  private enter(a: Agent): void {
    const { throng } = this.opts;
    if (a.fadeTarget > 0 || a.fade > 0.3 || a.queue[0]?.kind === 'show') throng.put(a.body, a.x, a.z);
    else throng.take(a.body);
  }

  /** Sets everyone who stands in something, or in somebody, down beside it. */
  settle(): void {
    for (const a of this.agents) this.clear(a);
  }

  private clear(a: Agent): void {
    const { throng, walls } = this.opts;
    const r = 0.31 * a.scale;
    if (!throng.here(a.body) || (!walls(a.x, a.z, r) && throng.depth(a.x, a.z, r, a.body) <= 0)) return;
    [a.x, a.z] = throng.place(a.x, a.z, r + 0.02, a.body, walls);
    throng.put(a.body, a.x, a.z);
    a.dirty = true;
    this.anyDirty = true;
  }

  /** Hides everyone at once and resets dropped standards. */
  hideAll(): void {
    for (const a of this.agents) {
      a.queue = [];
      a.fade = 0;
      a.fadeTarget = 0;
      a.fall = 0;
      a.fallSpeed = 0;
      a.dirty = true;
      this.opts.throng.take(a.body);
    }
    for (const s of this.standards) s.dropped = false;
    this.anyDirty = true;
  }

  /** Lays every standard down where its bearer stands (aftermath snapshots). */
  dropAllStandards(): void {
    for (const s of this.standards) this.dropStandard(s);
  }

  private dropStandard(s: Standard): void {
    if (s.dropped) return;
    const a = this.agents[s.bearer];
    s.dropped = true;
    s.x = a.x + Math.sin(a.heading + 1.3) * 1.4;
    s.z = a.z + Math.cos(a.heading + 1.3) * 1.4;
    s.rot = a.heading + (((s.bearer * 7919) % 100) / 100 - 0.5) * 1.6;
    this.anyDirty = true;
  }

  private fastForward(a: Agent): void {
    let guard = 0;
    while (a.queue.length && guard++ < 64) {
      const act = a.queue[0];
      switch (act.kind) {
        case 'walk': {
          const pts = act.path;
          if (pts.length) {
            const last = pts[pts.length - 1];
            const prev = pts.length > 1 ? pts[pts.length - 2] : [a.x, a.z];
            if (Math.hypot(last[0] - prev[0], last[1] - prev[1]) > 0.01) a.heading = Math.atan2(-(last[0] - prev[0]), -(last[1] - prev[1]));
            a.x = last[0];
            a.z = last[1];
          }
          a.walking = 0;
          break;
        }
        case 'face':
          a.heading = act.heading;
          break;
        case 'pose':
          [a.bendTarget, a.crouchTarget] = POSES[act.pose];
          a.bend = a.bendTarget;
          a.crouch = a.crouchTarget;
          if (!Number.isFinite(act.seconds)) {
            a.queue.shift();
            return;
          }
          break;
        case 'wait':
          break;
        case 'hide':
          a.fade = 0;
          a.fadeTarget = 0;
          break;
        case 'show':
          a.fade = 1;
          a.fadeTarget = 1;
          break;
        case 'wander': {
          const k = Math.floor(((a.phase * 997) % 1) * act.points.length);
          const p = act.points[Math.min(act.points.length - 1, Math.max(0, k))];
          a.x = p[0];
          a.z = p[1];
          a.seg = k;
          return; // endless
        }
        case 'fall':
          a.fall = 1;
          a.fallSpeed = 0;
          break;
        case 'drop': {
          const k = this.bearerOf.get(this.agents.indexOf(a));
          if (k !== undefined) this.dropStandard(this.standards[k]);
          break;
        }
      }
      a.queue.shift();
      a.t = 0;
      a.seg = 0;
    }
  }

  private step(a: Agent, i: number, dt: number): void {
    const act = a.queue[0];
    let moved = 0;
    if (act) {
      a.t += dt;
      switch (act.kind) {
        case 'walk': {
          moved = this.walkAlong(a, act.path, act.speed, dt);
          if (moved < 0) this.next(a);
          break;
        }
        case 'face': {
          const d = angleDelta(a.heading, act.heading);
          const stepA = 2.6 * dt;
          if (Math.abs(d) <= stepA) {
            a.heading = act.heading;
            this.next(a);
          } else a.heading = wrapAngle(a.heading + Math.sign(d) * stepA);
          a.dirty = true;
          break;
        }
        case 'pose':
          [a.bendTarget, a.crouchTarget] = POSES[act.pose];
          if (a.t >= act.seconds) this.next(a);
          break;
        case 'wait':
          if (a.t >= act.seconds) this.next(a);
          break;
        case 'hide':
          a.fadeTarget = 0;
          if (a.fade <= 0.01) this.next(a);
          break;
        case 'show':
          a.fadeTarget = 1;
          this.next(a);
          this.enter(a);
          if (a.fade <= 0.3) this.clear(a);
          break;
        case 'wander': {
          if (a.wanderPause > 0) {
            a.wanderPause -= dt;
            break;
          }
          const n = act.points.length;
          if (n < 2) break;
          const target = act.points[a.seg % n];
          // walkAlong counts the points of a path in a.seg; here there is only one.
          const at = a.seg;
          a.seg = 0;
          moved = this.walkAlong(a, [target], act.speed, dt);
          a.seg = at;
          // Where there is no getting on, they turn back.
          if (moved < 0 || a.stride.stuck > 3) {
            if (moved >= 0) a.wanderDir = -a.wanderDir;
            a.stride.stuck = 0;
            let nextSeg = a.seg + a.wanderDir;
            if (nextSeg >= n || nextSeg < 0) {
              a.wanderDir = -a.wanderDir;
              nextSeg = a.seg + a.wanderDir;
            }
            a.seg = Math.max(0, Math.min(n - 1, nextSeg));
            a.wanderPause = act.pause[0] + ((i * 0.618 + a.t) % 1) * (act.pause[1] - act.pause[0]);
          }
          break;
        }
        case 'fall':
          a.fallSpeed = 1 / Math.max(0.1, act.seconds);
          this.next(a);
          break;
        case 'drop': {
          const k = this.bearerOf.get(i);
          if (k !== undefined) this.dropStandard(this.standards[k]);
          this.next(a);
          break;
        }
      }
    }
    const walkingNow = moved > 0;
    // Smooth pose, fade, fall, walking.
    const k = damp(2.4, dt);
    const nb = a.bend + (a.bendTarget - a.bend) * k;
    const nc = a.crouch + (a.crouchTarget - a.crouch) * k;
    if (Math.abs(nb - a.bend) > 1e-4 || Math.abs(nc - a.crouch) > 1e-4) a.dirty = true;
    a.bend = nb;
    a.crouch = nc;
    if (a.fade !== a.fadeTarget) {
      a.fade += Math.sign(a.fadeTarget - a.fade) * Math.min(Math.abs(a.fadeTarget - a.fade), dt * 1.6);
      a.dirty = true;
      if (a.fadeTarget === 0) this.enter(a);
    }
    if (a.fallSpeed > 0 && a.fall < 1) {
      a.fall = Math.min(1, a.fall + dt * a.fallSpeed);
      a.dirty = true;
    }
    const w = a.walking + ((walkingNow ? 1 : 0) - a.walking) * damp(5, dt);
    if (Math.abs(w - a.walking) > 1e-3 || walkingNow) a.dirty = true;
    a.walking = w;
    if (a.walking > 0.01) a.phase += dt * 7.5;
  }

  private next(a: Agent): void {
    a.queue.shift();
    a.t = 0;
    a.seg = 0;
  }

  /**
   * Moves the agent along `path` from waypoint a.seg, round whoever and whatever stands in
   * the way. Returns the distance covered (0 while it waits), or -1 when it has arrived.
   */
  private walkAlong(a: Agent, path: XZ[], speed: number, dt: number): number {
    for (; a.seg < path.length; a.seg++) {
      const [tx, tz] = path[a.seg];
      const d = Math.hypot(tx - a.x, tz - a.z);
      if (a.seg < path.length - 1) {
        // On to the next point, also when stepping aside has led past this one or it is taken.
        const [nx, nz] = path[a.seg + 1];
        if (d < 0.25 || (d < 2 && (a.stride.stuck > 0.4 || (nx - tx) * (a.x - tx) + (nz - tz) * (a.z - tz) > 0))) continue;
      } else if (d < 0.02 || (d < 1 && a.stride.stuck > 1)) continue;
      const { x, z } = a;
      const moved = this.opts.throng.walk(a.body, a, tx, tz, speed * dt, dt, a.stride, this.opts.walls);
      if (moved === 0) return 0;
      const turn = angleDelta(a.heading, Math.atan2(x - a.x, z - a.z));
      a.heading = wrapAngle(a.heading + turn * Math.min(1, dt * 6));
      a.dirty = true;
      return moved;
    }
    this.opts.throng.heads(a.body, NaN);
    return -1;
  }

  /** Mean position of visible agents matching `filter` (for camera follow shots). */
  focus(out: THREE.Vector3, filter: (i: number) => boolean = () => true): THREE.Vector3 {
    let sx = 0;
    let sz = 0;
    let n = 0;
    this.agents.forEach((a, i) => {
      if (a.fade < 0.5 || !filter(i)) return;
      sx += a.x;
      sz += a.z;
      n++;
    });
    if (n === 0) return out;
    const x = sx / n;
    const z = sz / n;
    return out.set(x, this.opts.ground(x, z) + 1.5, z);
  }

  position(i: number, out: THREE.Vector3): THREE.Vector3 {
    const a = this.agents[i];
    if (!a) return out;
    return out.set(a.x, this.opts.ground(a.x, a.z), a.z);
  }

  /** Visible agents (fade > 0.5). */
  isVisible(i: number): boolean {
    const a = this.agents[i];
    return !!a && a.fade > 0.5 && !a.ghost;
  }

  /** Number of agents currently walking (for sound and dust). */
  get walkingCount(): number {
    let n = 0;
    for (const a of this.agents) if (a.walking > 0.5 && a.fade > 0.5) n++;
    return n;
  }

  /** Mean position of the walking agents. */
  walkingFocus(out: THREE.Vector3): THREE.Vector3 {
    let sx = 0;
    let sz = 0;
    let n = 0;
    for (const a of this.agents) {
      if (a.walking <= 0.5 || a.fade <= 0.5) continue;
      sx += a.x;
      sz += a.z;
      n++;
    }
    if (!n) return out;
    return out.set(sx / n, this.opts.ground(sx / n, sz / n), sz / n);
  }

  private sampleCursor = 0;

  /** Up to `max` positions of walking agents (rotating through the crowd from frame to frame). */
  sampleWalking(max: number, out: Array<[number, number]>): void {
    const n = this.agents.length;
    if (!n || max <= 0) return;
    const stride = Math.max(1, Math.floor(n / (max * 3)));
    let found = 0;
    for (let k = 0; k < n && found < max; k += stride) {
      const a = this.agents[(this.sampleCursor + k) % n];
      if (a.walking > 0.5 && a.fade > 0.5 && !a.ghost) {
        out.push([a.x, a.z]);
        found++;
      }
    }
    this.sampleCursor = (this.sampleCursor + 7) % n;
  }

  /**
   * Analytic picking: the nearest agent whose vertical axis passes within
   * 0.5 m of the ray (cheap for thousands of figures).
   */
  pick(ray: THREE.Ray, maxDist: number): { index: number; distance: number; hotspot: HotspotId } | null {
    let best = -1;
    let bestT = maxDist;
    const o = ray.origin;
    const d = ray.direction;
    const hlen = Math.hypot(d.x, d.z);
    this.agents.forEach((a, i) => {
      if (a.fade < 0.5 || a.ghost) return;
      const gx = a.x - o.x;
      const gz = a.z - o.z;
      if (hlen < 1e-6) return;
      // Closest approach in the horizontal plane.
      const t = (gx * d.x + gz * d.z) / (hlen * hlen);
      if (t <= 0 || t >= bestT) return;
      const px = o.x + d.x * t - a.x;
      const pz = o.z + d.z * t - a.z;
      if (px * px + pz * pz > 0.5 * 0.5 * a.scale * a.scale) return;
      const y = o.y + d.y * t;
      const g = this.opts.ground(a.x, a.z);
      const top = 1.8 * a.scale * (1 - 0.45 * a.crouch) * (1 - a.fall * 0.85);
      if (y < g - 0.2 || y > g + top) return;
      best = i;
      bestT = t;
    });
    return best >= 0 ? { index: best, distance: bestT, hotspot: this.opts.hotspot(best) } : null;
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    if (dt > 0) {
      this.agents.forEach((a, i) => {
        if (a.queue.length || a.fade !== a.fadeTarget || a.walking > 0.001 || Math.abs(a.bend - a.bendTarget) > 1e-4 || Math.abs(a.crouch - a.crouchTarget) > 1e-4 || (a.fallSpeed > 0 && a.fall < 1)) {
          this.step(a, i, dt);
        }
      });
    }
    if (dt > 0 || this.anyDirty) this.writeInstances();
  }

  private writeInstances(): void {
    let any = this.anyDirty;
    const walk = this.walkAttr.array as Float32Array;
    const pose = this.poseAttr.array as Float32Array;
    const ground = this.opts.ground;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (!a.dirty && !this.anyDirty) continue;
      a.dirty = false;
      any = true;
      const vis = a.fade > 0.005;
      const s = a.scale * (0.2 + 0.8 * clamp01(a.fade)) * (vis ? 1 : 0);
      const y = ground(a.x, a.z);
      this.q.setFromAxisAngle(UP, a.heading);
      if (a.fall > 0) {
        this.q2.setFromAxisAngle(AX, -a.fall * Math.PI * 0.48);
        this.q.multiply(this.q2);
      }
      if (!vis || a.ghost) this.mesh.setMatrixAt(i, ZERO);
      else {
        this.m.compose(this.v.set(a.x, y + a.fall * 0.12 * a.scale, a.z), this.q, this.s.set(s, s, s));
        this.mesh.setMatrixAt(i, this.m);
      }
      walk[i * 2] = a.phase;
      walk[i * 2 + 1] = a.walking;
      pose[i * 2] = a.bend;
      pose[i * 2 + 1] = a.crouch;
      if (this.spears) {
        if (!a.spear || !vis || a.ghost || a.fall > 0) this.spears.setMatrixAt(i, ZERO);
        else if (a.crouch > 0.35) {
          // Laid on the ground beside its owner while kneeling or resting.
          this.q.setFromAxisAngle(UP, a.heading);
          this.q2.setFromAxisAngle(AX, -Math.PI / 2);
          this.q.multiply(this.q2);
          const ox = Math.cos(a.heading) * 0.42;
          const oz = -Math.sin(a.heading) * 0.42;
          this.m.compose(this.v.set(a.x + ox + Math.sin(a.heading) * 0.9, y + 0.05, a.z + oz + Math.cos(a.heading) * 0.9), this.q, this.s.set(s, s, s));
          this.spears.setMatrixAt(i, this.m);
        } else {
          // Held upright at the right side.
          const ox = Math.cos(a.heading) * 0.32 * a.scale;
          const oz = -Math.sin(a.heading) * 0.32 * a.scale;
          this.q.setFromAxisAngle(UP, a.heading);
          this.m.compose(this.v.set(a.x + ox, y + 0.05 + Math.abs(Math.sin(a.phase)) * 0.03 * a.walking, a.z + oz), this.q, this.s.set(s, s, s));
          this.spears.setMatrixAt(i, this.m);
        }
      }
    }
    if (this.poles && this.cloths) {
      this.standards.forEach((st, k) => {
        const a = this.agents[st.bearer];
        if (st.dropped) {
          // Lying where it fell.
          this.q.setFromAxisAngle(UP, st.rot);
          this.q2.setFromAxisAngle(AX, -Math.PI / 2 + 0.03);
          this.q.multiply(this.q2);
          this.m.compose(this.v.set(st.x, ground(st.x, st.z) + 0.06, st.z), this.q, this.s.set(1, 1, 1));
          (this.poles as THREE.InstancedMesh).setMatrixAt(k, this.m);
          (this.cloths as THREE.InstancedMesh).setMatrixAt(k, this.m);
          return;
        }
        const vis = a.fade > 0.05 && a.fall === 0;
        if (!vis) {
          (this.poles as THREE.InstancedMesh).setMatrixAt(k, ZERO);
          (this.cloths as THREE.InstancedMesh).setMatrixAt(k, ZERO);
          return;
        }
        const s = 0.2 + 0.8 * clamp01(a.fade);
        // Held at the left side, leaning very slightly back.
        const ox = -Math.cos(a.heading) * 0.34;
        const oz = Math.sin(a.heading) * 0.34;
        const crouchDrop = a.crouch * 0.6;
        // The cloth trails behind the bearer.
        this.q.setFromAxisAngle(UP, a.heading - Math.PI / 2);
        this.m.compose(this.v.set(a.x + ox, ground(a.x, a.z) + 0.1 - crouchDrop, a.z + oz), this.q, this.s.set(s, s, s));
        (this.poles as THREE.InstancedMesh).setMatrixAt(k, this.m);
        (this.cloths as THREE.InstancedMesh).setMatrixAt(k, this.m);
      });
      this.poles.instanceMatrix.needsUpdate = true;
      this.cloths.instanceMatrix.needsUpdate = true;
      if (this.cloths.instanceColor) this.cloths.instanceColor.needsUpdate = true;
    }
    this.anyDirty = false;
    if (any) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.walkAttr.needsUpdate = true;
      this.poseAttr.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
      if (this.spears) this.spears.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const g of this.ownGeos) g.dispose();
    for (const m of this.ownMats) m.dispose();
    this.mesh.dispose();
    this.spears?.dispose();
    this.poles?.dispose();
    this.cloths?.dispose();
    this.object.removeFromParent();
  }
}
