import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { CrowdState, FrameContext, WorldSystem } from '../../core/types';
import { BLOCK, CITY, MOUNTAIN_PATH, cityToWorld, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { LATER_ROBE_COLORS, ROBE_COLORS, figureGeometry, figureMaterial } from './figures';

interface Walker {
  /** Street segment in world coordinates and the walker's position along it (0..1). */
  ax: number;
  az: number;
  bx: number;
  bz: number;
  t: number;
  speed: number;
  phase: number;
  /** Gathered at the cave: position and heading. */
  gx: number;
  gz: number;
  gyaw: number;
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
  /** 0..1 how audible the gathered crowd is (for sound). */
  level = 0;

  constructor(
    private readonly shared: SharedUniforms,
    count: number,
    private readonly ground: (x: number, z: number) => number,
  ) {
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
      this.walkers.push({ ax, az, bx, bz, t: rng(), speed: (0.9 + rng() * 0.5) / Math.max(1, Math.hypot(bx - ax, bz - az)), phase: rng() * 6.28, gx, gz, gyaw: Math.atan2(gx, gz) });
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.object.visible = false;
  }

  setState(s: CrowdState): void {
    this.state = s;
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
    const n = this.walkers.length;
    for (let i = 0; i < n; i++) {
      const w = this.walkers[i];
      let x: number;
      let z: number;
      let yaw: number;
      let walking = 0;
      if (this.state === 'city') {
        w.t += ctx.dt * w.speed;
        const k = w.t % 2;
        const f = k < 1 ? k : 2 - k;
        x = w.ax + (w.bx - w.ax) * f;
        z = w.az + (w.bz - w.az) * f;
        const dx = (w.bx - w.ax) * (k < 1 ? 1 : -1);
        const dz = (w.bz - w.az) * (k < 1 ? 1 : -1);
        yaw = Math.atan2(-dx, -dz);
        walking = 1;
        if (Math.hypot(x - CITY.x, z - CITY.z) > CITY.radius - 10) {
          // Off the edge of the town: hide.
          this.s.setScalar(0.0001);
        } else this.s.setScalar(1);
      } else {
        x = w.gx;
        z = w.gz;
        yaw = Math.atan2(x, z);
        this.s.setScalar(1);
      }
      this.p.set(x, this.ground(x, z), z);
      this.q.setFromAxisAngle(this.up, yaw);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      w.phase += ctx.dt * 6 * walking;
      this.walk.setXY(i, w.phase, walking);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walk.needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
