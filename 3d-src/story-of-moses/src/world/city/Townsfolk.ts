import * as THREE from 'three';
import { present, roomOf } from '../../controls/solid/bodies';
import { Crowding, type Free, type Goer } from '../../controls/solid/crowding';
import type { Solids } from '../../controls/solid/solids';
import { wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import { animalModel, Company, type Model, type Walker, createWalker, personStride, stride } from '../../figures/Company';
import type { FigureMaterials } from '../../figures/material';
import { donkeyWithPack } from '../../figures/loads';
import { PERSON, UNDYED } from '../../figures/people';
import type { QualityProfile } from '../../core/types';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { type XZ, riverZ } from '../layout';
import { AXIS_X, COURT, PRECINCT, QUARTERS, QUAY, streetsOf } from './plan';

/** Where they are is x and z (Goer); the walker `w` is what is drawn there. */
interface Stroller extends Goer {
  w: Walker;
  model: number;
  tint: THREE.Color;
  path: readonly XZ[] | null;
  leg: number;
  way: 1 | -1;
  speed: number;
  side: number;
  /** Seconds he has not got on. */
  held: number;
}

const DONKEY = PERSON.soldier + 1;
/** Those whom the story leads, and the visitor: they are there already when the people of the city go on. */
const OTHERS = [present];

/** People going about their day in the streets and on the quay, and herds by the river. Faceless; nobody named is shown. */
export class Townsfolk {
  readonly object = new THREE.Group();
  readonly meshes: THREE.Object3D[];
  private readonly company: Company;
  private readonly list: Stroller[] = [];
  private readonly crowding = new Crowding();
  private readonly floor: (x: number, z: number) => number;
  private readonly solids: Solids;
  private settled = false;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; materials: FigureMaterials; people: readonly Model[]; floor: (x: number, z: number) => number; solids: Solids }) {
    const { quality: q } = opts;
    this.floor = opts.floor;
    this.solids = opts.solids;
    const fine = q.level === 'high' ? 1.5 : q.level === 'medium' ? 1.9 : 2.5;
    const models = [...opts.people, donkeyWithPack(fine), animalModel('cattle', fine, 2.6), animalModel('goat', fine, 2.8)];
    const count = q.level === 'high' ? 190 : q.level === 'medium' ? 120 : 60;
    this.company = new Company({
      uniforms: kitUniforms(opts.shared),
      models,
      capacity: count,
      distances: q.level === 'high' ? [14, 40, 110] : [9, 28, 80],
      shadows: q.shadows,
      ground: opts.floor,
      materials: opts.materials,
    });
    this.object.add(this.company.object);
    this.meshes = this.company.meshes;
    for (const m of this.meshes) m.userData.hotspot = 'city';

    const goer = (w: Walker, model: number): Goer => ({
      x: w.x, z: w.z, yaw: w.yaw, y: opts.floor(w.x, w.z), room: roomOf(models[model].name), size: w.scale, weight: model < DONKEY ? 1 : 0.5,
      vx: 0, vz: 0, active: false, from: -1e9, to: 1e9, pace: 1, round: 0, hand: 1,
    });
    const rng = createRng(909);
    const paths: XZ[][] = [
      [{ x: QUAY.x0 + 4, z: 2893 }, { x: QUAY.x1 - 4, z: 2893 }],
      [{ x: QUAY.x0 + 4, z: 2901 }, { x: QUAY.x1 - 4, z: 2901 }],
      [{ x: AXIS_X - 3, z: PRECINCT.z1 + 3 }, { x: AXIS_X - 3, z: QUAY.z0 + 4 }],
      [{ x: AXIS_X + 3, z: PRECINCT.z1 + 3 }, { x: AXIS_X + 3, z: QUAY.z0 + 4 }],
      [{ x: -1190, z: 2878 }, { x: AXIS_X, z: 2877 }, { x: -610, z: 2878 }],
    ];
    const weights = [3, 2, 3, 3, 5];
    for (const quarter of QUARTERS) {
      const { xs, zs } = streetsOf(quarter);
      for (const x of xs) paths.push([{ x, z: quarter.z0 }, { x, z: quarter.z1 }]);
      for (const z of zs) paths.push([{ x: quarter.x0, z }, { x: quarter.x1, z }]);
    }
    while (weights.length < paths.length) weights.push(1);
    const total = weights.reduce((a, b) => a + b, 0);
    const tintOf = (): THREE.Color => new THREE.Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.9 + rng() * 0.25);
    const herd = Math.round(count * 0.14);
    for (let i = 0; i < count - herd - 30; i++) {
      let pick = rng() * total;
      let k = 0;
      while ((pick -= weights[k]) > 0) k++;
      const path = paths[k];
      const roll = rng();
      const model = roll < 0.4 ? PERSON.man : roll < 0.62 ? PERSON.woman : roll < 0.78 ? PERSON.jar : roll < 0.92 ? PERSON.bearer : DONKEY;
      const w = createWalker(rng(), 0.94 + rng() * 0.12);
      const leg = Math.floor(rng() * (path.length - 1));
      const t = rng();
      const speed = 0.85 + rng() * 0.6;
      w.x = path[leg].x + (path[leg + 1].x - path[leg].x) * t;
      w.z = path[leg].z + (path[leg + 1].z - path[leg].z) * t;
      w.gait = 1;
      if (model !== DONKEY) w.stride = personStride(speed);
      const way = rng() < 0.5 ? 1 : -1;
      this.list.push({ ...goer(w, model), w, model, tint: model === DONKEY ? new THREE.Color(0xe6dccd) : tintOf(), path, leg: way > 0 ? leg + 1 : leg, way, speed, side: (rng() - 0.35) * 1.7, held: 0 });
    }
    const stand = (x: number, z: number, yaw: number, model: number, tint: THREE.Color, scale = 1): void => {
      const w = createWalker(rng(), scale);
      [w.x, w.z, w.yaw] = [x, z, yaw];
      this.list.push({ ...goer(w, model), w, model, tint, path: null, leg: 0, way: 1, speed: 0, side: 0, held: 0 });
    };
    // Guards beside the gate and along the ramp; attendants under the colonnades.
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 1 : -1;
      stand(AXIS_X + s * (6.8 + (i > 5 ? 3 : 0)), PRECINCT.z1 + 6 + (i % 6 >> 1) * 4.4, -s * (Math.PI / 2) * 0.8, PERSON.soldier, tintOf());
    }
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1;
      stand(AXIS_X + s * (38 + rng() * 9), COURT.z0 + 6 + rng() * 46, -s * (Math.PI / 2) + (rng() - 0.5) * 1.6, rng() < 0.7 ? PERSON.man : PERSON.woman, tintOf());
    }
    // Cattle and goats grazing on the banks.
    for (let i = 0; i < herd; i++) {
      const goat = i % 3 === 2;
      const at = i % 2 ? -1330 : -470;
      const x = at + (rng() - 0.5) * 90;
      stand(x, riverZ(x) - 118 - rng() * 34, rng() * 6.28, goat ? DONKEY + 2 : DONKEY + 1, new THREE.Color(goat ? 0xe0d2c0 : [0xffffff, 0xd8b99a, 0xb79a84][i % 3]), 0.92 + rng() * 0.14);
    }
  }

  private readonly free: Free = (m, x, z) => {
    const { shape } = m.room;
    for (let k = 0; k < shape.length; k++) {
      const by = shape[k][0] * m.size;
      if (this.solids.hit(x + Math.sin(m.yaw) * by, z + Math.cos(m.yaw) * by, shape[k][1] * m.size, m.y + (shape[k][2] ?? 0) * m.size)) return false;
    }
    return true;
  };

  /** Everybody to a place where there is room for him. */
  private settle(): void {
    this.settled = true;
    for (const s of this.list) {
      s.active = true;
      const { x, z } = s;
      for (let k = 0; k < 160 && !this.free(s, s.x, s.z); k++) {
        const r = 0.3 * (1 + (k >> 4));
        [s.x, s.z] = [x + Math.cos(k * 0.3927) * r, z + Math.sin(k * 0.3927) * r];
        s.y = this.floor(s.x, s.z);
      }
    }
    this.crowding.part(this.list, 30, this.free, 0.4, OTHERS);
  }

  /** Goes on; `present` holds those already whom the story leads. */
  update(dt: number, time: number, camera: THREE.Camera): void {
    this.company.begin(camera, time);
    if (!this.settled) this.settle();
    if (dt > 0) {
      for (const s of this.list) this.lead(s, dt);
      this.crowding.go(this.list, dt, this.free, OTHERS);
    }
    for (const s of this.list) {
      if (dt > 0) this.step(s, dt);
      s.y = this.company.add(s.model, s.w, s.tint);
    }
    this.company.end();
  }

  /** Which way he wants to go. */
  private lead(s: Stroller, dt: number): void {
    s.vx = s.vz = 0;
    if (!s.path) return;
    const { path } = s;
    const to = path[s.leg];
    const from = path[s.leg - s.way] ?? to;
    const len = Math.hypot(to.x - from.x, to.z - from.z) || 1;
    const [ux, uz] = [(to.x - from.x) / len, (to.z - from.z) / len];
    // Everyone keeps to one side of the way.
    const [tx, tz] = [to.x - uz * s.side, to.z + ux * s.side];
    const [dx, dz] = [tx - s.x, tz - s.z];
    const far = Math.hypot(dx, dz);
    // There, or no way through: on to the next place, or back.
    if (far < 1.2 || s.held > 4) {
      s.held = 0;
      const next = s.leg + s.way;
      if (next < 0 || next >= path.length || far >= 1.2) {
        s.way = s.way > 0 ? -1 : 1;
        s.leg = Math.min(path.length - 1, Math.max(0, s.leg + s.way));
      } else s.leg = next;
      return;
    }
    s.vx = (dx / far) * s.speed;
    s.vz = (dz / far) * s.speed;
    s.pace = s.speed * 1.2;
    s.held = Math.max(0, s.held + dt * (Math.hypot(s.x - s.w.x, s.z - s.w.z) < s.speed * dt * 0.3 ? 1 : -2));
  }

  /** Draws him on to where he has got to. */
  private step(s: Stroller, dt: number): void {
    const { w } = s;
    const [dx, dz] = [s.x - w.x, s.z - w.z];
    const go = Math.hypot(dx, dz);
    if (go > 0.25 * dt) {
      const yaw = w.yaw + wrapAngle(Math.atan2(dx, dz) - w.yaw) * Math.min(1, dt * 4);
      if (this.crowding.turns(s, yaw, this.free)) w.yaw = yaw;
    }
    w.x = s.x;
    w.z = s.z;
    s.yaw = w.yaw;
    if (s.path) stride(w, go, dt);
  }

  dispose(): void {
    this.company.dispose();
  }
}
