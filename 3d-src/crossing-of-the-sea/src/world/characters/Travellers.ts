import * as THREE from 'three';
import { clamp, damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { Company, type Model, type Walker, createWalker, stride } from '../../figures/Company';
import type { Footprints } from '../../figures/Footprints';
import type { FigureMaterials } from '../../figures/material';
import { PERSON, TORCH_TIP } from '../../figures/people';
import { Flames } from '../../gfx/flames';
import type { XZ } from '../layout';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { CART, Carts } from './Cart';
import { Route } from './Route';

export type FormationSpec =
  | { mode: 'hidden' }
  /** Stream moving forward along the route between tail and head (wrapping), e.g. a column on the move. */
  | { mode: 'flow'; tail: number; head: number; width: (u: number) => number; speed: number }
  /** Gathered group spread between tail and head, standing. */
  | { mode: 'idle'; tail: number; head: number; width: (u: number) => number; face?: XZ }
  /** Scattered around a centre (e.g. among the tents), some gathered around the fires. */
  | { mode: 'scatter' };

export interface VariantSpec {
  /** Index into the models, or a cart with its driver and two horses. */
  model: number | 'cart';
  /** Another model by night (someone with a torch). */
  night?: number;
  /** Share of all agents (weights are normalised). */
  weight: number;
  tints: readonly number[];
  scale: readonly [number, number];
  /** Speed against the formation's. */
  pace?: number;
  /** Animals that keep together: how many to a flock. */
  flock?: number;
}

/** What every group of figures shares. */
export interface Cast {
  shared: SharedUniforms;
  quality: QualityProfile;
  materials: FigureMaterials;
  prints: Footprints;
  /** Height of the ground as it is drawn. */
  ground: (x: number, z: number) => number;
}

interface Agent {
  kind: VariantSpec;
  w: Walker;
  tint: THREE.Color;
  rank: number;
  lateral: number;
  u: number;
  speedK: number;
  vis: number;
  visTarget: number;
  scatterX: number;
  scatterZ: number;
  scatterYaw: number;
  y: number;
  moving: number;
  covered: boolean;
  /** Seconds before setting off, and whether still on the way to a place in the formation. */
  wait: number;
  joining: boolean;
  /** Placed anew: the next step is measured from there. */
  fresh: boolean;
  /** Carts: metres rolled, and the two horses. */
  rolled: number;
  team: [Walker, Walker] | null;
}

const HURRY = 3.4; // m/s when moving between formations (artistic)
const TAU = Math.PI * 2;
/** Turns two whole numbers into evenly spread places that never line up. */
const spread = (i: number, k: number): number => (0.5 + i * k) % 1;

/**
 * A group travelling along a route: who is where. The figures themselves are
 * drawn by the company (figures/Company.ts), which sets every foot on the ground
 * and leaves its print.
 */
export class Travellers {
  readonly group = new THREE.Group();
  readonly route: Route;
  /** For picking. */
  readonly meshes: THREE.Object3D[];
  private readonly agents: Agent[] = [];
  private spec: FormationSpec = { mode: 'hidden' };
  private readonly tmp = { x: 0, z: 0, tx: 0, tz: 0 };
  private readonly company: Company;
  private readonly drivers: Company | null = null;
  private readonly carts: Carts | null = null;
  private readonly flames: Flames;
  private night = false;
  /** Set by owners: returns true if the agent at (x, z) is covered by water. */
  coverTest: ((x: number, z: number) => boolean) | null = null;

  constructor(
    private readonly cast: Cast,
    routePoints: ReadonlyArray<XZ>,
    models: readonly Model[],
    /** Index of the horse that draws carts. */
    private readonly horse: number,
    variants: readonly VariantSpec[],
    count: number,
    seed: number,
    hotspot: string,
  ) {
    const { shared, quality } = cast;
    this.route = new Route(routePoints);
    const uniforms = kitUniforms(shared);
    const distances = quality.level === 'high' ? [16, 46, 130] : quality.level === 'medium' ? [11, 34, 95] : [8, 26, 70];
    const common = { uniforms, materials: cast.materials, distances, shadows: quality.shadows, prints: cast.prints };
    this.company = new Company({ ...common, models, capacity: count + 40, ground: cast.ground });
    this.group.add(this.company.object);

    const rng = createRng(seed);
    const total = variants.reduce((a, v) => a + v.weight, 0);
    let order = 0;
    for (const kind of variants) {
      const n = Math.max(1, Math.round((count * kind.weight) / total));
      let rank = 0;
      let lateral = 0;
      for (let i = 0; i < n; i++) {
        if (!kind.flock || i % kind.flock === 0) {
          order++;
          rank = spread(order, 0.7548776662);
          lateral = spread(order, 0.569840291) * 2 - 1;
        }
        const near = kind.flock ? 1 : 0;
        const w = createWalker(rng(), kind.scale[0] + rng() * (kind.scale[1] - kind.scale[0]));
        this.agents.push({
          kind,
          w,
          tint: new THREE.Color().setHex(kind.tints[Math.floor(rng() * kind.tints.length)]).multiplyScalar(0.84 + rng() * 0.3),
          rank: clamp(rank + near * (rng() - 0.5) * 0.02, 0, 0.9999),
          lateral: clamp(lateral * (near ? 0.85 : 1) + (rng() - 0.5) * (near ? 0.24 : 0.08), -1, 1),
          u: 0,
          speedK: near ? 1 : 0.92 + rng() * 0.16,
          vis: 0,
          visTarget: 0,
          scatterX: 0,
          scatterZ: 0,
          scatterYaw: rng() * TAU,
          y: -1000,
          moving: 0,
          covered: false,
          wait: 0,
          joining: false,
          fresh: true,
          rolled: rng() * 3,
          team: kind.model === 'cart' ? [createWalker(rng(), 1), createWalker(rng(), 0.98)] : null,
        });
      }
    }
    const carts = this.agents.filter((a) => a.team).length;
    if (carts) {
      this.carts = new Carts(shared, carts, quality.shadows);
      this.drivers = new Company({ ...common, models: [models[PERSON.man]], capacity: carts, ground: (x, z) => cast.ground(x, z) + CART.floor });
      this.group.add(this.carts.object, this.drivers.object);
    }
    this.flames = new Flames(uniforms, Math.max(1, this.agents.filter((a) => a.kind.night !== undefined).length));
    this.group.add(this.flames.mesh);
    this.meshes = [...this.company.meshes, ...(this.carts?.meshes ?? []), ...(this.drivers?.meshes ?? [])];
    for (const m of this.meshes) m.userData.hotspot = hotspot;
  }

  /** Places for the 'scatter' formation: around the centre, or near one of the hearths and facing it. */
  prepareScatter(centre: XZ, radius: number, hearths: readonly XZ[], accept: (x: number, z: number) => boolean, seed: number): void {
    const rng = createRng(seed);
    const taken: XZ[] = [];
    let flock: XZ | null = null;
    this.agents.forEach((a, i) => {
      const beast = !!a.kind.flock || (typeof a.kind.model === 'number' && a.kind.model > PERSON.soldier);
      const hearth = !beast && hearths.length && rng() < 0.42 ? hearths[Math.floor(rng() * hearths.length)] : null;
      if (a.kind.flock && i % a.kind.flock === 0) flock = null;
      for (let tries = 0; tries < 40; tries++) {
        const ang = rng() * TAU;
        const from: XZ = hearth ?? (a.kind.flock && flock ? flock : centre);
        const r = hearth ? 2.5 + rng() * 5.5 : a.kind.flock && flock ? 1 + rng() * 6.5 : Math.sqrt(rng()) * radius;
        const x = from.x + Math.cos(ang) * r;
        const z = from.z + Math.sin(ang) * r;
        const room = beast ? 1.3 : 0.75;
        if (!accept(x, z) || taken.some((t) => Math.hypot(t.x - x, t.z - z) < room)) continue;
        a.scatterX = x;
        a.scatterZ = z;
        if (hearth) a.scatterYaw = Math.atan2(hearth.x - x, hearth.z - z) + (rng() - 0.5) * 0.5;
        taken.push({ x, z });
        if (a.kind.flock && !flock) flock = { x, z };
        break;
      }
    });
  }

  private targetU(a: Agent, spec: FormationSpec): number {
    if (spec.mode === 'flow' || spec.mode === 'idle') return spec.tail + a.rank * (spec.head - spec.tail);
    return a.u;
  }

  /** Apply a formation. With `instant`, everyone is placed immediately. */
  applyFormation(spec: FormationSpec, instant: boolean): void {
    const from = this.spec.mode;
    this.spec = spec;
    for (const a of this.agents) {
      a.covered = false;
      a.wait = 0;
      a.joining = false;
      if (spec.mode === 'hidden') {
        a.visTarget = 0;
        if (instant) a.vis = 0;
        continue;
      }
      a.visTarget = 1;
      if (instant) {
        a.vis = 1;
        a.u = this.targetU(a, spec);
        a.w.gait = spec.mode === 'flow' ? 1 : 0;
        a.moving = a.w.gait;
        this.place(a);
      } else if (a.vis < 0.05) {
        // Not on screen before: start in place rather than walking from elsewhere.
        a.u = this.targetU(a, spec);
        this.place(a);
      } else if (from === 'scatter' && spec.mode === 'flow') {
        // Breaking camp: one after another they leave their places and fall in.
        a.u = clamp(this.route.project(a.w.x, a.w.z), spec.tail, spec.head);
        a.wait = a.rank * 9;
        a.joining = true;
      }
    }
  }

  /** Puts an agent straight into its place in the formation. */
  private place(a: Agent): void {
    const { spec, tmp } = this;
    a.fresh = true;
    if (spec.mode === 'scatter') {
      a.w.x = a.scatterX;
      a.w.z = a.scatterZ;
    } else if (spec.mode !== 'hidden') {
      this.route.sample(a.u, tmp);
      const lat = a.lateral * spec.width(a.u) * 0.5;
      a.w.x = tmp.x - tmp.tz * lat;
      a.w.z = tmp.z + tmp.tx * lat;
    }
    a.y = this.cast.ground(a.w.x, a.w.z);
  }

  /** Torches are carried by night. */
  setNight(night: boolean): void {
    this.night = night;
  }

  /** Average position of the visible members. */
  focus(out: THREE.Vector3): THREE.Vector3 {
    let x = 0;
    let y = 0;
    let z = 0;
    let n = 0;
    for (const a of this.agents) {
      if (a.vis < 0.3) continue;
      x += a.w.x;
      y += a.y;
      z += a.w.z;
      n++;
    }
    if (n === 0) return out;
    return out.set(x / n, y / n + 1, z / n);
  }

  get visibleFraction(): number {
    let v = 0;
    for (const a of this.agents) v += a.vis;
    return this.agents.length ? v / this.agents.length : 0;
  }

  /** Fraction of visible agents currently moving (for dust and audio). */
  get movingFraction(): number {
    let v = 0;
    for (const a of this.agents) v += a.moving * a.vis;
    return this.agents.length ? v / this.agents.length : 0;
  }

  /** Positions of a few moving agents (for dust emitters). */
  sampleMoving(out: THREE.Vector3[]): number {
    const every = Math.max(1, Math.floor(this.agents.length / out.length));
    let n = 0;
    for (let i = 0; i < this.agents.length && n < out.length; i += every) {
      const a = this.agents[i];
      if (a.vis > 0.5 && a.moving > 0.3) out[n++].set(a.w.x, a.y, a.w.z);
    }
    return n;
  }

  update(dt: number, time: number, camera: THREE.Camera): void {
    const spec = this.spec;
    const tmp = this.tmp;
    this.company.begin(camera, time);
    this.drivers?.begin(camera, time);
    this.carts?.begin();
    this.flames.begin();
    for (const a of this.agents) {
      a.vis += (a.visTarget - a.vis) * damp(a.visTarget > a.vis ? 2.5 : 4, dt);
      if (a.vis < 0.004 && a.visTarget === 0) {
        a.vis = 0;
        continue;
      }
      let px: number;
      let pz: number;
      let yaw: number;
      if (a.wait > 0) {
        a.wait -= dt;
        this.step(a, a.w.x, a.w.z, a.w.yaw, dt);
        this.draw(a);
        continue;
      }
      const pace = a.speedK * (a.kind.pace ?? 1);
      if (spec.mode === 'scatter') {
        px = a.scatterX;
        pz = a.scatterZ;
        yaw = a.scatterYaw;
      } else {
        if (spec.mode === 'flow') {
          if (a.u < spec.tail - 5 || a.u > spec.head + 5) {
            // Hurry into the stream.
            const d = clamp(a.u, spec.tail, spec.head) - a.u;
            a.u += Math.sign(d) * Math.min(Math.abs(d), HURRY * pace * dt);
          } else {
            a.u += spec.speed * pace * dt;
            if (a.u > spec.head) {
              // Come in again at the tail without popping.
              a.u -= spec.head - spec.tail;
              a.vis = 0;
              a.fresh = true;
            }
          }
        } else if (spec.mode === 'idle') {
          const d = this.targetU(a, spec) - a.u;
          if (Math.abs(d) > 0.05) a.u += Math.sign(d) * Math.min(Math.abs(d), HURRY * pace * dt);
        }
        this.route.sample(a.u, tmp);
        const lat = a.lateral * (spec.mode === 'hidden' ? 0 : spec.width(a.u)) * 0.5;
        px = tmp.x - tmp.tz * lat;
        pz = tmp.z + tmp.tx * lat;
        yaw = Math.atan2(tmp.tx, tmp.tz);
        if (spec.mode === 'idle' && spec.face) yaw = Math.atan2(spec.face.x - px, spec.face.z - pz) + Math.sin(a.w.seed * 40) * 0.5;
      }
      if (a.joining) {
        // Walk over to the moving place in the column instead of appearing in it.
        const [dx, dz] = [px - a.w.x, pz - a.w.z];
        const far = Math.hypot(dx, dz);
        const go = 2.3 * pace * dt;
        if (far <= go * 1.5) a.joining = false;
        else {
          px = a.w.x + (dx / far) * go;
          pz = a.w.z + (dz / far) * go;
        }
      }
      this.step(a, px, pz, yaw, dt);
      if (this.coverTest && !a.covered && a.vis > 0.1 && this.coverTest(px, pz)) {
        a.covered = true;
        a.visTarget = 0;
      }
      this.draw(a);
    }
    this.company.end();
    this.drivers?.end();
    this.carts?.end();
    this.flames.end();
  }

  /** Moves an agent to a point, turning and stepping by the ground it covers. */
  private step(a: Agent, px: number, pz: number, yaw: number, dt: number): void {
    const { w } = a;
    const fresh = a.fresh || Math.hypot(px - w.x, pz - w.z) > 6;
    a.fresh = false;
    const dx = fresh ? 0 : px - w.x;
    const dz = fresh ? 0 : pz - w.z;
    const moved = Math.hypot(dx, dz);
    const speed = dt > 0 ? moved / dt : 0;
    const walking = speed > 0.15;
    const heading = walking ? Math.atan2(dx, dz) : yaw;
    if (fresh) w.yaw = yaw;
    else w.yaw += wrapAngle(heading - w.yaw) * damp(walking ? 4 : 2, dt);
    w.x = px;
    w.z = pz;
    const { model } = a.kind;
    const base = model === 'cart' ? 1.4 : this.company.strideOf(model);
    // Longer strides at a faster pace, for people and beasts alike.
    if (walking) w.stride += (Math.min(base * 1.75, base * (0.5 + 0.42 * (speed / w.scale / base) ** 0.8)) - w.stride) * damp(3, dt);
    if (!fresh) {
      stride(w, moved, dt);
      a.rolled += moved;
    }
    a.moving += ((walking ? 1 : 0) - a.moving) * damp(4, dt);
    w.fade = clamp(a.vis * 1.05, 0, 1);
    if (a.team) {
      const [sx, fz] = CART.horses;
      const sin = Math.sin(w.yaw);
      const cos = Math.cos(w.yaw);
      a.team.forEach((h, i) => {
        const side = i ? sx : -sx;
        h.x = w.x + sin * fz + cos * side;
        h.z = w.z + cos * fz - sin * side;
        h.yaw = w.yaw;
        h.fade = w.fade;
        h.stride = Math.min(2.7, 1.5 * (0.5 + 0.42 * (speed / 1.5) ** 0.8));
        if (!fresh) stride(h, moved, dt);
      });
    }
  }

  private draw(a: Agent): void {
    const { w, kind } = a;
    if (kind.model === 'cart' && a.team) {
      a.y = this.cast.ground(w.x, w.z);
      if (w.fade < 0.4) return;
      const ahead = this.cast.ground(w.x + Math.sin(w.yaw) * 2.6, w.z + Math.cos(w.yaw) * 2.6);
      this.carts?.add(w.x, a.y, w.z, w.yaw, Math.atan2(ahead - a.y, 2.6), a.rolled);
      const gait = w.gait;
      w.gait = 0;
      const at = { x: w.x, z: w.z };
      w.x += Math.sin(w.yaw) * 0.22;
      w.z += Math.cos(w.yaw) * 0.22;
      this.drivers?.add(0, w, a.tint);
      Object.assign(w, at, { gait });
      for (const h of a.team) this.company.add(this.horse, h, a.tint);
      return;
    }
    const torch = this.night && kind.night !== undefined;
    a.y = this.company.add(torch ? (kind.night as number) : (kind.model as number), w, a.tint);
    if (torch && w.fade > 0.5) {
      const [tx, ty, tz] = TORCH_TIP;
      const s = w.scale;
      const sin = Math.sin(w.yaw);
      const cos = Math.cos(w.yaw);
      this.flames.add(w.x + (cos * tx + sin * tz) * s, a.y + ty * s, w.z + (cos * tz - sin * tx) * s, 0.34, w.seed);
    }
  }

  dispose(): void {
    this.company.dispose();
    this.drivers?.dispose();
    this.carts?.dispose();
    this.flames.dispose();
    this.group.removeFromParent();
  }
}
