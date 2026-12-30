import * as THREE from 'three';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext } from '../../core/types';
import { LOCATIONS } from '../layout';
import type { Shape } from '../../controls/solid/bodies';
import { cowGeometry } from './cow';
import type { Mover, Traffic } from './traffic';

interface Animal extends Mover {
  tx: number;
  tz: number;
  wait: number;
  speed: number;
}

/** The room a cow takes up, from its tail to its muzzle, and how high it is (m). */
const COW_SHAPE: Shape = [[-0.62, 0.36], [0, 0.36], [0.55, 0.34], [1.25, 0.3]];
const COW_TALL = 1.65;

/**
 * A small herd grazing near the oasis — 26:133 mentions that ʿĀd were given
 * "cattle and sons". The animals, their number and kind of livestock are
 * artistic reconstruction. They are not shown during or after the storm.
 */
export class Herd {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly animals: Animal[] = [];
  private readonly rng = createRng(2626);
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private shown = false;

  constructor(count: number, private readonly ground: (x: number, z: number) => number, private readonly traffic: Traffic) {
    this.object.name = 'Herd';
    traffic.join(() => {
      if (this.shown) for (const a of this.animals) this.enter(a);
    });
    const geo = cowGeometry();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    mat.name = 'Herd';
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'herds';
    const colors = [0x5a3e2a, 0x7a5638, 0x3a2a20, 0x9a7a58, 0x6a4a34].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const r = Math.sqrt(this.rng()) * 38;
      const x = LOCATIONS.herd.x + Math.cos(a) * r;
      const z = LOCATIONS.herd.z + Math.sin(a) * r;
      const heading = this.rng() * Math.PI * 2;
      const cow: Animal = { x, z, heading, shape: COW_SHAPE, size: 1, body: -1, dodge: 0, dodging: 0, tx: x, tz: z, wait: this.rng() * 8, speed: 0.35 + this.rng() * 0.25 };
      traffic.place(cow, x, z, heading);
      this.enter(cow);
      this.animals.push(cow);
      this.mesh.setColorAt(i, colors[i % colors.length]);
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.setVisible(false);
  }

  private enter(a: Animal): void {
    this.traffic.enter(a, this.ground(a.x, a.z) + COW_TALL);
  }

  setVisible(v: boolean): void {
    this.shown = v;
    this.mesh.visible = v;
    this.traffic.refresh();
  }

  get visible(): boolean {
    return this.shown;
  }

  /** Grazes a while, then ambles to a new spot nearby. */
  private graze(a: Animal): void {
    a.wait = 4 + this.rng() * 10;
    const ang = this.rng() * Math.PI * 2;
    const r = Math.sqrt(this.rng()) * 38;
    a.tx = LOCATIONS.herd.x + Math.cos(ang) * r;
    a.tz = LOCATIONS.herd.z + Math.sin(ang) * r;
  }

  update(ctx: FrameContext): void {
    if (!this.shown) return;
    const dt = ctx.dt;
    this.animals.forEach((a, i) => {
      if (a.wait > 0) a.wait -= dt;
      else {
        const dx = a.tx - a.x;
        const dz = a.tz - a.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.2) this.graze(a);
        else {
          // It turns as it goes, and only as far as there is room.
          const turn = wrapAngle(Math.atan2(-dx, -dz) - a.heading) * damp(0.9, dt);
          if (Math.abs(turn) > 1e-5) this.traffic.tryTo(a, a.x, a.z, a.heading + turn);
          const step = a.speed * dt * Math.max(0.25, Math.cos(wrapAngle(Math.atan2(-dx, -dz) - a.heading)));
          // Something is in its way: it grazes where it is, and then goes somewhere else.
          if (!this.traffic.tryTo(a, a.x - Math.sin(a.heading) * step, a.z - Math.cos(a.heading) * step, a.heading)) this.graze(a);
        }
      }
      this.q.setFromAxisAngle(this.up, a.heading);
      this.v.set(a.x, this.ground(a.x, a.z), a.z);
      this.m.compose(this.v, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
