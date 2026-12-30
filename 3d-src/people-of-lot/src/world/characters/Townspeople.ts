import * as THREE from 'three';
import { clamp01, damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, TownsFormation } from '../../core/types';
import { type Stride, type Throng, type Walls, stride as unhindered } from '../../controls/solid/throng';
import { Company, type Model, type Walker, createWalker, personStride, stride } from '../../figures/Company';
import type { Footprints } from '../../figures/Footprints';
import type { FigureMaterials } from '../../figures/material';
import { PERSON, TORCH_TIP, UNDYED } from '../../figures/people';
import { Flames } from '../../gfx/flames';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  LOCATIONS,
  MAIN_STREET,
  PASTURE,
  type Polyline,
  STALLS,
  STREETS,
  type XZ,
  buildings,
  closestOnPolyline,
  fields,
  isOpen,
  pointOnPolyline,
  squareDistance,
  streetClearance,
  toWorld,
} from '../layout';
import { doorWorld } from '../settlement/Settlement';
import type { SharedUniforms } from '../sharedUniforms';

interface Person {
  w: Walker;
  visible: boolean;
  model: number;
  tint: THREE.Color;
  /** Waypoints to follow (world xz). */
  path: XZ[];
  seg: number;
  speed: number;
  /** Ping-pong between the path ends (daily walkers). */
  loop: boolean;
  wobble: number;
  torch: boolean;
  /** Seconds left before disappearing (scatter), Infinity otherwise. */
  life: number;
  /** Heading to take when standing (radians), or null. */
  face: number | null;
  /** Seconds to wait before starting to move. */
  wait: number;
  /** Their place among everybody (see Throng), and how they get past others. */
  body: number;
  way: Stride;
  /** Their place before Lot's door. */
  slot: XZ;
}

const MAIN_DOOR_U = MAIN_STREET.cum[8];
const SQUARE_U = (MAIN_STREET.cum[4] + MAIN_STREET.cum[5]) / 2;

/** How tall each figure is, with what it carries above its head (m). */
const TALL: Partial<Record<number, number>> = { [PERSON.torch]: 2.05, [PERSON.jar]: 2.17 };

/** Sub-path of a polyline between arc lengths a and b (either direction). */
function subPath(pl: Polyline, a: number, b: number, lateral = 0): XZ[] {
  const out: XZ[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / 6));
  for (let i = 0; i <= n; i++) {
    const p = pointOnPolyline(pl, a + ((b - a) * i) / n);
    out.push([p.x - p.tz * lateral, p.z + p.tx * lateral]);
  }
  return out;
}

const facing = (fromX: number, fromZ: number, toX: number, toZ: number): number => Math.atan2(toX - fromX, toZ - fromZ);

/**
 * The townspeople: faceless figures in undyed clothes (their number, clothing
 * and behaviour are artistic reconstruction). The scene at Lot's door is shown
 * only from a distance, without any depiction of violence or of the visitors;
 * the dispersal follows 54:37 ("We blinded their eyes").
 */
export class Townspeople {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly company: Company;
  private readonly flames: Flames;
  private readonly people: Person[] = [];
  private readonly rng = createRng(1717);
  private _formation: TownsFormation = 'hidden';
  private readonly slots: XZ[];
  private readonly focus = new THREE.Vector3(LOCATIONS.lotsStreet.x, 4, LOCATIONS.lotsStreet.z);
  /** 0..1 how many torches are lit and near the crowd focus (for sound and light). */
  torchLevel = 0;
  /** 0..1 loudness of the crowd (approach / at the door). */
  crowdLevel = 0;

  constructor(
    private readonly opts: {
      shared: SharedUniforms;
      quality: QualityProfile;
      grid: HeightGrid;
      models: readonly Model[];
      materials: FigureMaterials;
      prints: Footprints;
      /** Everybody who is about, and what is solid for people. */
      throng: Throng;
      walls: Walls;
    },
  ) {
    this.object.name = 'Townspeople';
    const { quality } = opts;
    const n = quality.townspeopleCount;
    this.company = new Company({
      uniforms: opts.shared,
      models: opts.models,
      materials: opts.materials,
      prints: opts.prints,
      capacity: n,
      distances: quality.level === 'high' ? [20, 62] : quality.level === 'medium' ? [14, 48] : [9, 40],
      shadows: quality.shadows,
      ground: (x, z) => sampleGrid(opts.grid, x, z),
    });
    for (let i = 0; i < n; i++) {
      const rng = this.rng;
      this.people.push({
        w: createWalker(rng(), 0.93 + rng() * 0.12),
        visible: false,
        model: PERSON.man,
        tint: new THREE.Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.8 + rng() * 0.25),
        path: [], seg: 0, speed: 1.2, loop: false, wobble: 0, torch: false, life: Infinity, face: null, wait: 0,
        body: opts.throng.add(), way: unhindered(), slot: [0, 0],
      });
    }
    for (const m of this.company.meshes) m.userData.hotspot = 'townspeople';
    this.flames = new Flames(opts.shared, Math.ceil(n / 2));
    this.slots = this.doorSlots(n);
    this.people.forEach((p, i) => (p.slot = this.slots[i % this.slots.length]));
    this.object.add(this.company.object, this.flames.mesh);
    this.pickables.push(...this.company.meshes);
  }

  get formation(): TownsFormation {
    return this._formation;
  }

  /** Crowd positions before Lot's door, nearest first, leaving the doorway itself clear. */
  private doorSlots(n: number): XZ[] {
    const rng = createRng(3003);
    const out: XZ[] = [];
    const door = LOCATIONS.lotsDoor;
    let tries = 0;
    while (out.length < n && tries++ < n * 90) {
      const x = 118 + rng() * 60;
      const z = -4 + rng() * 17;
      if (Math.hypot(x - door.x, z - door.z) < 3.2 || !isOpen(x, z, 0.5) || this.opts.walls(x, z, 0.4)) continue;
      if (z > 11 && streetClearance(x, z).clearance > 5.5) continue;
      if (out.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 0.95)) continue;
      out.push([x, z]);
    }
    return out.sort((a, b) => Math.hypot(a[0] - door.x, a[1] - door.z) - Math.hypot(b[0] - door.x, b[1] - door.z));
  }

  setFormation(f: TownsFormation, instant = false): void {
    const prev = this._formation;
    this._formation = f;
    const rng = this.rng;
    const P = this.people;
    for (const p of P) {
      p.life = Infinity;
      p.wobble = 0;
      p.wait = 0;
    }
    switch (f) {
      case 'hidden':
        for (const p of P) p.visible = false;
        break;
      case 'daily':
        this.placeDaily(Math.round(P.length * 0.8));
        break;
      case 'assembly':
        this.placeAssembly();
        break;
      case 'approach':
        this.placeApproach(instant);
        break;
      case 'atDoor':
        P.forEach((p, i) => {
          const { slot } = p;
          // Those who are on their way go on to the end of it.
          if (prev !== 'approach' || instant || !p.visible) {
            this.men(p, i);
            this.stand(p, slot[0], slot[1]);
          }
          p.visible = true;
          p.face = facing(slot[0], slot[1], LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z);
          if (p.path.length === 0) p.w.yaw = p.face;
        });
        break;
      case 'scatter':
        P.forEach((p) => {
          if (!p.visible) return;
          const west = rng() < 0.75;
          const u0 = closestOnPolyline(MAIN_STREET, p.w.x, p.w.z).u;
          const u1 = west ? SQUARE_U - rng() * 120 : MAIN_STREET.length - 2;
          p.path = [[p.w.x, p.w.z], ...subPath(MAIN_STREET, u0, u1, (rng() - 0.5) * 4)];
          p.seg = 0;
          p.loop = false;
          p.speed = 0.7 + rng() * 1.0;
          p.wobble = 0.9 + rng() * 0.8;
          p.wait = rng() * 1.5;
          p.face = null;
          p.life = 9 + rng() * 14;
        });
        break;
    }
    this.settle(f === 'scatter' || (f === 'atDoor' && prev === 'approach' && !instant));
  }

  /** Gives everybody a place of their own, as near as there is one to where they were put; `there`: they stay where they are. */
  private settle(there: boolean): void {
    const { throng, walls } = this.opts;
    for (const p of this.people) {
      throng.resize(p.body, p.w.scale, TALL[p.model]);
      if (!there || !p.visible) throng.take(p.body);
      Object.assign(p.way, unhindered());
    }
    if (there) return;
    for (const p of this.people) {
      if (!p.visible) continue;
      [p.w.x, p.w.z] = throng.place(p.w.x, p.w.z, 0.32 * p.w.scale, p.body, walls);
      throng.put(p.body, p.w.x, p.w.z);
    }
  }

  /** By night only men come, one in three with a torch. */
  private men(p: Person, i: number): void {
    p.torch = i % 3 === 0;
    p.model = p.torch ? PERSON.torch : i % 11 === 4 ? PERSON.elder : PERSON.man;
  }

  private anyone(p: Person): void {
    const r = this.rng();
    p.torch = false;
    p.model = r < 0.4 ? PERSON.man : r < 0.76 ? PERSON.woman : r < 0.88 ? PERSON.elder : PERSON.bearer;
  }

  private stand(p: Person, x: number, z: number, face: number | null = null): void {
    p.w.x = x;
    p.w.z = z;
    p.w.gait = 0;
    p.path = [];
    p.seg = 0;
    p.face = face;
    if (face !== null) p.w.yaw = face;
  }

  private walk(p: Person, path: XZ[], speed: number, loop: boolean): void {
    p.path = path;
    p.seg = 0;
    p.loop = loop;
    p.speed = speed;
    p.face = null;
    [p.w.x, p.w.z] = path[0];
    p.w.yaw = facing(path[0][0], path[0][1], path[1][0], path[1][1]);
    p.w.gait = 1;
  }

  private placeDaily(count: number): void {
    const rng = this.rng;
    const bs = buildings();
    const { well } = LOCATIONS;
    const queue: Array<(p: Person) => void> = [];
    // Behind each stall its keeper; before it people looking at the goods.
    STALLS.forEach((s, i) => {
      const at = (along: number, out: number): XZ => [s.x + Math.cos(s.yaw) * along + Math.sin(s.yaw) * out, s.z - Math.sin(s.yaw) * along + Math.cos(s.yaw) * out];
      queue.push((p) => {
        p.model = i % 3 === 1 ? PERSON.elder : PERSON.man;
        this.stand(p, ...at((rng() - 0.5) * 1.2, -0.38), s.yaw + (rng() - 0.5) * 0.3);
      });
      for (let k = 0; k < 1 + (i % 2); k++) {
        queue.push((p) => {
          p.model = rng() < 0.55 ? PERSON.woman : PERSON.man;
          this.stand(p, ...at(-0.6 + k * 1.2 + (rng() - 0.5) * 0.4, 1.6 + rng() * 0.3), s.yaw + Math.PI + (rng() - 0.5) * 0.5);
        });
      }
    });
    // Women drawing water, and others coming and going with their jars.
    for (let k = 0; k < 5; k++) {
      const a = 0.9 + k * 1.15;
      queue.push((p) => {
        p.model = k === 2 ? PERSON.jar : PERSON.woman;
        const [x, z] = [well.x + Math.cos(a) * (2.3 + rng() * 0.5), well.z + Math.sin(a) * (2.3 + rng() * 0.5)];
        this.stand(p, x, z, facing(x, z, well.x, well.z) + (k === 2 ? 2.4 : (rng() - 0.5) * 0.8));
      });
    }
    // Small groups talking.
    for (let g = 0; g < 11; g++) {
      let cx = 0;
      let cz = 0;
      for (let t = 0; t < 30; t++) {
        const u = SQUARE_U + (rng() - 0.5) * (g < 7 ? 34 : 220);
        const q = pointOnPolyline(MAIN_STREET, u);
        [cx, cz] = g < 7 ? [(rng() - 0.5) * 42, (rng() - 0.5) * 34] : [q.x - q.tz * 1.9, q.z + q.tx * 1.9];
        if (isOpen(cx, cz, 1.2) && (g >= 7 || squareDistance(cx, cz) < -2)) break;
      }
      const size = 2 + Math.floor(rng() * 2.6);
      const turn = rng() * 6.28;
      for (let k = 0; k < size; k++) {
        const a = turn + (k / size) * Math.PI * 2 + (rng() - 0.5) * 0.3;
        queue.push((p) => {
          const [x, z] = [cx + Math.cos(a) * 0.72, cz + Math.sin(a) * 0.72];
          this.stand(p, x, z, facing(x, z, cx, cz) + (rng() - 0.5) * 0.3);
        });
      }
    }
    // A shepherd by the flock, and people at work in the fields.
    queue.push((p) => {
      p.model = PERSON.elder;
      this.stand(p, PASTURE.x + 9, PASTURE.z + 10, facing(9, 10, 0, 0));
    });

    this.people.forEach((p, i) => {
      p.visible = i < count;
      if (!p.visible) {
        p.torch = false;
        return;
      }
      this.anyone(p);
      const fixed = queue[i];
      if (fixed) {
        fixed(p);
        return;
      }
      const r = rng();
      if (r < 0.62) {
        // Walking to and fro along a street.
        const s = rng() < 0.4 ? MAIN_STREET : STREETS[Math.floor(rng() * STREETS.length)];
        const a = 2 + rng() * (s.length - 4);
        const b = Math.min(s.length - 2, Math.max(2, a + (a > s.length / 2 ? -1 : 1) * (25 + rng() * 70)));
        if (rng() < 0.14) p.model = PERSON.jar;
        this.walk(p, subPath(s, a, b, (rng() - 0.5) * (s.width - 1.5)), 0.95 + rng() * 0.45, true);
        // Somewhere along the way already.
        const at = Math.floor(rng() * (p.path.length - 1));
        p.seg = at;
        [p.w.x, p.w.z] = p.path[at];
      } else if (r < 0.86) {
        // Standing by a doorway.
        const b = bs[1 + Math.floor(rng() * (bs.length - 1))];
        const d = doorWorld(b);
        const side = (rng() < 0.5 ? -1 : 1) * (0.9 + rng() * 0.5);
        const x = d.x + d.nx * 0.95 - d.nz * side;
        const z = d.z + d.nz * 0.95 + d.nx * side;
        if (!isOpen(x, z, 0.2)) {
          this.walk(p, subPath(MAIN_STREET, 20 + rng() * 300, 60 + rng() * 280, (rng() - 0.5) * 4), 1.1, true);
          return;
        }
        this.stand(p, x, z, Math.atan2(d.nx, d.nz) + (rng() - 0.5) * 1.2);
      } else {
        // Working in the fields.
        const fs = fields();
        const f = fs[Math.floor(rng() * fs.length)];
        const [x, z] = toWorld(f, (rng() - 0.5) * f.w * 0.8, (rng() - 0.5) * f.d * 0.8);
        this.stand(p, x, z, rng() * Math.PI * 2);
      }
    });
  }

  private placeAssembly(): void {
    const rng = this.rng;
    const { square } = LOCATIONS;
    const taken: XZ[] = [];
    this.people.forEach((p, i) => {
      p.visible = i < Math.round(this.people.length * 0.85);
      p.torch = false;
      if (!p.visible) return;
      this.anyone(p);
      if (i % 7 === 0) {
        // A few still arriving along the main street, from either side.
        const west = i % 2 === 0;
        const u = SQUARE_U + (west ? -1 : 1) * (32 + rng() * 60);
        this.walk(p, subPath(MAIN_STREET, u, SQUARE_U + (west ? -1 : 1) * (14 + rng() * 9), (rng() - 0.5) * 3), 1 + rng() * 0.3, false);
        return;
      }
      for (let t = 0; t < 60; t++) {
        const x = (rng() - 0.5) * 62;
        const z = (rng() - 0.5) * 54;
        const r = Math.hypot(x - square.x, z - square.z);
        if (r < 4.5 || rng() * 40 < r - 6 || !isOpen(x, z, 0.4)) continue;
        if (squareDistance(x, z) > -0.6 && streetClearance(x, z).clearance > -0.3) continue;
        if (taken.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 0.85)) continue;
        taken.push([x, z]);
        this.stand(p, x, z, facing(x, z, square.x, square.z) + (rng() - 0.5) * 0.9);
        return;
      }
      p.visible = false;
    });
  }

  private placeApproach(instant: boolean): void {
    const rng = this.rng;
    const sources = STREETS.filter((s) => ['north', 'south', 'nw', 'ne', 'sw', 'se', 'e-lane', 'e-end'].includes(s.id));
    this.people.forEach((p, i) => {
      p.visible = true;
      this.men(p, i);
      const lat = (rng() - 0.5) * 4;
      let path: XZ[];
      const kind = rng();
      if (kind < 0.55) {
        // Along the main street from the west.
        const u = SQUARE_U - 40 + rng() * (MAIN_DOOR_U - SQUARE_U - 10);
        path = subPath(MAIN_STREET, u, MAIN_DOOR_U - 6, lat);
      } else if (kind < 0.65) {
        // From the east gate.
        path = subPath(MAIN_STREET, MAIN_STREET.length - rng() * 20, MAIN_DOOR_U + 8, lat * 0.6);
      } else {
        // Out of a side street and on along the main street.
        const s = sources[Math.floor(rng() * sources.length)];
        const u = 10 + rng() * (s.length - 14);
        const joins = closestOnPolyline(MAIN_STREET, s.pts[0][0], s.pts[0][1]).u;
        path = [...subPath(s, u, 0, lat * 0.25), ...subPath(MAIN_STREET, joins, MAIN_DOOR_U - 6, lat)];
      }
      this.walk(p, path, 1.5 + rng() * 0.7, false);
      p.wait = instant ? 0 : rng() * 6;
    });
    // Whoever comes first goes on to the door, so that nobody has to push through those who stand there already.
    const free = [...this.slots];
    const door = LOCATIONS.lotsDoor.x;
    const arrival = (p: Person): number => p.wait + p.path.reduce((l, [x, z], i, all) => (i ? l + Math.hypot(x - all[i - 1][0], z - all[i - 1][1]) : 0), 0) / p.speed;
    for (const { p } of this.people.map((q) => ({ p: q, at: arrival(q) })).sort((a, b) => a.at - b.at)) {
      const from = Math.sign(p.path[0][0] - door);
      let best = 0;
      let least = Infinity;
      free.forEach(([x], k) => {
        // Not beyond the door, where the others come from.
        const cost = k + Math.max(0, (door - x) * from - 2) * 6;
        if (cost < least) [least, best] = [cost, k];
      });
      p.slot = free.length > 1 ? free.splice(best, 1)[0] : free[0];
      p.path.push(p.slot);
    }
  }

  /** One step along the path, round whoever and whatever stands in the way. */
  private follow(p: Person, dt: number, time: number): void {
    const { path, way, w } = p;
    const { throng, walls } = this.opts;
    for (; p.seg < path.length - 1; p.seg++) {
      let [tx, tz] = path[p.seg + 1];
      const d = Math.hypot(tx - w.x, tz - w.z);
      if (p.seg < path.length - 2) {
        // On to the next point, also when stepping aside has led past this one or somebody stands there.
        const [nx, nz] = path[p.seg + 2];
        if (d < 0.25 || (d < 3 && (way.stuck > 0.4 || (nx - tx) * (w.x - tx) + (nz - tz) * (w.z - tz) > 0))) continue;
      } else if (d < 0.02 || (d < 1.5 && way.stuck > 1)) continue;
      if (p.wobble > 0) {
        // Stumbling, as if unable to see the way (54:37) — artistic.
        const off = Math.atan2(tx - w.x, tz - w.z) + Math.sin(time * 1.7 + w.seed * 30) * 0.6 * p.wobble;
        [tx, tz] = [w.x + Math.sin(off) * 2, w.z + Math.cos(off) * 2];
      }
      const { x, z } = w;
      const went = throng.walk(p.body, w, tx, tz, p.speed * dt, dt, way, walls);
      if (went > 0) w.yaw += wrapAngle(Math.atan2(w.x - x, w.z - z) - w.yaw) * damp(6, dt);
      // Where there is no getting on at all, they turn back.
      if (p.loop && way.stuck > 3) break;
      return;
    }
    way.stuck = 0;
    throng.heads(p.body, NaN);
    if (p.loop) {
      // From where they are, back along the way they came.
      p.path.reverse();
      p.seg = Math.max(0, p.path.length - 1 - p.seg - 1);
    }
  }

  /** Centre of the visible crowd (for camera framing). */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.focus);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const P = this.people;
    let fx = 0;
    let fz = 0;
    let fn = 0;
    let moving = 0;
    this.company.begin(ctx.camera, ctx.time);
    this.flames.begin();
    for (const p of P) {
      const w = p.w;
      if (p.visible && p.life !== Infinity) {
        p.life -= dt;
        if (p.life <= 0) {
          p.visible = false;
          this.opts.throng.take(p.body);
        }
      }
      if (!p.visible) continue;
      const [wasX, wasZ] = [w.x, w.z];
      if (p.wait > 0) p.wait -= dt;
      else if (p.path.length > 1 && p.seg < p.path.length - 1) {
        if (dt > 0) this.follow(p, dt, ctx.time);
      } else if (p.face !== null) {
        w.yaw += wrapAngle(p.face - w.yaw) * damp(3, dt);
      }
      w.stride = personStride(p.speed);
      stride(w, Math.min(1, Math.hypot(w.x - wasX, w.z - wasZ)), dt);
      if (w.gait > 0.3) moving++;
      const y = this.company.add(p.model, w, p.tint);
      if (p.torch) {
        const s = Math.sin(w.yaw) * w.scale;
        const c = Math.cos(w.yaw) * w.scale;
        this.flames.add(w.x + c * TORCH_TIP[0] + s * TORCH_TIP[2], y + TORCH_TIP[1] * w.scale - 0.03, w.z - s * TORCH_TIP[0] + c * TORCH_TIP[2], 0.42 + 0.1 * w.seed, w.seed);
        fx += w.x;
        fz += w.z;
        fn++;
      }
    }
    this.company.end();
    this.flames.end();
    if (fn > 0) {
      const k = damp(1.5, ctx.realDt);
      this.focus.x += (fx / fn - this.focus.x) * k;
      this.focus.z += (fz / fn - this.focus.z) * k;
      this.focus.y = sampleGrid(this.opts.grid, this.focus.x, this.focus.z) + 1.5;
    }
    const crowdForm = this._formation === 'approach' || this._formation === 'atDoor' || this._formation === 'scatter';
    this.torchLevel = clamp01(fn / 20);
    this.crowdLevel = crowdForm ? clamp01((moving + (this._formation === 'atDoor' ? P.length * 0.5 : 0)) / P.length) : 0;
  }

  /** World position of the crowd's torches' centre (for the torch light). */
  get torchCentre(): THREE.Vector3 {
    return this.focus;
  }

  dispose(): void {
    this.company.dispose();
    this.flames.dispose();
    this.object.removeFromParent();
  }
}
