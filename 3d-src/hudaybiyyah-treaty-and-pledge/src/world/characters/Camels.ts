import * as THREE from 'three';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { CamelFormation, FrameContext, HadyState } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { CAMP_RADIUS, LOCATIONS, type Slot, camelCampSlots, hadyShownSlots, hadySlots } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { type Column, type ColumnPose } from './column';
import { COAT_COLORS, camelGeometry, camelMaterial } from './camelModel';
import { IHRAM_COLORS, figureMaterial } from './figures';
import { seatedGeometry } from './pilgrim';

type Mode = 'hidden' | 'column' | 'walk' | 'slot' | 'graze';

interface Camel {
  mode: Mode;
  x: number;
  z: number;
  heading: number;
  tx: number;
  tz: number;
  tface: number;
  kneelTarget: number;
  kneel: number;
  speed: number;
  wait: number;
  phase: number;
  walking: number;
  rank: number;
  lateral: number;
  rider: boolean;
  /** Grazing: home, timer, and whether the camel grazes once it arrives. */
  hx: number;
  hz: number;
  timer: number;
  graze: boolean;
  /** Waypoints to pass before heading for the target (to go round the camp). */
  via: Array<[number, number]>;
}

export interface HerdOptions {
  shared: SharedUniforms;
  grid: HeightGrid;
  column: Column;
  count: number;
  /** The sacrificial animals carry garlands (qala'id). */
  garlanded: boolean;
  name: string;
  hotspot: 'camels' | 'hady';
  /** Column ranks: [first, last] metres behind the head, and the lateral offsets used. */
  ranks: [number, number];
  laterals: number[];
  /** Share of column camels that carry a rider. */
  riders: number;
}

/**
 * A herd of camels: riding and baggage camels, or the garlanded sacrificial
 * animals (al-hady). They walk in the column, kneel in the camp, graze, or are
 * driven out to be seen by the envoy (Bukhari 2731). Numbers and positions are
 * reconstruction (Ibn Ishaq gives seventy sacrificial camels).
 */
export class Herd {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly riderMesh: THREE.InstancedMesh | null;
  private readonly gait: THREE.InstancedBufferAttribute;
  private readonly kneelAttr: THREE.InstancedBufferAttribute;
  private readonly camels: Camel[] = [];
  private readonly rng: () => number;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly pose: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };
  private readonly centroid = new THREE.Vector3();
  private visibleCount = 0;

  constructor(private readonly opts: HerdOptions) {
    this.object.name = opts.name;
    this.rng = createRng(opts.garlanded ? 70 : 51);
    const n = Math.max(1, opts.count);
    const geo = camelGeometry(opts.garlanded, !opts.garlanded);
    this.gait = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.gait.setUsage(THREE.DynamicDrawUsage);
    this.kneelAttr = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    this.kneelAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aGait', this.gait);
    geo.setAttribute('aKneel', this.kneelAttr);
    this.mesh = new THREE.InstancedMesh(geo, camelMaterial(opts.shared, opts.name), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = opts.hotspot;
    // Instances move far from where they started: keep the raycast bounds global.
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const [r0, r1] = opts.ranks;
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, COAT_COLORS[Math.floor(this.rng() * COAT_COLORS.length)]);
      this.mesh.setMatrixAt(i, this.zero);
      this.camels.push({
        mode: 'hidden', x: 0, z: 0, heading: 0, tx: 0, tz: 0, tface: 0, kneelTarget: 0, kneel: 0,
        speed: 1.4, wait: 0, phase: this.rng() * 10, walking: 0,
        rank: r0 + ((r1 - r0) * i) / Math.max(1, n - 1) + (this.rng() - 0.5) * 2,
        lateral: opts.laterals[i % opts.laterals.length] + (this.rng() - 0.5) * 0.6,
        rider: this.rng() < opts.riders, hx: 0, hz: 0, timer: this.rng() * 8, graze: false, via: [],
      });
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    if (opts.riders > 0) {
      const rg = seatedGeometry(true);
      rg.setAttribute('aWalk', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
      this.riderMesh = new THREE.InstancedMesh(rg, figureMaterial(opts.shared, `${opts.name}Riders`), n);
      this.riderMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.riderMesh.castShadow = true;
      this.riderMesh.frustumCulled = false;
      this.riderMesh.userData.hotspot = 'companions';
      this.riderMesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      for (let i = 0; i < n; i++) {
        this.riderMesh.setColorAt(i, IHRAM_COLORS[i % IHRAM_COLORS.length]);
        this.riderMesh.setMatrixAt(i, this.zero);
      }
      this.object.add(this.riderMesh);
      this.pickables.push(this.riderMesh);
    } else {
      this.riderMesh = null;
    }
  }

  /** Riding camels: 'hidden' | 'journey' | 'camp' | 'departing' | 'nextYear'. */
  setCamelFormation(f: CamelFormation, instant = false): void {
    if (f === 'hidden') this.hideAll();
    else if (f === 'camp') this.toSlots(camelCampSlots(this.camels.length), instant, true);
    else this.toColumn();
  }

  /** Sacrificial animals. */
  setHadyState(s: HadyState, instant = false): void {
    const n = this.camels.length;
    if (s === 'hidden') this.hideAll();
    else if (s === 'journey' || s === 'nextYear') this.toColumn();
    else if (s === 'grazing') this.toSlots(hadySlots(n), instant, false, true);
    else if (s === 'shown') this.toSlots(hadyShownSlots(n), instant, false, false, AROUND_CAMP_NORTH);
  }

  private hideAll(): void {
    for (const c of this.camels) c.mode = 'hidden';
  }

  private toColumn(): void {
    for (const c of this.camels) {
      c.mode = 'column';
      c.kneelTarget = 0;
      c.kneel = 0;
    }
  }

  private toSlots(slots: Slot[], instant: boolean, kneelBySlot: boolean, graze = false, via: Array<[number, number]> = []): void {
    this.camels.forEach((c, i) => {
      c.via = via.map(([x, z]) => [x + (this.rng() - 0.5) * 8, z + (this.rng() - 0.5) * 8] as [number, number]);
      const s = slots[i] ?? slots[i % Math.max(1, slots.length)];
      c.tx = s.x;
      c.tz = s.z;
      c.tface = s.face;
      c.hx = s.x;
      c.hz = s.z;
      c.kneelTarget = kneelBySlot && s.sit ? 1 : graze && s.sit ? 1 : 0;
      if (instant || c.mode === 'hidden') {
        c.x = s.x;
        c.z = s.z;
        c.heading = s.face;
        c.kneel = c.kneelTarget;
        c.mode = graze ? 'graze' : 'slot';
      } else {
        c.mode = 'walk';
        c.wait = this.rng() * 3;
        const d = Math.hypot(s.x - c.x, s.z - c.z);
        c.speed = (1.3 + this.rng() * 0.3) * Math.min(2.2, Math.max(1, d / 60));
        c.kneel = 0;
      }
      if (graze) c.timer = 2 + this.rng() * 10;
      c.graze = graze;
    });
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.centroid);
  }

  /** 0..1 how many camels are visible and resting within ~80 m of `p`. */
  nearness(p: THREE.Vector3): number {
    if (!this.visibleCount) return 0;
    const d = Math.hypot(this.centroid.x - p.x, this.centroid.z - p.z);
    return Math.max(0, 1 - d / 160);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const g = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    const col = this.opts.column;
    let cx = 0;
    let cz = 0;
    let count = 0;
    this.camels.forEach((c, i) => {
      if (c.mode === 'hidden') {
        this.mesh.setMatrixAt(i, this.zero);
        this.riderMesh?.setMatrixAt(i, this.zero);
        return;
      }
      let moving = false;
      if (c.mode === 'column') {
        col.pose(c.rank, c.lateral, this.pose);
        c.x = this.pose.x;
        c.z = this.pose.z;
        c.heading = this.pose.heading;
        moving = this.pose.moving && col.kind !== null;
      } else if (c.mode === 'walk') {
        if (c.wait > 0) c.wait -= dt;
        else if (c.via.length) {
          moving = true;
          if (!this.step(c, c.via[0][0], c.via[0][1], dt)) c.via.shift();
        } else moving = this.step(c, c.tx, c.tz, dt);
        if (!moving && c.wait <= 0) c.mode = c.graze ? 'graze' : 'slot';
      } else if (c.mode === 'slot') {
        c.heading += wrapAngle(c.tface - c.heading) * damp(1.5, dt);
      } else if (c.mode === 'graze') {
        // Wander slowly around the home place, pausing to browse.
        c.timer -= dt;
        if (c.timer <= 0) {
          c.timer = 6 + this.rng() * 12;
          const a = this.rng() * Math.PI * 2;
          c.tx = c.hx + Math.cos(a) * 4;
          c.tz = c.hz + Math.sin(a) * 4;
        }
        if (c.kneelTarget < 0.5) moving = this.step(c, c.tx, c.tz, dt, 0.45);
      }
      c.walking += ((moving ? 1 : 0) - c.walking) * damp(4, dt);
      if (moving) c.phase += dt * 4.2 * Math.min(1.8, c.speed / 1.4);
      const kt = moving ? 0 : c.kneelTarget;
      c.kneel += (kt - c.kneel) * damp(0.8, dt);
      this.q.setFromAxisAngle(this.up, c.heading);
      const y = g(c.x, c.z);
      this.v.set(c.x, y, c.z);
      this.m.compose(this.v, this.q, this.one);
      this.mesh.setMatrixAt(i, this.m);
      this.gait.setXY(i, c.phase, c.walking);
      this.kneelAttr.setX(i, c.kneel);
      if (this.riderMesh) {
        if (c.rider && c.mode === 'column') {
          this.v.set(c.x, y + 1.93 + Math.abs(Math.sin(c.phase)) * 0.04 * c.walking, c.z);
          this.m.compose(this.v, this.q, this.one);
          this.riderMesh.setMatrixAt(i, this.m);
        } else {
          this.riderMesh.setMatrixAt(i, this.zero);
        }
      }
      cx += c.x;
      cz += c.z;
      count++;
    });
    this.visibleCount = count;
    if (count) this.centroid.set(cx / count, g(cx / count, cz / count) + 1.6, cz / count);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.gait.needsUpdate = true;
    this.kneelAttr.needsUpdate = true;
    if (this.riderMesh) this.riderMesh.instanceMatrix.needsUpdate = true;
  }

  private step(c: Camel, x: number, z: number, dt: number, speedScale = 1): boolean {
    const dx = x - c.x;
    const dz = z - c.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.3) return false;
    const step = Math.min(d, c.speed * speedScale * dt);
    c.x += (dx / d) * step;
    c.z += (dz / d) * step;
    c.heading += wrapAngle(Math.atan2(dx, dz) - c.heading) * damp(3, dt);
    return true;
  }

  dispose(): void {
    for (const mesh of [this.mesh, this.riderMesh]) {
      if (!mesh) continue;
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    }
    this.object.removeFromParent();
  }
}

/** Waypoints north of the tents, from the hady ground towards the meeting place. */
const AROUND_CAMP_NORTH: Array<[number, number]> = [
  [LOCATIONS.hady.x + 20, LOCATIONS.hady.z - 50],
  [20, -CAMP_RADIUS - 22],
  [LOCATIONS.meeting.x - 40, -40],
];
