import * as THREE from 'three';
import { clamp01, damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, TownsFormation } from '../../core/types';
import {
  AVENUE_EW,
  HALL,
  LOCATIONS,
  PLAZA,
  type Polyline,
  SPRINGS,
  STREETS,
  WIND_DIR,
  type XZ,
  buildings,
  fields,
  pointOnPolyline,
  toWorld,
} from '../layout';
import { PERSON_SHAPE } from '../../controls/solid/bodies';
import { cleared, detour } from '../../controls/solid/detour';
import { doorWorld } from '../settlement/Settlement';
import type { SharedUniforms } from '../sharedUniforms';
import { ROBE_COLORS, figureGeometry, figureMaterial } from './figures';
import { StreetNet } from './streetNet';
import type { Mover, Traffic } from './traffic';

interface Person extends Mover {
  visible: boolean;
  path: XZ[];
  /** Somewhere to go whose way is still to be found, or the nearest door. */
  goal: XZ | 'home' | null;
  /** Metres kept beside the middle of the way. */
  side: number;
  /** Seconds without getting nearer to the next point, and how near they have been. */
  stuck: number;
  least: number;
  seg: number;
  speed: number;
  loop: boolean;
  phase: number;
  walking: number;
  /** Seconds left before disappearing (sheltering), Infinity otherwise. */
  life: number;
  face: number | null;
  wait: number;
}

/** Sub-path of a polyline between arc lengths a and b, offset sideways. */
function subPath(pl: Polyline, a: number, b: number, lateral = 0): XZ[] {
  const out: XZ[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / 6));
  for (let i = 0; i <= n; i++) {
    const p = pointOnPolyline(pl, a + ((b - a) * i) / n);
    out.push([p.x - p.tz * lateral, p.z + p.tx * lateral]);
  }
  return out;
}

/** Heading (yaw, radians) that faces from (x, z) towards (tx, tz). Forward is -z at yaw 0. */
const headingTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tx - x), -(tz - z));
/** Height of a person (m), and the room they like beside a wall. */
const TALL = 1.8;
const ROOM = 0.42;
/** Facing into the wind: towards the west-south-west, where the cloud comes from. */
const FACE_UPWIND = Math.atan2(WIND_DIR[0], WIND_DIR[1]);

/**
 * The people of the settlement as small, faceless silhouettes. Their number,
 * clothing and activities are artistic reconstruction; the Quran does not
 * describe them. When the wind arrives they go indoors and are not shown
 * again — no one is depicted being harmed.
 */
export class Townspeople {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly people: Person[] = [];
  private readonly rng = createRng(1717);
  private readonly net: StreetNet;
  /** Ways that may still be looked for in this moment. */
  private plans = 0;
  private _formation: TownsFormation = 'hidden';
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly focus = new THREE.Vector3(PLAZA.x, 6, PLAZA.z);
  /** 0..1 a crowd is gathered (for footsteps). */
  crowdLevel = 0;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; ground: (x: number, z: number) => number; traffic: Traffic }) {
    this.object.name = 'Townspeople';
    const { traffic } = opts;
    this.net = new StreetNet(traffic.solid);
    traffic.join(() => {
      for (const p of this.people) if (p.visible) this.enter(p);
    });
    const n = opts.quality.townspeopleCount;
    const geo = figureGeometry();
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    this.mesh = new THREE.InstancedMesh(geo, figureMaterial(opts.shared, 'Townspeople'), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'townspeople';
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, ROBE_COLORS[i % ROBE_COLORS.length]);
      this.mesh.setMatrixAt(i, this.zero);
      const size = 0.92 + (i % 5) * 0.035;
      this.people.push({ visible: false, x: 0, z: 0, heading: 0, shape: PERSON_SHAPE, size, body: -1, dodge: 0, dodging: 0, goal: null, side: ((i * 7) % 11) * 0.26 - 1.3, stuck: 0, least: Infinity, path: [], seg: 0, speed: 1.2, loop: false, phase: this.rng() * 10, walking: 0, life: Infinity, face: null, wait: 0 });
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
  }

  get formation(): TownsFormation {
    return this._formation;
  }

  get anyVisible(): boolean {
    return this.people.some((p) => p.visible);
  }

  private enter(p: Person): void {
    this.opts.traffic.enter(p, this.opts.ground(p.x, p.z) + TALL * p.size);
  }

  setFormation(f: TownsFormation, instant = false): void {
    this._formation = f;
    const P = this.people;
    for (const p of P) {
      p.life = Infinity;
      p.wait = 0;
      p.goal = null;
      p.stuck = 0;
      p.least = Infinity;
    }
    // Everyone who is given a place finds it free of those who have one already.
    this.opts.traffic.empty();
    switch (f) {
      case 'hidden':
        for (const p of P) p.visible = false;
        break;
      case 'daily':
        this.placeDaily(Math.round(P.length * 0.85));
        break;
      case 'assembly':
        this.placeAssembly();
        break;
      case 'watching':
        this.placeWatching(instant);
        break;
      case 'sheltering':
        this.placeSheltering();
        break;
    }
    this.opts.traffic.refresh();
  }

  private stand(p: Person, x: number, z: number, face: number | null = null): void {
    this.opts.traffic.place(p, x, z, face ?? p.heading);
    p.path = [];
    p.seg = 0;
    p.walking = 0;
    p.face = face;
    this.enter(p);
  }

  /** Sets out on a way led round what stands in it. */
  private setOut(p: Person, way: XZ[]): void {
    const { traffic } = this.opts;
    p.path = cleared(way, traffic.solid, ROOM, { cell: 0.5, pad: 7 }) ?? [];
    p.seg = 0;
    p.face = null;
    if (p.path.length < 2) {
      this.stand(p, way[0][0], way[0][1], p.heading);
      return;
    }
    traffic.place(p, p.path[0][0], p.path[0][1], headingTo(...p.path[0], ...p.path[1]));
    this.enter(p);
  }

  private walkAlong(p: Person, s: Polyline, lenMin: number, lenMax: number): void {
    const rng = this.rng;
    const a = rng() * s.length;
    const b = Math.min(s.length, Math.max(0, a + (rng() < 0.5 ? -1 : 1) * (lenMin + rng() * (lenMax - lenMin))));
    const way = subPath(s, a, b, (rng() - 0.5) * (s.width - 1.6));
    p.loop = true;
    p.speed = 0.9 + rng() * 0.5;
    this.setOut(p, way);
  }

  private placeDaily(count: number): void {
    const rng = this.rng;
    const P = this.people;
    const bs = buildings();
    const fs = fields();
    P.forEach((p, i) => {
      p.visible = i < count;
      if (!p.visible) return;
      const r = rng();
      if (r < 0.45) {
        this.walkAlong(p, STREETS[Math.floor(rng() * STREETS.length)], 25, 80);
      } else if (r < 0.62) {
        const b = bs[Math.floor(rng() * bs.length)];
        const d = doorWorld(b);
        const side = (rng() - 0.5) * 2.5;
        this.stand(p, d.x + d.nx * 1.6 - d.nz * side, d.z + d.nz * 1.6 + d.nx * side, Math.atan2(-d.nx, -d.nz) + (rng() - 0.5) * 1.5);
      } else if (r < 0.8) {
        // In the plaza, around the stalls.
        const x = PLAZA.x + (rng() - 0.5) * PLAZA.hw * 1.8;
        const z = PLAZA.z + (rng() - 0.5) * PLAZA.hd * 1.8;
        this.stand(p, x, z, rng() * Math.PI * 2);
      } else if (r < 0.92 && fs.length) {
        // Working in the oasis.
        const f = fs[Math.floor(rng() * fs.length)];
        const [x, z] = toWorld(f, (rng() - 0.5) * f.w * 0.8, (rng() - 0.5) * f.d * 0.8);
        this.stand(p, x, z, rng() * Math.PI * 2);
      } else {
        // By the springs.
        const s = SPRINGS[Math.floor(rng() * SPRINGS.length)];
        const a = rng() * Math.PI * 2;
        const x = s.x + Math.cos(a) * (s.r + 1.6);
        const z = s.z + Math.sin(a) * (s.r + 1.6);
        this.stand(p, x, z, headingTo(x, z, s.x, s.z));
      }
    });
  }

  private placeAssembly(): void {
    const rng = this.rng;
    this.people.forEach((p, i) => {
      p.visible = i < Math.round(this.people.length * 0.9);
      if (!p.visible) return;
      if (i % 8 === 0) {
        // A few still arriving along the main avenue.
        const fromWest = rng() < 0.5;
        const u0 = fromWest ? 40 + rng() * 80 : AVENUE_EW.length - 40 - rng() * 80;
        const u1 = fromWest ? AVENUE_EW.cum[3] - 4 : AVENUE_EW.cum[4] + 4;
        const way = subPath(AVENUE_EW, u0, u1, (rng() - 0.5) * 6);
        p.loop = false;
        p.speed = 1 + rng() * 0.3;
        this.setOut(p, way);
        return;
      }
      // Gathered in the plaza, facing the hall.
      const x = PLAZA.x + (rng() - 0.5) * PLAZA.hw * 1.7;
      const z = PLAZA.z - PLAZA.hd * 0.85 + Math.sqrt(rng()) * PLAZA.hd * 1.6;
      this.stand(p, x, z, headingTo(x, z, HALL.x + (rng() - 0.5) * 20, HALL.z) + (rng() - 0.5) * 0.5);
    });
  }

  private placeWatching(instant: boolean): void {
    const rng = this.rng;
    const gate = LOCATIONS.westGate;
    this.people.forEach((p, i) => {
      p.visible = i < Math.round(this.people.length * 0.9);
      if (!p.visible) return;
      const r = rng();
      let x: number;
      let z: number;
      if (r < 0.5) {
        // Outside the west gate, on open ground.
        x = gate.x - 16 - rng() * 70;
        z = gate.z + (rng() - 0.5) * 90;
      } else if (r < 0.8) {
        // Along the main avenue inside the gate.
        const u = 6 + rng() * 120;
        const pt = pointOnPolyline(AVENUE_EW, u);
        x = pt.x;
        z = pt.z + (rng() - 0.5) * 7;
      } else {
        // On the west side of the plaza and the hall's steps.
        x = PLAZA.x - PLAZA.hw * (0.2 + rng() * 0.75);
        z = PLAZA.z + (rng() - 0.5) * PLAZA.hd * 1.6;
      }
      const face = FACE_UPWIND + (rng() - 0.5) * 0.6;
      if (!instant && p.visible && rng() < 0.6) {
        // Walk there from where they are, through the streets.
        p.goal = [x, z];
        p.path = [];
        p.seg = 0;
        p.loop = false;
        p.speed = 1.2 + rng() * 0.5;
        p.wait = rng() * 3;
        p.face = face;
        this.enter(p);
      } else {
        this.stand(p, x, z, face);
      }
    });
  }

  private placeSheltering(): void {
    const rng = this.rng;
    for (const p of this.people) {
      if (!p.visible) continue;
      // Hurry through the streets to the nearest doorway, then go in.
      p.goal = 'home';
      p.path = [];
      p.seg = 0;
      p.loop = false;
      p.speed = 2.4 + rng() * 1.2;
      p.wait = rng() * 1.5;
      p.face = null;
      p.life = 14 - rng() * 1.5;
    }
  }

  /** Finds the way to where somebody wants to go. */
  private plan(p: Person): void {
    this.plans--;
    const { solid } = this.opts.traffic;
    const from: XZ = [p.x, p.z];
    let way: XZ[] | null;
    if (p.goal === 'home') way = this.net.home(from, p.side);
    else {
      const [x, z] = p.goal as XZ;
      // A free place near the one meant.
      let to: XZ = [x, z];
      for (let r = 0.5; r < 12 && solid(to[0], to[1], ROOM); r += 0.5) {
        for (let k = 0; k < 12 && solid(to[0], to[1], ROOM); k++) to = [x + Math.cos(k * 0.5236) * r, z + Math.sin(k * 0.5236) * r];
      }
      way = this.net.way(from, to, p.side);
    }
    p.goal = null;
    p.path = way ?? [];
    p.seg = 0;
    p.stuck = 0;
    p.least = Infinity;
  }

  /** Someone does not get on: round whoever stands there, or back, or they stay where they are. */
  private round(p: Person): void {
    this.plans--;
    p.stuck = 0;
    p.least = Infinity;
    const { solid, bodies } = this.opts.traffic;
    const taken = (x: number, z: number, r: number): boolean => solid(x, z, r) || bodies.depth(x, z, r, p) > 0;
    for (let i = p.seg + 1; i < Math.min(p.path.length, p.seg + 4); i++) {
      const way = detour([p.x, p.z], p.path[i], taken, 0.33, { cell: 0.4, pad: 5 });
      if (!way) continue;
      p.path.splice(p.seg, i - p.seg + 1, [p.x, p.z], ...way);
      return;
    }
    if (p.loop) {
      p.path = p.path.slice(0, p.seg + 1).reverse();
      p.path.unshift([p.x, p.z]);
      p.seg = 0;
      if (p.path.length < 3) p.wait = 2;
    } else if (this._formation !== 'sheltering') p.path = [];
  }

  /** Centre of the visible people (for camera framing). */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.focus);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const P = this.people;
    const { traffic } = this.opts;
    this.plans = 2;
    let fx = 0;
    let fz = 0;
    let fn = 0;
    let moving = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (p.visible && p.life !== Infinity) {
        p.life -= dt;
        if (p.life <= 0) p.visible = false;
      }
      if (!p.visible) {
        this.mesh.setMatrixAt(i, this.zero);
        this.walkAttr.setXY(i, p.phase, 0);
        continue;
      }
      let walkTarget = 0;
      if (p.wait > 0) p.wait -= dt;
      else if (p.goal && this.plans > 0 && dt > 0) this.plan(p);
      else if (p.path.length > 1 && p.seg < p.path.length - 1) {
        const [tx, tz] = p.path[p.seg + 1];
        const last = p.seg === p.path.length - 2;
        const d = Math.hypot(tx - p.x, tz - p.z);
        const step = Math.min(d, p.speed * dt);
        const fromX = p.x;
        const fromZ = p.z;
        if (d > 1e-3 && dt > 0 && traffic.step(p, tx, tz, step, dt)) {
          p.heading += wrapAngle(Math.atan2(fromX - p.x, fromZ - p.z) - p.heading) * damp(6, dt);
          walkTarget = 1;
        }
        // Corners need not be touched exactly, nor a place somebody else has taken.
        const left = Math.hypot(tx - p.x, tz - p.z);
        if (left < (last ? 0.05 : 0.45) || (last && !p.loop && left < 1.4 && p.stuck > 0.4)) {
          p.seg++;
          p.stuck = 0;
          p.least = Infinity;
          if (last && p.loop) {
            p.path.reverse();
            p.seg = 0;
          } else if (last && this._formation === 'sheltering') p.visible = false;
        } else if (left < p.least - 0.15) {
          p.least = left;
          p.stuck = 0;
        } else p.stuck += dt;
        if (p.stuck > 2 && this.plans > 0) this.round(p);
      } else {
        if (p.face !== null) p.heading += wrapAngle(p.face - p.heading) * damp(3, dt);
        // Somebody wants to pass.
        if (dt > 0 && traffic.makeRoom(p, 0.9 * dt)) walkTarget = 0.6;
      }
      p.walking += (walkTarget - p.walking) * damp(5, dt);
      p.phase += dt * (2.2 + p.speed * 3.2) * p.walking;
      if (p.walking > 0.3) moving++;
      const y = this.opts.ground(p.x, p.z);
      this.q.setFromAxisAngle(this.up, p.heading);
      this.v.set(p.x, y - 0.03, p.z);
      this.s.setScalar(p.size);
      this.m.compose(this.v, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.walkAttr.setXY(i, p.phase, p.walking);
      fx += p.x;
      fz += p.z;
      fn++;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
    if (fn > 0) {
      const k = damp(1.5, ctx.realDt);
      this.focus.x += (fx / fn - this.focus.x) * k;
      this.focus.z += (fz / fn - this.focus.z) * k;
      this.focus.y = this.opts.ground(this.focus.x, this.focus.z) + 1.5;
    }
    this.crowdLevel = this._formation === 'assembly' || this._formation === 'watching' ? clamp01(fn / P.length) : clamp01(moving / P.length);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
