import * as THREE from 'three';
import { clamp01, damp, easeInOutSine, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { ArmyFormation, FrameContext, QualityProfile } from '../../core/types';
import { figureGeometry } from '../characters/figures';
import { unitStrikeTimes, SOLDIER_FALL_SPREAD } from '../event';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { CAMP_U, HALT_U } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { elephantGeometry, elephantMaterial } from './elephantModel';
import { type Flight, type Formation, type Placed, type Soldier, UNIT_D, UNIT_W, blockSoldiers, flights, formation, placeOnRoute } from './formation';
import { MAX_UNITS, createSoldierUniforms, soldierGeometry, soldierMaterials, standardGeometry, type SoldierUniforms } from './soldiers';

/** An oriented box around a formation block (for picking and collision). rot = heading. */
export interface UnitBox {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
  y0: number;
  y1: number;
  /** True while the soldiers stand; false once they have fallen. */
  standing: boolean;
}

export interface ElephantSpot {
  x: number;
  y: number;
  z: number;
  heading: number;
  lead: boolean;
}

/** Clothing colours (reconstruction: undyed cotton and wool, earth dyes, indigo). */
const TUNICS = [0xcdbb9a, 0xb9a27e, 0x8a6a4a, 0x6e4e36, 0x3e3a44, 0x5a4a3c, 0xa58e6c, 0x2f3446, 0x7a5c40, 0xd8ccb0].map((c) => new THREE.Color(c));
const BANNERS = [0x7a2a1c, 0x8a6a2a, 0xd6ccb4, 0x2e3a2e, 0x5a2a3a, 0x9a4a24].map((c) => new THREE.Color(c));
/** Typical march speed of the column (m/s); elephants and soldiers keep the same pace. */
const MARCH_SPEED = 1.4;

/**
 * The army: formation blocks of faceless foot soldiers with standards, and the
 * elephants at its head, placed along the approach route. Soldiers are
 * animated on the GPU per block (see soldiers.ts); elephants and their riders
 * are positioned on the CPU.
 *
 * ARTISTIC RECONSTRUCTION throughout (numbers, arrangement, equipment, colours).
 */
export class Army {
  readonly object = new THREE.Group();
  readonly formation: Formation;
  private readonly su: SoldierUniforms;
  private readonly soldiers: THREE.InstancedMesh;
  private readonly standards: THREE.InstancedMesh;
  private readonly elephants: THREE.InstancedMesh;
  private readonly riders: THREE.InstancedMesh;
  private readonly gaitAttr: THREE.InstancedBufferAttribute;
  private readonly strikeAt: number[];
  private readonly materials: THREE.Material[] = [];
  private _state: ArmyFormation = 'hidden';
  private _headU = HALT_U;
  /** Every man of every block, and how he flees. */
  readonly men: Soldier[][];
  readonly runs: Flight[][];
  /** Someone who walks about: the army does not march into them, but waits. */
  visitor: { x: number; z: number } | null = null;
  private march: { from: number; to: number; t: number; dur: number } | null = null;
  private speed = 0;
  private kneelTarget = 0;
  private kneel = 0;
  private gaitPhase: number[];
  private eventTime = -1;
  private settled = 0;
  private readonly placed: Placed = { x: 0, z: 0, heading: 0, u: 0 };
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly boxes: UnitBox[] = [];
  private readonly spots: ElephantSpot[] = [];
  readonly center = new THREE.Vector3();
  readonly head = new THREE.Vector3();
  /** 0..1 how much of the army is marching (for footfall sound). */
  marching = 0;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Army';
    const q = opts.quality;
    this.formation = formation(q.soldiersPerUnit);
    const F = this.formation;
    if (F.units.length > MAX_UNITS) throw new Error('Too many formation units');
    this.su = createSoldierUniforms();
    this.strikeAt = unitStrikeTimes(F.units.map((u) => u.rank * 10 + Math.abs(u.side) * 0.05));
    const rng = createRng(1405);

    // Soldiers.
    const geo = soldierGeometry(q.level === 'low' ? 4 : q.level === 'medium' ? 5 : 6);
    const data = new Float32Array(F.total * 4);
    const run = new Float32Array(F.total * 4);
    this.men = F.units.map((u) => blockSoldiers(u, rng));
    this.runs = F.units.map((u, i) => flights(u, this.men[i]));
    let k = 0;
    F.units.forEach((u, i) => {
      this.men[i].forEach((s, j) => {
        const f = this.runs[i][j];
        data.set([u.id, s.side, s.back, s.seed], k * 4);
        run.set([f.start, f.seconds, f.lane, f.fall], k * 4);
        k++;
      });
    });
    geo.setAttribute('aSoldier', new THREE.InstancedBufferAttribute(data, 4));
    geo.setAttribute('aFlight', new THREE.InstancedBufferAttribute(run, 4));
    const sm = soldierMaterials(opts.shared, this.su, 'Soldiers');
    this.materials.push(sm.material, sm.depth);
    this.soldiers = new THREE.InstancedMesh(geo, sm.material, F.total);
    this.soldiers.customDepthMaterial = sm.depth;
    this.soldiers.castShadow = q.armyShadows;
    this.soldiers.receiveShadow = false;
    this.soldiers.frustumCulled = false;
    this.soldiers.name = 'Soldiers';
    for (let i = 0; i < F.total; i++) {
      this.soldiers.setColorAt(i, TUNICS[Math.floor(rng() * TUNICS.length)]);
    }

    // One plain standard per block, at its front right.
    const sg = standardGeometry();
    const sd = new Float32Array(F.units.length * 4);
    const sr = new Float32Array(F.units.length * 4);
    F.units.forEach((u, i) => {
      sd[i * 4] = u.id;
      sd[i * 4 + 1] = -UNIT_W / 2 - 0.9;
      sd[i * 4 + 2] = -UNIT_D / 2 + 0.6;
      sd[i * 4 + 3] = 0.05 + (i % 7) * 0.003;
      // It is not carried off: the standard falls where it stood.
      sr[i * 4 + 3] = 1.2 + (i % 7) * 0.12;
    });
    sg.setAttribute('aSoldier', new THREE.InstancedBufferAttribute(sd, 4));
    sg.setAttribute('aFlight', new THREE.InstancedBufferAttribute(sr, 4));
    const stm = soldierMaterials(opts.shared, this.su, 'Standards');
    this.materials.push(stm.material, stm.depth);
    this.standards = new THREE.InstancedMesh(sg, stm.material, F.units.length);
    this.standards.customDepthMaterial = stm.depth;
    this.standards.castShadow = true;
    this.standards.frustumCulled = false;
    this.standards.name = 'Standards';
    F.units.forEach((_, i) => this.standards.setColorAt(i, BANNERS[i % BANNERS.length]));

    // Elephants and their riders.
    const eg = elephantGeometry(q.level === 'low' ? 0 : 1);
    this.gaitAttr = new THREE.InstancedBufferAttribute(new Float32Array(F.elephants.length * 4), 4);
    this.gaitAttr.setUsage(THREE.DynamicDrawUsage);
    eg.setAttribute('aGait', this.gaitAttr);
    const em = elephantMaterial(opts.shared);
    this.materials.push(em);
    this.elephants = new THREE.InstancedMesh(eg, em, F.elephants.length);
    this.elephants.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.elephants.castShadow = true;
    this.elephants.receiveShadow = true;
    this.elephants.frustumCulled = false;
    this.elephants.name = 'Elephants';
    this.gaitPhase = F.elephants.map(() => rng() * 10);
    F.elephants.forEach((_, i) => this.gaitAttr.setXYZW(i, this.gaitPhase[i], 0, 0, rng()));

    const rg = figureGeometry(q.level === 'low' ? 6 : 8);
    // Seated: shorten the legs of the silhouette.
    rg.scale(1, 0.78, 1);
    const rm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
    rm.name = 'Riders';
    this.materials.push(rm);
    this.riders = new THREE.InstancedMesh(rg, rm, F.elephants.length);
    this.riders.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.riders.castShadow = true;
    this.riders.frustumCulled = false;
    this.riders.name = 'Riders';
    F.elephants.forEach((_, i) => this.riders.setColorAt(i, TUNICS[(i * 3 + 1) % TUNICS.length]));

    this.object.add(this.soldiers, this.standards, this.elephants, this.riders);
    this.soldiers.userData.hotspot = 'army';
    this.elephants.userData.hotspot = 'elephant';
    for (let i = 0; i < F.units.length; i++) {
      this.boxes.push({ x: 0, z: 0, hw: UNIT_W / 2 + 0.6, hd: UNIT_D / 2 + 0.6, rot: 0, y0: 0, y1: 0, standing: true });
    }
    for (let i = 0; i < F.elephants.length; i++) this.spots.push({ x: 0, y: 0, z: 0, heading: 0, lead: i === 0 });
    this.setFormation('hidden');
  }

  get state(): ArmyFormation {
    return this._state;
  }

  get headU(): number {
    return this._headU;
  }

  /** Sets where the army is shown. For 'march', it moves from `fromU` to `toU` over `seconds`. */
  setFormation(f: ArmyFormation, o: { seconds?: number; fromU?: number; toU?: number; headU?: number } = {}): void {
    this._state = f;
    this.march = null;
    if (o.headU !== undefined) this._headU = o.headU;
    switch (f) {
      case 'camp':
        this._headU = o.headU ?? CAMP_U;
        break;
      case 'march': {
        const from = o.fromU ?? this._headU;
        const to = o.toU ?? HALT_U;
        this._headU = from;
        const dur = o.seconds ?? Math.abs(from - to) / MARCH_SPEED;
        this.march = { from, to, t: 0, dur: Math.max(0.1, dur) };
        break;
      }
      case 'halt':
      case 'struck':
      case 'aftermath':
        this._headU = o.headU ?? HALT_U;
        break;
      case 'hidden':
        break;
    }
    if (f === 'aftermath') {
      this.settled = 1;
      this.eventTime = 1e4;
    } else if (f !== 'struck') {
      this.settled = 0;
      this.eventTime = -1;
    }
    const visible = f !== 'hidden';
    this.object.visible = visible;
    // A camera that follows the army looks for it before the next update.
    this.locate();
  }

  /** The lead elephant and the middle of the army, where they are now. */
  private locate(): void {
    const F = this.formation;
    let cx = 0;
    let cz = 0;
    for (const u of F.units) {
      const p = placeOnRoute(this._headU, u.back, u.side, this.placed);
      cx += p.x / F.units.length;
      cz += p.z / F.units.length;
    }
    this.center.set(cx, this.ground(cx, cz) + 2, cz);
    const lead = F.elephants[0];
    const p = placeOnRoute(this._headU, lead.back, lead.side, this.placed);
    this.head.set(p.x, this.ground(p.x, p.z) + 2.4 - this.kneel * 1.2, p.z);
  }

  /** The lead elephant kneels (a traditional report — see the "elephant" panel). */
  setKneel(kneel: boolean, instant = false): void {
    this.kneelTarget = kneel ? 1 : 0;
    if (instant) this.kneel = this.kneelTarget;
  }

  /** Event time (seconds into the birds-and-stones sequence) while the army is struck. */
  setEvent(time: number, settled: number): void {
    if (this._state !== 'struck') return;
    this.eventTime = time;
    this.settled = settled;
  }

  /** When block `i` is reached by the stones (event seconds). */
  unitStrikeTime(i: number): number {
    return this.strikeAt[i] ?? 0;
  }

  /** Seconds since block `i` was struck (-1 if not yet). */
  unitSince(i: number): number {
    if (this._state === 'aftermath') return 1e4;
    if (this._state !== 'struck' || this.eventTime < 0) return -1;
    const s = this.eventTime - this.strikeAt[i];
    return s >= 0 ? s : -1;
  }

  /** Oriented boxes around the blocks (current state). */
  unitBoxes(): readonly UnitBox[] {
    return this._state === 'hidden' ? [] : this.boxes;
  }

  elephantSpots(): readonly ElephantSpot[] {
    return this._state === 'hidden' ? [] : this.spots;
  }

  getFocus(subject: 'army' | 'elephant', out: THREE.Vector3): THREE.Vector3 {
    return out.copy(subject === 'elephant' ? this.head : this.center);
  }

  /** Whether the visitor stands right in front of a block or an elephant (`ahead`: metres along the way). */
  private metBy(ahead: number): boolean {
    const v = this.visitor;
    if (!v) return false;
    const near = (p: { x: number; z: number }, rot: number, hw: number, hd: number, forward: number): boolean => {
      const [c, s] = [Math.cos(rot), Math.sin(rot)];
      const [dx, dz] = [v.x - p.x, v.z - p.z];
      const [lx, lz] = [dx * c - dz * s, dx * s + dz * c + forward + ahead / 2];
      return Math.abs(lx) < hw + 0.45 && Math.abs(lz) < hd + 0.45 + Math.abs(ahead) / 2;
    };
    return this.boxes.some((b) => near(b, b.rot, b.hw, b.hd, 0)) || this.spots.some((e) => near(e, e.heading, 1.2, 2.85, 0.75));
  }

  private ground(x: number, z: number): number {
    return sampleGrid(this.opts.grid, x, z);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    if (this._state === 'hidden') {
      this.marching = 0;
      return;
    }
    // March progress.
    let speed = 0;
    if (this.march) {
      const M = this.march;
      if (M.t < M.dur && this.metBy(M.to < M.from ? 1.6 : -1.6)) {
        speed = 0;
      } else if (M.t < M.dur) {
        const prevU = this._headU;
        M.t = Math.min(M.dur, M.t + dt);
        this._headU = M.from + (M.to - M.from) * easeInOutSine(M.t / M.dur);
        speed = dt > 0 ? Math.abs(this._headU - prevU) / dt : this.speed;
      } else {
        this._headU = M.to;
      }
    }
    if (dt > 0) this.speed += (speed - this.speed) * damp(3, dt);
    const walkSpeed = Math.min(this.speed, 2.2);
    this.kneel += (this.kneelTarget - this.kneel) * damp(1.3, dt);

    // Blocks.
    const F = this.formation;
    const A = this.su.uUnitA.value;
    const B = this.su.uUnitB.value;
    let standing = 0;
    F.units.forEach((u, i) => {
      const p = placeOnRoute(this._headU, u.back, u.side, this.placed);
      const y = this.ground(p.x, p.z);
      const gx = (this.ground(p.x + 4, p.z) - this.ground(p.x - 4, p.z)) / 8;
      const gz = (this.ground(p.x, p.z + 4) - this.ground(p.x, p.z - 4)) / 8;
      const since = this.unitSince(i);
      A[i].set(p.x, y, p.z, p.heading);
      B[i].set(gx, gz, walkSpeed, since);
      const box = this.boxes[i];
      box.x = p.x;
      box.z = p.z;
      box.rot = p.heading;
      box.y0 = y - 1;
      const fallen = since > SOLDIER_FALL_SPREAD + 2;
      box.standing = since < 0;
      box.y1 = y + (fallen ? 0.7 : 2.7);
      if (box.standing) standing++;
    });
    for (let i = F.units.length; i < MAX_UNITS; i++) A[i].set(0, -10000, 0, 0);
    this.su.uSettled.value = this.settled;
    this.locate();
    this.marching = clamp01(walkSpeed / MARCH_SPEED) * (standing / F.units.length);

    // Elephants and riders.
    const leadSince = this.unitSince(0);
    F.elephants.forEach((el, i) => {
      const p = placeOnRoute(this._headU, el.back, el.side, this.placed);
      const y = this.ground(p.x, p.z);
      const kn = el.lead ? this.kneel : 0;
      const walk = clamp01(walkSpeed / MARCH_SPEED) * (1 - kn);
      this.gaitPhase[i] += dt * (1.6 + walkSpeed * 1.1) * walk;
      this.gaitAttr.setXYZ(i, this.gaitPhase[i], walk, kn);
      this.q.setFromAxisAngle(this.up, p.heading);
      this.v.set(p.x, y - 0.05, p.z);
      this.s.setScalar(el.scale);
      this.m.compose(this.v, this.q, this.s);
      this.elephants.setMatrixAt(i, this.m);
      const spot = this.spots[i];
      spot.x = p.x;
      spot.y = y;
      spot.z = p.z;
      spot.heading = p.heading;

      // Rider: seated on the neck; once the stones reach the head of the army, slides down and lies beside the elephant.
      const since = leadSince < 0 ? -1 : leadSince - (0.8 + i * 0.37);
      const fall = since < 0 ? 0 : smoothstep(0, 1.2, since);
      const c = Math.cos(p.heading);
      const sn = Math.sin(p.heading);
      const seat = { lx: 0, ly: (3.72 - kn * 1.35) * el.scale, lz: -1.2 * el.scale };
      const lie = { lx: 1.9 * el.scale, ly: 0.18, lz: -0.6 * el.scale };
      const lx = seat.lx + (lie.lx - seat.lx) * fall;
      const lz = seat.lz + (lie.lz - seat.lz) * fall;
      const ly = seat.ly + (lie.ly - seat.ly) * fall - Math.sin(fall * Math.PI) * -0.6;
      const wx = p.x + lx * c + lz * sn;
      const wz = p.z - lx * sn + lz * c;
      const gy = fall > 0.5 ? this.ground(wx, wz) : y;
      this.e.set(-fall * 1.5, p.heading + fall * 1.2, 0, 'YXZ');
      this.q.setFromEuler(this.e);
      this.v.set(wx, gy + ly, wz);
      this.s.setScalar(1);
      this.m.compose(this.v, this.q, this.s);
      this.riders.setMatrixAt(i, this._state === 'camp' ? this.zero : this.m);
    });
    this.elephants.instanceMatrix.needsUpdate = true;
    this.riders.instanceMatrix.needsUpdate = true;
    this.gaitAttr.needsUpdate = true;
  }

  dispose(): void {
    for (const mesh of [this.soldiers, this.standards, this.elephants, this.riders]) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}
