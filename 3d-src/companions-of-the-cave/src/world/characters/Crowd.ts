import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { CrowdState, FrameContext, WorldSystem } from '../../core/types';
import { BLOCK, CITY, MOUNTAIN_PATH, cityToWorld, pointOnPolyline } from '../layout';
import { type Bodies, PERSON_SHAPE } from '../../controls/solid/bodies';
import type { SharedUniforms } from '../sharedUniforms';
import { LATER_ROBE_COLORS, ROBE_COLORS, figureGeometry, figureMaterial } from './figures';
import { type Blocked, type Mover, Traffic } from './traffic';

/** Room a street needs to either side of its middle, and how far from there one walks, on the right (m). */
const STREET_ROOM = 0.85;
const LANE = 0.5;

interface Walker extends Mover {
  /** Street segment in world coordinates and where along it the walker begins (0..1). */
  ax: number;
  az: number;
  bx: number;
  bz: number;
  t: number;
  /** Metres a second. */
  speed: number;
  phase: number;
  /** The open part of the street in the current year (m from its beginning), and which way one goes in it. */
  from: number;
  to: number;
  way: 1 | -1;
  /** 0..1 how much one walks: people wait for each other. */
  walks: number;
  /** Gathered at the cave: about where. */
  gx: number;
  gz: number;
}

/**
 * The people of the city: faceless silhouettes walking in the streets, or —
 * when the young men have been made known (18:21) — gathered at the terrace
 * before the cave and on the path below, keeping their distance from the
 * mouth. Their number and appearance are artistic.
 */
export class Crowd implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly walk: THREE.InstancedBufferAttribute;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.Material;
  private readonly walkers: Walker[] = [];
  private state: CrowdState = 'hidden';
  private palette = -1;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly p = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly traffic: Traffic;
  /** For which people and which year everyone has been given a place. */
  private settledFor = '';
  /** 0..1 how audible the gathered crowd is (for sound). */
  level = 0;

  constructor(
    private readonly shared: SharedUniforms,
    count: number,
    private readonly ground: (x: number, z: number) => number,
    /** Whether a house, a wall, a tree or a rock is in somebody's way there. */
    blocked: Blocked = () => false,
  ) {
    this.traffic = new Traffic(blocked);
    this.object.name = 'Crowd';
    this.geometry = figureGeometry();
    this.walk = new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2);
    this.geometry.setAttribute('aWalk', this.walk);
    this.material = figureMaterial(shared, 'Crowd');
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, count);
    this.mesh.name = 'Crowd';
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'people';
    const rng = createRng(1821);
    const span = 6;
    for (let i = 0; i < count; i++) {
      // A street segment of the city's grid (streets lie between blocks).
      const along = rng() < 0.5;
      const lineC = (Math.floor(rng() * span * 2) - span + 0.5) * BLOCK;
      const s0 = (rng() - 0.5) * 300;
      const s1 = s0 + (rng() < 0.5 ? -1 : 1) * (30 + rng() * 60);
      const [ax, az] = along ? cityToWorld(lineC, s0) : cityToWorld(s0, lineC);
      const [bx, bz] = along ? cityToWorld(lineC, s1) : cityToWorld(s1, lineC);
      // Gathered: a loose arc on the terrace and along the upper path, facing the cave.
      let gx: number;
      let gz: number;
      if (i < count * 0.55) {
        const a = -Math.PI / 2 + (rng() - 0.5) * 2.2;
        const r = 7.5 + rng() * 8;
        gx = Math.cos(a) * r * 1.3;
        gz = Math.sin(a) * r * 0.8 - 6;
      } else {
        const pp = pointOnPolyline(MOUNTAIN_PATH, 8 + rng() * 110);
        gx = pp.x + (rng() - 0.5) * 3;
        gz = pp.z + (rng() - 0.5) * 3;
      }
      const [t, speed, phase] = [rng(), 0.9 + rng() * 0.5, rng() * 6.28];
      this.walkers.push({ ax, az, bx, bz, t, speed, phase, from: 0, to: 0, way: 1, walks: 0, gx, gz, x: gx, z: gz, heading: 0, shape: PERSON_SHAPE, size: 1, body: 0, dodge: 0, dodging: 0 });
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.object.visible = false;
  }

  setState(s: CrowdState): void {
    this.state = s;
    this.settledFor = '';
    this.object.visible = s !== 'hidden';
  }

  get current(): CrowdState {
    return this.state;
  }

  update(ctx: FrameContext): void {
    this.level = this.state === 'gathered' ? 1 : 0;
    if (this.state === 'hidden') return;
    // Clothing changes over the centuries (symbolic).
    const pal = this.shared.uYear.value > 150 ? 1 : 0;
    if (pal !== this.palette) {
      this.palette = pal;
      const colors = pal ? LATER_ROBE_COLORS : ROBE_COLORS;
      for (let i = 0; i < this.walkers.length; i++) this.mesh.setColorAt(i, colors[i % colors.length]);
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
    this.settle();
    if (this.state === 'city' && ctx.dt > 0) this.stroll(ctx.dt);
    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      this.p.set(w.x, this.ground(w.x, w.z), w.z);
      this.q.setFromAxisAngle(this.up, w.heading);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      w.phase += ctx.dt * 6 * w.walks;
      this.walk.setXY(i, w.phase, w.walks);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walk.needsUpdate = true;
  }

  /** Gives everyone a place of their own: in an open part of their street, or before the cave. */
  private settle(): void {
    const now = `${this.state} ${Math.round(this.shared.uYear.value)}`;
    if (now === this.settledFor) return;
    this.settledFor = now;
    const { traffic, walkers } = this;
    traffic.bodies.begin();
    for (const w of walkers) {
      w.dodging = 0;
      if (this.state === 'gathered') {
        w.walks = 0;
        traffic.place(w, w.gx, w.gz, 0);
        w.heading = Math.atan2(w.x, w.z);
      } else {
        w.walks = 1;
        w.way = 1;
        const len = Math.hypot(w.bx - w.ax, w.bz - w.az);
        const [ux, uz] = [(w.bx - w.ax) / len, (w.bz - w.az) / len];
        // The city's houses and walls are not the same in every century.
        const open = (s: number): boolean => {
          const [x, z] = [w.ax + ux * s, w.az + uz * s];
          return s >= 0 && s <= len && Math.hypot(x - CITY.x, z - CITY.z) < CITY.radius - 12 && !traffic.solid(x, z, STREET_ROOM);
        };
        const start = w.t * len;
        let [from, to] = [0, 0];
        for (let d = 0; d <= len && to - from < 6; d += 0.5) {
          for (const s of [start + d, start - d]) {
            if (!open(s)) continue;
            [from, to] = [s, s];
            while (open(from - 0.5)) from -= 0.5;
            while (open(to + 0.5)) to += 0.5;
            if (to - from >= 6) break;
          }
        }
        [w.from, w.to] = [from, to];
        const s = Math.max(from, Math.min(to, start));
        traffic.place(w, w.ax + ux * s - uz * LANE, w.az + uz * s + ux * LANE, Math.atan2(-ux, -uz));
      }
      traffic.enter(w, Infinity);
    }
  }

  /** Everyone walks to and fro in their street, on the right, past whoever comes the other way. */
  private stroll(dt: number): void {
    const { bodies } = this.traffic;
    bodies.begin();
    for (const w of this.walkers) this.traffic.enter(w, Infinity);
    for (const w of this.walkers) {
      const len = Math.hypot(w.bx - w.ax, w.bz - w.az);
      const [ux, uz] = [(w.bx - w.ax) / len, (w.bz - w.az) / len];
      const s = (w.x - w.ax) * ux + (w.z - w.az) * uz;
      if (w.way > 0 ? s > w.to - 0.6 : s < w.from + 0.6) w.way = w.way > 0 ? -1 : 1;
      const ahead = s + w.way * 1.6;
      const side = LANE * w.way;
      const [tx, tz] = [w.ax + ux * ahead - uz * side, w.az + uz * ahead + ux * side];
      const [x, z] = [w.x, w.z];
      const gone = w.to - w.from > 2 && this.traffic.step(w, tx, tz, w.speed * dt, dt);
      w.walks += ((gone ? 1 : 0) - w.walks) * Math.min(1, dt * 6);
      if (!gone) continue;
      // Turns towards where they go.
      const want = Math.atan2(-(w.x - x), -(w.z - z));
      const turn = Math.atan2(Math.sin(want - w.heading), Math.cos(want - w.heading));
      w.heading += Math.max(-5 * dt, Math.min(5 * dt, turn));
    }
  }

  /** Where they are at this moment. */
  enter(bodies: Bodies): void {
    if (this.state === 'hidden') return;
    this.settle();
    for (const w of this.walkers) bodies.add(w, w.x, w.z, w.heading, w.shape, w.size, this.ground(w.x, w.z) + 1.8);
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
