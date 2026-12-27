/**
 * Light two-wheeled war carts drawn by a pair of horses. The passages only say
 * that Pharaoh and his troops pursued (10:90, 20:78); carts, riders and foot
 * soldiers are an ARTISTIC reconstruction, kept to the distance.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';
import { patchStandardMaterial } from '../shaders/standardPatch';
import { castAsSheet } from '../../gfx/shadowOffset';

export const CART = {
  wheel: 0.48,
  /** Height of the floor the driver stands on. */
  floor: 0.66,
  /** Where the horses stand: sideways and forward of the axle. */
  horses: [0.44, 2.35] as const,
} as const;

const WOOD = 0x6a4b2e;
const DARK = 0x3a2919;
const HIDE = 0x8a6b48;
const ROPE = 0x4b3826;

function paint(g: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  g.deleteAttribute('uv');
  const n = g.getAttribute('position').count;
  const c = new THREE.Color(hex);
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

function rod(a: readonly number[], b: readonly number[], r: number, hex: number, r2 = r): THREE.BufferGeometry {
  const from = new THREE.Vector3(...(a as [number, number, number]));
  const to = new THREE.Vector3(...(b as [number, number, number]));
  const d = to.clone().sub(from);
  const g = new THREE.CylinderGeometry(r2, r, d.length(), 6, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
  return paint(g, hex);
}

function join(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts);
  if (!g) throw new Error('cart geometry merge failed');
  for (const p of parts) p.dispose();
  return g;
}

function body(): THREE.BufferGeometry {
  const f = CART.floor;
  const parts: THREE.BufferGeometry[] = [];
  parts.push(paint(new THREE.BoxGeometry(1.0, 0.06, 0.62).translate(0, f, 0.1), WOOD));
  parts.push(paint(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 18, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.7).translate(0, f, 0.4), WOOD));
  // The curved screen of hide around the front, and its rail.
  parts.push(paint(new THREE.CylinderGeometry(0.5, 0.48, 0.66, 20, 3, true, -Math.PI / 2, Math.PI).scale(1, 1, 0.7).translate(0, f + 0.35, 0.4), HIDE));
  parts.push(paint(new THREE.TorusGeometry(0.5, 0.022, 6, 20, Math.PI).rotateX(Math.PI / 2).scale(1, 1, 0.7).translate(0, f + 0.7, 0.4), DARK));
  for (const x of [-0.5, 0.5]) {
    parts.push(rod([x, f + 0.7, 0.4], [x, f + 0.62, -0.2], 0.02, DARK), rod([x, f + 0.62, -0.2], [x, f, -0.2], 0.02, DARK));
    parts.push(rod([x * 0.2, 1.62, 0.62], [x * 0.7, 1.42, 3.05], 0.008, ROPE));
  }
  // Axle, pole and yoke.
  parts.push(rod([-0.86, CART.wheel, 0], [0.86, CART.wheel, 0], 0.035, DARK));
  parts.push(rod([0, f - 0.05, 0.2], [0, 0.78, 1.5], 0.04, WOOD), rod([0, 0.78, 1.5], [0, 1.36, 2.85], 0.034, WOOD, 0.026));
  parts.push(rod([-0.72, 1.5, 2.8], [0.72, 1.5, 2.8], 0.03, WOOD), rod([0, 1.34, 2.82], [0, 1.52, 2.8], 0.028, DARK));
  return join(parts);
}

function wheel(): THREE.BufferGeometry {
  const r = CART.wheel;
  const parts = [paint(new THREE.TorusGeometry(r - 0.03, 0.03, 6, 26).rotateY(Math.PI / 2), DARK), paint(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10).rotateZ(Math.PI / 2), WOOD)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    parts.push(rod([0, 0, 0], [0, Math.cos(a) * (r - 0.03), Math.sin(a) * (r - 0.03)], 0.022, WOOD, 0.016));
  }
  return join(parts);
}

export class Carts {
  readonly object = new THREE.Group();
  readonly meshes: THREE.InstancedMesh[];
  private readonly bodies: THREE.InstancedMesh;
  private readonly wheels: THREE.InstancedMesh;
  private readonly material: THREE.MeshStandardMaterial;
  private n = 0;
  private readonly m = new THREE.Matrix4();
  private readonly w = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly at = new THREE.Vector3();
  private readonly one = new THREE.Vector3();

  constructor(shared: SharedUniforms, private readonly capacity: number, shadows: boolean) {
    this.object.name = 'Carts';
    this.material = patchStandardMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, name: 'Carts' }), shared, { key: 'carts' });
    this.bodies = new THREE.InstancedMesh(body(), this.material, capacity);
    this.wheels = new THREE.InstancedMesh(wheel(), this.material, capacity * 2);
    this.meshes = [this.bodies, this.wheels];
    for (const mesh of this.meshes) {
      mesh.frustumCulled = false;
      mesh.castShadow = shadows;
      castAsSheet(mesh);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      mesh.count = 0;
      this.object.add(mesh);
    }
  }

  begin(): void {
    this.n = 0;
  }

  /** `rolled`: metres the wheels have covered. Hidden carts are simply not added. */
  add(x: number, y: number, z: number, yaw: number, pitch: number, rolled: number): void {
    if (this.n >= this.capacity) return;
    this.m.compose(this.at.set(x, y, z), this.q.setFromEuler(this.e.set(-pitch, yaw, 0, 'YXZ')), this.one.setScalar(1));
    this.bodies.setMatrixAt(this.n, this.m);
    for (const side of [0, 1]) {
      this.w.makeRotationX(rolled / CART.wheel).setPosition(side ? 0.72 : -0.72, CART.wheel, 0);
      this.wheels.setMatrixAt(this.n * 2 + side, this.w.premultiply(this.m));
    }
    this.n++;
  }

  end(): void {
    this.bodies.count = this.n;
    this.wheels.count = this.n * 2;
    for (const m of this.meshes) {
      m.visible = this.n > 0;
      m.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.geometry.dispose();
      m.dispose();
    }
    this.material.dispose();
  }
}
