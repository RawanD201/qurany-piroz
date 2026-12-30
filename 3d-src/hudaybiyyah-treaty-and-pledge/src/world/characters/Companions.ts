import * as THREE from 'three';
import { type Blocked, cleared } from '../../controls/solid/detour';
import { PERSON, thinned } from '../../controls/solid/throng';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { CompanionFormation, FrameContext, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, type Slot, campSlots, hadyGatherSlots, meetingSeats, meetingWatchSlots, onPledgeWay, pledgeSlots } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { type Column, type ColumnKind, type ColumnPose } from './column';
import { type Crowd, type Group, type Mover, SEATED, STAND_ROOM, mover, roomy } from './crowd';
import { IHRAM_COLORS, figureMaterial } from './figures';
import { pilgrimGeometry, seatedGeometry } from './pilgrim';

type Mode = 'hidden' | 'column' | 'walk' | 'slot';

interface Person extends Mover {
  mode: Mode;
  /** Target place and pose. */
  tx: number;
  tz: number;
  tface: number;
  tsit: boolean;
  sit: boolean;
  speed: number;
  wait: number;
  phase: number;
  walking: number;
  /** Column placement. */
  rank: number;
  lateral: number;
  /** Optional repeating errand (to the well, or to the tree for the pledge). */
  errand: Errand | null;
}

interface Errand {
  /** Waypoints out and back (world xz); the person returns to its slot afterwards. */
  path: Array<[number, number]>;
  /** How far to the side of the way out the way back lies (m). */
  aside: number;
  /** Seconds to pause at the far end. */
  pause: number;
  /** Seconds between errands. */
  interval: [number, number];
  stage: number;
  timer: number;
  /** Heading to face while pausing (radians), or null. */
  face: number | null;
}

/** How many people take part in the visible line of those coming forward to pledge. */
const PLEDGE_LINE = 18;

/**
 * The companions as faceless silhouettes in white ihram. Their number is far
 * smaller than the 1,300–1,500 given in the reports (Bukhari 4150–4155), and
 * all positions and movements are reconstruction.
 */
export class Companions implements Group {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly standing: THREE.InstancedMesh;
  private readonly seated: THREE.InstancedMesh;
  private readonly walkStand: THREE.InstancedBufferAttribute;
  private readonly walkSeat: THREE.InstancedBufferAttribute;
  private readonly people: Person[] = [];
  /** Those who are shown now. */
  private here: Person[] = [];
  private readonly rng = createRng(1400);
  private _formation: CompanionFormation = 'hidden';
  private readonly n: number;
  private readonly walls: Blocked;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);

  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly pose: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };
  private readonly centroid = new THREE.Vector3();
  /** 0..1 how many people are walking in a column (for sound). */
  columnLevel = 0;

  constructor(
    private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; column: Column; walls?: Blocked },
  ) {
    this.walls = opts.walls ?? (() => false);
    this.object.name = 'Companions';
    const n = opts.quality.companionCount;
    this.n = n;
    const make = (geo: THREE.BufferGeometry, name: string) => {
      const attr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
      attr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aWalk', attr);
      const mesh = new THREE.InstancedMesh(geo, figureMaterial(opts.shared, name), n);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
      mesh.receiveShadow = false;
      mesh.frustumCulled = false;
      mesh.userData.hotspot = 'companions';
      // Instances move far from where they started: keep the raycast bounds global.
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      for (let i = 0; i < n; i++) {
        mesh.setColorAt(i, IHRAM_COLORS[i % IHRAM_COLORS.length]);
        mesh.setMatrixAt(i, this.zero);
      }
      return { mesh, attr };
    };
    const lite = opts.quality.level !== 'high';
    const st = make(pilgrimGeometry(lite), 'Companions');
    const se = make(seatedGeometry(lite), 'CompanionsSeated');
    this.standing = st.mesh;
    this.walkStand = st.attr;
    this.seated = se.mesh;
    this.walkSeat = se.attr;
    // Column places: rows of four, with a little irregularity.
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 4);
      const lane = (i % 4) - 1.5;
      this.people.push({
        ...mover(), mode: 'hidden', tx: 0, tz: 0, tface: 0, tsit: false, sit: false,
        speed: 1.3, wait: 0, phase: this.rng() * 10, walking: 0,
        rank: 14 + row * 1.55 + (this.rng() - 0.5) * 0.6,
        lateral: lane * 0.95 + (this.rng() - 0.5) * 0.2,
        errand: null,
      });
    }
    this.object.add(this.standing, this.seated);
    this.pickables.push(this.standing, this.seated);
  }

  get formation(): CompanionFormation {
    return this._formation;
  }

  /** Length of the column of people (metres), for placing camels alongside. */
  get columnLength(): number {
    return 14 + Math.ceil(this.n / 4) * 1.55;
  }

  private slotsFor(f: CompanionFormation): Slot[] {
    const n = this.n;
    const tentCount = this.opts.quality.tentCount;
    switch (f) {
      case 'camp':
        return campSlots(n, tentCount);
      case 'grief':
        return campSlots(n, tentCount).map((s) => ({ ...s, sit: true }));
      case 'treaty': {
        // A few companions sit on the hosts' side of the meeting place; others watch from a distance.
        const hosts = meetingSeats().hosts.slice(0, 3);
        const watch = Math.min(36, Math.floor(n * 0.16));
        return [...hosts, ...meetingWatchSlots(watch), ...campSlots(n - watch - hosts.length, tentCount)];
      }
      case 'sacrifice': {
        const by = Math.floor(n * 0.55);
        return [...hadyGatherSlots(by), ...campSlots(n - by, tentCount, 202).map((s) => ({ ...s, sit: false }))];
      }
      case 'pledge':
        return pledgeSlots(n);
      default:
        return [];
    }
  }

  shown(): readonly Person[] {
    return this.here;
  }

  /** Sits down or gets up: whoever sits takes up another room, and stays where he is. */
  private seat(p: Person, sit: boolean): void {
    p.sit = sit;
    p.body.shape = sit ? SEATED : PERSON;
    p.body.yields = sit ? 0.12 : 1;
  }

  setFormation(f: CompanionFormation, instant = false): void {
    this.form(f, instant);
    this.here = this.people.filter((p) => p.mode !== 'hidden');
  }

  private form(f: CompanionFormation, instant: boolean): void {
    const prev = this._formation;
    this._formation = f;
    const columnKinds: CompanionFormation[] = ['journey', 'departing', 'nextYear'];
    if (f === 'hidden') {
      for (const p of this.people) p.mode = 'hidden';
      return;
    }
    if (columnKinds.includes(f)) {
      for (const p of this.people) {
        p.mode = 'column';
        p.errand = null;
        this.seat(p, false);
        this.opts.column.pose(p.rank, p.lateral, this.pose);
        Object.assign(p.body, { x: this.pose.x, z: this.pose.z, yaw: this.pose.heading });
        p.fresh = false;
      }
      return;
    }
    // Room for everyone, and in the pledge an open way to the tree.
    const slots = roomy(this.slotsFor(f), false, f === 'pledge' ? (x, z, r) => this.walls(x, z, r) || onPledgeWay(x, z, r) : this.walls);
    const t = LOCATIONS.tree;
    const toCamp = Math.atan2(-t.x, -t.z);
    const dx = Math.sin(toCamp);
    const dz = Math.cos(toCamp);
    this.people.forEach((p, i) => {
      const s = slots[i] ?? slots[i % Math.max(1, slots.length)];
      p.tx = s.x;
      p.tz = s.z;
      p.tface = s.face;
      p.tsit = s.sit;
      p.errand = null;
      const wasHidden = p.mode === 'hidden' || prev === 'hidden';
      if (instant || wasHidden) {
        p.mode = 'slot';
        Object.assign(p.body, { x: s.x, z: s.z, yaw: s.face });
        this.seat(p, s.sit);
        p.walking = 0;
        p.fresh = true;
      } else {
        const d = Math.hypot(s.x - p.body.x, s.z - p.body.z);
        p.mode = d < 0.4 ? 'slot' : 'walk';
        p.wait = d < 0.4 ? 0 : this.rng() * 3.5;
        p.speed = (1.25 + this.rng() * 0.35) * Math.min(2, Math.max(1, d / 70));
        this.seat(p, p.mode === 'slot' && s.sit);
      }
      // Errands: some fetch water in the camp; in the pledge a line comes forward to the tree.
      if (f === 'camp' && i % 19 === 7) {
        p.errand = {
          path: [[LOCATIONS.well.x + 3, LOCATIONS.well.z - 2]],
          aside: 0,
          pause: 4,
          interval: [14, 30],
          stage: 0,
          timer: 4 + this.rng() * 20,
          face: null,
        };
      }
      if (f === 'pledge' && i < PLEDGE_LINE) {
        const lat = (this.rng() - 0.5) * 1.2;
        p.errand = {
          path: [
            [t.x + dx * 13 - dz * lat, t.z + dz * 13 + dx * lat],
            [t.x + dx * 2.1 - dz * lat * 0.3, t.z + dz * 2.1 + dx * lat * 0.3],
          ],
          aside: 2.2,
          pause: 1.8,
          interval: [6, 14],
          stage: 0,
          timer: (instant ? 0 : 6) + i * 2.6,
          face: Math.atan2(t.x - (t.x + dx * 2.1), t.z - (t.z + dz * 2.1)),
        };
      }
    });
  }

  /** Centre of the visible people (or of the column) for follow shots. */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    let x = 0;
    let z = 0;
    const n = this.here.length;
    if (n && this.opts.column.kind && this.here[0].mode === 'column') {
      // Follow the front part of the column rather than its middle.
      ({ x, z } = this.opts.column.pose(this.columnLength * 0.3, 0, this.pose));
    } else {
      for (const p of this.here) {
        x += p.body.x / n;
        z += p.body.z / n;
      }
    }
    if (n) this.centroid.set(x, sampleGrid(this.opts.grid, x, z) + 1.6, z);
    return out.copy(this.centroid);
  }

  step(ctx: FrameContext, crowd: Crowd): void {
    const dt = ctx.dt;
    const col = this.opts.column;
    const { throng } = crowd;
    let colMoving = 0;
    for (const p of this.here) {
      const b = p.body;
      let moving = false;
      if (p.mode === 'column') {
        const speed = col.speed;
        moving = crowd.keepUp(b, col.pose(p.rank, p.lateral, this.pose), speed, dt);
        if (moving) colMoving++;
      } else if (p.mode === 'walk') {
        if (p.wait > 0) p.wait -= dt;
        else moving = this.stepTowards(p, p.tx, p.tz, dt, crowd);
        if (!moving && p.wait <= 0) this.arrive(p);
      } else if (p.errand && p.errand.stage > 0) moving = this.runErrand(p, dt, crowd);
      else if (Math.hypot(p.tx - b.x, p.tz - b.z) > 0.6) {
        // He made room for somebody, and goes back to his place.
        p.speed = 0.8;
        moving = this.stepTowards(p, p.tx, p.tz, dt, crowd);
        if (!moving) this.arrive(p);
      } else {
        throng.rest(b);
        throng.turn(b, b.yaw + wrapAngle(p.tface - b.yaw) * damp(3, dt));
        if (p.errand) moving = this.runErrand(p, dt, crowd);
      }
      p.walking += ((moving ? 1 : 0) - p.walking) * damp(6, dt);
      if (moving) p.phase += dt * 6.2 * Math.min(1.6, p.speed / 1.3);
    }
    this.columnLevel = colMoving / Math.max(1, this.n);
  }

  /** Has come to his place, or as near to it as others leave room. */
  private arrive(p: Person): void {
    p.mode = 'slot';
    p.tx = p.body.x;
    p.tz = p.body.z;
    this.seat(p, p.tsit);
  }

  write(): void {
    // Visible people are packed at the front of each instanced mesh, so hidden ones cost nothing to draw.
    let nStand = 0;
    let nSeat = 0;
    for (const p of this.here) {
      const { x, z, yaw } = p.body;
      const seated = p.sit && p.walking < 0.2;
      this.q.setFromAxisAngle(this.up, yaw);
      this.v.set(x, sampleGrid(this.opts.grid, x, z), z);
      this.m.compose(this.v, this.q, this.s);
      if (seated) {
        this.seated.setMatrixAt(nSeat, this.m);
        this.walkSeat.setXY(nSeat++, p.phase, 0);
      } else {
        this.standing.setMatrixAt(nStand, this.m);
        this.walkStand.setXY(nStand++, p.phase, p.walking);
      }
    }
    this.standing.count = nStand;
    this.seated.count = nSeat;
    this.standing.instanceMatrix.needsUpdate = true;
    this.seated.instanceMatrix.needsUpdate = true;
    this.walkStand.needsUpdate = true;
    this.walkSeat.needsUpdate = true;
  }

  /** Moves towards (x, z), round whoever and whatever is in the way; returns true while still on the way. */
  private stepTowards(p: Person, x: number, z: number, dt: number, crowd: Crowd): boolean {
    const b = p.body;
    const d = Math.hypot(x - b.x, z - b.z);
    // Where others stand already, near enough will do.
    if (d < 0.25 || (d < 3 && b.stuck > 1.5) || b.stuck > 20) {
      b.stuck = 0;
      crowd.throng.rest(b);
      return false;
    }
    if (p.sit) this.seat(p, false);
    const [x0, z0] = [b.x, b.z];
    crowd.throng.walk(b, x, z, p.speed, dt);
    const [dx, dz] = [b.x - x0, b.z - z0];
    if (Math.hypot(dx, dz) > dt * 0.2) crowd.throng.turn(b, b.yaw + wrapAngle(Math.atan2(dx, dz) - b.yaw) * damp(6, dt));
    return true;
  }

  /** Errand state machine: wait → walk the path out → pause → walk back → wait. */
  private runErrand(p: Person, dt: number, crowd: Crowd): boolean {
    const e = p.errand as Errand;
    if (e.stage === 0) {
      e.timer -= dt;
      if (e.timer > 0) return false;
      e.stage = 1;
      // A long way through the camp is led around the tents.
      if (e.path.length === 1) {
        const way = cleared([[p.tx, p.tz], ...e.path], this.walls, STAND_ROOM + 0.1, { cell: 0.7, pad: 12 });
        if (way) e.path = thinned(way, this.walls, STAND_ROOM, 6).slice(1).map(([x, z]) => [x, z]);
      }
      return false;
    }
    const out = e.path.length;
    p.speed = 1.3;
    if (e.stage <= out) {
      const [x, z] = e.path[e.stage - 1];
      if (!this.stepTowards(p, x, z, dt, crowd)) {
        e.stage++;
        if (e.stage > out) e.timer = e.pause;
      }
      return true;
    }
    if (e.stage === out + 1) {
      e.timer -= dt;
      crowd.throng.rest(p.body);
      if (e.face !== null) crowd.throng.turn(p.body, p.body.yaw + wrapAngle(e.face - p.body.yaw) * damp(4, dt));
      if (e.timer <= 0) e.stage++;
      return false;
    }
    // Back along the path, then to the slot.
    const back = e.stage - (out + 2);
    if (back < out) {
      const [x, z] = back < out - 1 ? e.path[out - 2 - back] : [p.tx, p.tz];
      // Return slightly to the side of the line of those coming forward.
      if (!this.stepTowards(p, x + (back < out - 1 ? e.aside : 0), z, dt, crowd)) e.stage++;
      return true;
    }
    e.stage = 0;
    e.timer = e.interval[0] + this.rng() * (e.interval[1] - e.interval[0]);
    this.seat(p, p.tsit);
    return false;
  }

  /** True when the given formation is a travelling column. */
  static isColumn(f: CompanionFormation): f is ColumnKind {
    return f === 'journey' || f === 'departing' || f === 'nextYear';
  }

  dispose(): void {
    for (const mesh of [this.standing, this.seated]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    }
    this.object.removeFromParent();
  }
}
