import * as THREE from 'three';
import { type Body, PERSON, type Shape, type Throng, body } from '../../controls/solid/throng';
import { angleDelta, clamp01, damp } from '../../core/math';
import { createRng } from '../../core/noise';
import { type XZ, headingFor } from '../layout';

/** One silhouette (a person, or a horse and rider). */
export interface Agent {
  visible: boolean;
  x: number;
  z: number;
  heading: number;
  /** Waypoints still to walk (world xz). */
  path: XZ[];
  seg: number;
  /** Walking speed along the path (m/s). */
  speed: number;
  /** Seconds to wait before moving. */
  wait: number;
  /** Heading to face when standing, or null to keep the current one. */
  face: number | null;
  /** Gait phase (radians) and smoothed walking amount 0..1. */
  phase: number;
  walking: number;
  /** Current horizontal speed (m/s). */
  moving: number;
  /** Seconds before fading out (Infinity = stays). */
  life: number;
  /** Idle milling: radius around home (0 = stand still). */
  wander: number;
  homeX: number;
  homeZ: number;
  /** 0..1 shown amount (fades in and out) and its target. */
  fade: number;
  fadeTarget: number;
  /** Fixed per-agent size variation. */
  size: number;
  /** The room he takes up among the others. */
  body: Body;
  /** Has just been set down somewhere: a free place is still to be found for him. */
  fresh: boolean;
}

export interface CrowdOptions {
  name: string;
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  colors: THREE.Color[];
  ground: (x: number, z: number) => number;
  hotspot: string;
  /** Fraction of agents carrying an upright spear (foot soldiers only). */
  spearRatio?: number;
  spearGeometry?: THREE.BufferGeometry;
  /** Gait: phase advance per metre walked, and a base rate. */
  gait?: { perMetre: number; base: number };
  /** Turn rate (rad/s). */
  turnRate?: number;
  castShadow?: boolean;
  seed: number;
  /** Everyone on the field, whom these go round. */
  throng: Throng;
  /** Room that one of them takes up, and how readily they give way. */
  shape?: Shape;
  yields?: number;
}

/**
 * A group of instanced silhouettes that walk along paths, stand in place,
 * mill about, and fade in or out. Formations are planned by the owner
 * (src/world/characters/Forces.ts) by setting each agent's path and target.
 */
export class Crowd {
  readonly object = new THREE.Group();
  readonly mesh: THREE.InstancedMesh;
  readonly agents: Agent[] = [];
  readonly rng: () => number;
  private readonly spears: THREE.InstancedMesh | null = null;
  private readonly spearOf: number[] = [];
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly ground: (x: number, z: number) => number;
  private readonly gait: { perMetre: number; base: number };
  private readonly turnRate: number;
  private readonly throng: Throng;
  /** Horses turn as they go, people at once. */
  private readonly long: boolean;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly hiddenWritten: boolean[];
  /** Centroid of the visible agents (updated each frame). */
  readonly centroid = new THREE.Vector3();
  /** Number of visible agents. */
  visibleCount = 0;
  /** 0..1 share of visible agents that are moving. */
  movingShare = 0;

  constructor(opts: CrowdOptions) {
    this.object.name = opts.name;
    this.rng = createRng(opts.seed);
    this.ground = opts.ground;
    this.gait = opts.gait ?? { perMetre: 1.55, base: 2 };
    this.turnRate = opts.turnRate ?? 4;
    this.throng = opts.throng;
    const shape = opts.shape ?? PERSON;
    this.long = shape.length > 1;
    const n = Math.max(1, opts.count);
    const geo = opts.geometry;
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    this.mesh = new THREE.InstancedMesh(geo, opts.material, n);
    this.mesh.name = opts.name;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = opts.castShadow ?? true;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    // Agents move: never reject rays with a stale bounding sphere.
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.mesh.userData.hotspot = opts.hotspot;
    this.hiddenWritten = new Array<boolean>(n).fill(false);
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, opts.colors[Math.floor(this.rng() * opts.colors.length)]);
      this.mesh.setMatrixAt(i, this.zero);
      this.agents.push({
        visible: false,
        x: 0,
        z: 0,
        heading: 0,
        path: [],
        seg: 0,
        speed: 1.4,
        wait: 0,
        face: null,
        phase: this.rng() * 10,
        walking: 0,
        moving: 0,
        life: Infinity,
        wander: 0,
        homeX: 0,
        homeZ: 0,
        fade: 0,
        fadeTarget: 0,
        size: 0.93 + this.rng() * 0.12,
        body: body(shape, opts.yields ?? 1),
        fresh: false,
      });
    }
    this.object.add(this.mesh);
    if (opts.spearRatio && opts.spearGeometry) {
      for (let i = 0; i < n; i++) if (this.rng() < opts.spearRatio) this.spearOf.push(i);
      const sg = opts.spearGeometry;
      const sw = new THREE.InstancedBufferAttribute(new Float32Array(this.spearOf.length * 2 || 2), 2);
      sg.setAttribute('aWalk', sw);
      this.spears = new THREE.InstancedMesh(sg, opts.material, Math.max(1, this.spearOf.length));
      this.spears.name = `${opts.name}:spears`;
      this.spears.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.spears.frustumCulled = false;
      this.spears.castShadow = false;
      this.spears.count = this.spearOf.length;
      for (let j = 0; j < this.spearOf.length; j++) {
        this.spears.setMatrixAt(j, this.zero);
        this.spears.setColorAt(j, new THREE.Color(0xffffff));
      }
      this.object.add(this.spears);
    }
  }

  get count(): number {
    return this.agents.length;
  }

  /** Shows the agent at (x, z) immediately (fading in if it was hidden). */
  place(a: Agent, x: number, z: number, heading?: number): void {
    if (!a.visible) a.fade = 0;
    a.visible = true;
    a.fadeTarget = 1;
    a.x = x;
    a.z = z;
    a.homeX = x;
    a.homeZ = z;
    a.path = [];
    a.seg = 0;
    a.wait = 0;
    a.life = Infinity;
    a.fresh = true;
    if (heading !== undefined) a.heading = heading;
  }

  /** Sends a visible agent along `path` (or places it at the path's end if it is hidden). */
  send(a: Agent, path: XZ[], speed: number, wait = 0): void {
    if (!a.visible || path.length === 0) {
      const end = path[path.length - 1];
      if (end) this.place(a, end[0], end[1]);
      return;
    }
    a.path = path;
    a.seg = 0;
    a.speed = speed;
    a.wait = wait;
    a.life = Infinity;
    a.fadeTarget = 1;
    const last = path[path.length - 1];
    a.homeX = last[0];
    a.homeZ = last[1];
  }

  hide(a: Agent, immediate = true): void {
    if (immediate) {
      a.visible = false;
      a.fade = 0;
    }
    a.fadeTarget = 0;
    a.path = [];
    a.wander = 0;
  }

  hideAll(): void {
    for (const a of this.agents) this.hide(a);
  }

  /** Everyone shown takes his place among the others; before anybody steps. */
  enter(): void {
    for (const a of this.agents) {
      if (!a.visible) continue;
      const b = a.body;
      b.x = a.x;
      b.z = a.z;
      b.yaw = a.heading + Math.PI;
      this.throng.add(b);
    }
  }

  steps(dt: number): void {
    for (const a of this.agents) if (a.visible) this.step(a, dt, this.rng);
  }

  /** Where they have ended up, once everyone has made room for the others. */
  finish(): void {
    for (const a of this.agents) {
      if (!a.visible) continue;
      a.x = a.body.x;
      a.z = a.body.z;
    }
    this.locate();
    this.write();
  }

  /** The middle of those shown, and how many of them are on the move. */
  locate(): void {
    let cx = 0;
    let cz = 0;
    let vis = 0;
    let mov = 0;
    for (const a of this.agents) {
      if (!a.visible) continue;
      vis++;
      cx += a.x;
      cz += a.z;
      if (a.moving > 0.3) mov++;
    }
    this.visibleCount = vis;
    this.movingShare = vis ? mov / vis : 0;
    if (vis) this.centroid.set(cx / vis, this.ground(cx / vis, cz / vis), cz / vis);
  }

  private step(a: Agent, dt: number, rng: () => number): void {
    if (a.fade !== a.fadeTarget) {
      a.fade += Math.sign(a.fadeTarget - a.fade) * dt * 1.6;
      a.fade = clamp01(a.fade);
      if (a.fadeTarget === 0 && a.fade <= 0) {
        a.visible = false;
        return;
      }
    }
    const { throng } = this;
    const b = a.body;
    const [x0, z0] = [b.x, b.z];
    if (a.wait > 0) {
      a.wait -= dt;
      throng.rest(b);
    } else if (a.seg < a.path.length) {
      const [tx, tz] = a.path[a.seg];
      const last = a.seg === a.path.length - 1;
      throng.walk(b, tx, tz, a.speed, dt);
      const left = Math.hypot(tx - b.x, tz - b.z);
      // Going round somebody may lead him past a point of his way: he does not turn back for it.
      const past = !last && left < 6 && (b.x - tx) * (a.path[a.seg + 1][0] - tx) + (b.z - tz) * (a.path[a.seg + 1][1] - tz) > 0;
      // Where others stand in his place already, he stops beside them.
      if (left < (last ? 0.1 : 0.4 + a.speed * 0.12) || past || (b.stuck > 1.5 && left < 4) || b.stuck > 15) {
        a.seg++;
        if (last) {
          throng.rest(b);
          a.homeX = b.x;
          a.homeZ = b.z;
        }
      }
    } else if (Math.hypot(a.homeX - b.x, a.homeZ - b.z) > 0.6 && a.wander <= 0) {
      // He made room for somebody, and goes back to his place.
      a.path = [[a.homeX, a.homeZ]];
      a.seg = 0;
      a.speed = 0.8;
      a.wait = 1 + rng() * 2;
    } else {
      throng.rest(b);
      // Mill about near home: occasional short walks.
      if (a.wander > 0 && rng() < dt * 0.08) {
        const ang = rng() * Math.PI * 2;
        const r = a.wander * Math.sqrt(rng());
        const [x, z] = [a.homeX + Math.cos(ang) * r, a.homeZ + Math.sin(ang) * r];
        a.path = throng.open(x, z) ? [[x, z]] : [];
        a.seg = 0;
        a.speed = 0.7 + rng() * 0.4;
        a.wait = rng() * 2;
      } else if (a.face !== null) {
        a.heading += angleDelta(a.heading, a.face) * Math.min(1, dt * (a.wander > 0 ? 1.5 : 2));
        if (this.long) {
          throng.turn(b, a.heading + Math.PI);
          a.heading = angleDelta(Math.PI, b.yaw);
        }
      }
    }
    const [dx, dz] = [b.x - x0, b.z - z0];
    const speed = dt > 0 ? Math.hypot(dx, dz) / dt : 0;
    const moving = speed > 0.15;
    if (this.long) {
      if (a.wait <= 0 && a.seg < a.path.length) a.heading = angleDelta(Math.PI, b.yaw);
    } else if (moving) a.heading += angleDelta(a.heading, headingFor(dx, dz)) * Math.min(1, dt * this.turnRate);
    a.moving = moving ? speed : 0;
    a.walking += ((moving ? Math.min(1, speed / Math.min(a.speed, 0.8)) : 0) - a.walking) * damp(5, dt);
    if (moving) a.phase += dt * (speed * this.gait.perMetre + this.gait.base);
    if (a.life !== Infinity) {
      a.life -= dt;
      if (a.life <= 0) {
        a.life = Infinity;
        a.fadeTarget = 0;
      }
    }
  }

  private write(): void {
    const walk = this.walkAttr.array as Float32Array;
    const spears = this.spears;
    let si = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      const isSpear = spears !== null && this.spearOf[si] === i;
      if (!a.visible) {
        if (!this.hiddenWritten[i]) {
          this.mesh.setMatrixAt(i, this.zero);
          if (isSpear && spears) spears.setMatrixAt(si, this.zero);
          this.hiddenWritten[i] = true;
        }
        if (isSpear) si++;
        continue;
      }
      this.hiddenWritten[i] = false;
      const f = a.fade * a.fade * (3 - 2 * a.fade);
      this.v.set(a.x, this.ground(a.x, a.z) - (1 - f) * 0.4, a.z);
      this.q.setFromAxisAngle(this.up, a.heading);
      this.s.set(a.size * (0.6 + 0.4 * f), a.size * f, a.size * (0.6 + 0.4 * f));
      this.m.compose(this.v, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      walk[i * 2] = a.phase;
      walk[i * 2 + 1] = a.walking;
      if (isSpear && spears) {
        spears.setMatrixAt(si, this.m);
        const sw = (spears.geometry.attributes.aWalk as THREE.InstancedBufferAttribute).array as Float32Array;
        sw[si * 2] = a.phase;
        sw[si * 2 + 1] = a.walking;
        si++;
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
    if (spears) {
      spears.instanceMatrix.needsUpdate = true;
      (spears.geometry.attributes.aWalk as THREE.InstancedBufferAttribute).needsUpdate = true;
    }
  }

  /** A random visible, moving agent (or null). */
  sampleMoving(minSpeed: number): Agent | null {
    for (let k = 0; k < 6; k++) {
      const a = this.agents[Math.floor(this.rng() * this.agents.length)];
      if (a.visible && a.moving >= minSpeed && a.wait <= 0) return a;
    }
    return null;
  }

  /** Loudness of footsteps near a point: visible moving agents within `radius`, sampled. */
  nearMoving(x: number, z: number, radius: number): number {
    let n = 0;
    const step = Math.max(1, Math.floor(this.agents.length / 120));
    for (let i = 0; i < this.agents.length; i += step) {
      const a = this.agents[i];
      if (!a.visible || a.moving < 0.3) continue;
      const d = Math.hypot(a.x - x, a.z - z);
      if (d < radius) n += step * (1 - d / radius);
    }
    return n;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    if (this.spears) {
      this.spears.geometry.dispose();
      this.spears.dispose();
    }
    this.object.removeFromParent();
  }
}
