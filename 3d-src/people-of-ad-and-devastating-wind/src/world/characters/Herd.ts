import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext } from '../../core/types';
import { LOCATIONS } from '../layout';

interface Animal {
  x: number;
  z: number;
  heading: number;
  tx: number;
  tz: number;
  wait: number;
  speed: number;
}

/** A simple, original low-poly bovine silhouette (body, legs, head, horns). */
function cattleGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, shade: number) => {
    g.translate(x, y, z);
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    const n = ng.attributes.position.count;
    const c = new Float32Array(n * 3).fill(shade);
    ng.setAttribute('color', new THREE.BufferAttribute(c, 3));
    parts.push(ng);
  };
  add(new THREE.BoxGeometry(0.62, 0.62, 1.55), 0, 1.0, 0, 1);
  add(new THREE.BoxGeometry(0.66, 0.5, 0.5), 0, 1.12, -0.45, 1);
  for (const [x, z] of [
    [-0.22, -0.6],
    [0.22, -0.6],
    [-0.22, 0.6],
    [0.22, 0.6],
  ]) add(new THREE.BoxGeometry(0.13, 0.72, 0.13), x, 0.36, z, 0.85);
  add(new THREE.BoxGeometry(0.36, 0.38, 0.5), 0, 1.12, -0.98, 1.05);
  add(new THREE.BoxGeometry(0.62, 0.05, 0.06), 0, 1.36, -0.9, 1.5);
  add(new THREE.BoxGeometry(0.05, 0.5, 0.05), 0, 0.85, 0.82, 0.8);
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  g.computeVertexNormals();
  return g;
}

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

  constructor(count: number, private readonly ground: (x: number, z: number) => number) {
    this.object.name = 'Herd';
    const geo = cattleGeometry();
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
      this.animals.push({ x, z, heading: this.rng() * Math.PI * 2, tx: x, tz: z, wait: this.rng() * 8, speed: 0.35 + this.rng() * 0.25 });
      this.mesh.setColorAt(i, colors[i % colors.length]);
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.setVisible(false);
  }

  setVisible(v: boolean): void {
    this.shown = v;
    this.mesh.visible = v;
  }

  get visible(): boolean {
    return this.shown;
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
        if (d < 0.2) {
          // Graze a while, then amble to a new spot nearby.
          a.wait = 4 + this.rng() * 10;
          const ang = this.rng() * Math.PI * 2;
          const r = Math.sqrt(this.rng()) * 38;
          a.tx = LOCATIONS.herd.x + Math.cos(ang) * r;
          a.tz = LOCATIONS.herd.z + Math.sin(ang) * r;
        } else {
          const step = Math.min(d, a.speed * dt);
          a.x += (dx / d) * step;
          a.z += (dz / d) * step;
          a.heading += wrapAngle(Math.atan2(-dx, -dz) - a.heading) * damp(2, dt);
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
