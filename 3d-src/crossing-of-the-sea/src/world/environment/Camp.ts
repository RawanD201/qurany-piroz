import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { jar, logs, paint, pole } from '../../build/kit';
import { type SurfaceKind, createSurface } from '../../build/surfaces';
import { fit, moved } from '../../controls/solid/fit';
import type { Obstacle } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { Flames } from '../../gfx/flames';
import { CAMPFIRES, campTentLayout } from '../layout';
import { patchStandardMaterial } from '../shaders/standardPatch';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { TENT_CLOTH, TENT_SHAPES, buildTent } from './tents';
import { castAsSheet } from '../../gfx/shadowOffset';

const hex = (h: number): THREE.Color => new THREE.Color().setHex(h);

/** The tents of the camp, what stands around them, and the fires at night. ARTISTIC. */
export class Camp {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly solids: Obstacle[] = [];
  private readonly materials = new Map<SurfaceKind, THREE.Material>();
  private readonly flames: Flames;
  private readonly lights: THREE.PointLight[] = [];

  constructor(
    private readonly shared: SharedUniforms,
    q: QualityProfile,
    private readonly ground: (x: number, z: number) => number,
  ) {
    this.object.name = 'Camp';
    const detail = q.level === 'high' ? 1.25 : q.level === 'medium' ? 0.9 : 0.6;
    this.tents(q, detail);
    this.hearths(q);
    this.flames = new Flames(kitUniforms(shared), CAMPFIRES.length * 5);
    this.object.add(this.flames.mesh);
  }

  private material(kind: SurfaceKind): THREE.Material {
    let m = this.materials.get(kind);
    if (!m) {
      m = patchStandardMaterial(createSurface(kitUniforms(this.shared), kind, { above: 'position.y' }), this.shared, { key: `camp-${kind}`, passageLighting: false });
      this.materials.set(kind, m);
    }
    return m;
  }

  private add(mesh: THREE.InstancedMesh | THREE.Mesh, cast: boolean): void {
    mesh.castShadow = cast;
    castAsSheet(mesh);
    mesh.receiveShadow = true;
    mesh.userData.hotspot = 'encampment';
    this.object.add(mesh);
    this.pickables.push(mesh);
  }

  private tents(q: QualityProfile, detail: number): void {
    const m = new THREE.Matrix4();
    const at = new THREE.Vector3();
    const turn = new THREE.Quaternion();
    const size = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const tint = new THREE.Color();
    const layout = campTentLayout();
    TENT_SHAPES.forEach((shape, k) => {
      const mine = layout.filter((_, i) => i % TENT_SHAPES.length === k);
      const lists = new Map<SurfaceKind, THREE.BufferGeometry[]>();
      const room: Obstacle[] = [];
      buildTent(shape, 11 + k * 7, detail, (kind, g) => {
        room.push(...fit(g));
        const l = lists.get(kind);
        if (l) l.push(g);
        else lists.set(kind, [g]);
      });
      for (const t of mine) this.solids.push(...moved(room, m.compose(at.set(t.x, this.ground(t.x, t.z) - 0.03, t.z), turn.setFromAxisAngle(up, t.rotation), size.setScalar(t.scale))));
      for (const [kind, list] of lists) {
        const geo = mergeGeometries(list);
        for (const g of list) g.dispose();
        if (!geo) throw new Error('tent geometry merge failed');
        const mesh = new THREE.InstancedMesh(geo, this.material(kind), mine.length);
        mine.forEach((t, i) => {
          m.compose(at.set(t.x, this.ground(t.x, t.z) - 0.03, t.z), turn.setFromAxisAngle(up, t.rotation), size.setScalar(t.scale));
          mesh.setMatrixAt(i, m);
          if (kind === 'cloth') mesh.setColorAt(i, tint.setHex(TENT_CLOTH[Math.floor(t.tint * TENT_CLOTH.length) % TENT_CLOTH.length]));
        });
        mesh.computeBoundingSphere();
        mesh.name = `tent-${k}-${kind}`;
        this.add(mesh, q.shadows && kind !== 'clay');
      }
    });
  }

  /** Rings of stones with half-burnt wood, and a pot by each. */
  private hearths(q: QualityProfile): void {
    const rng = createRng(77);
    const lists: Record<'stone' | 'wood' | 'clay', THREE.BufferGeometry[]> = { stone: [], wood: [], clay: [] };
    CAMPFIRES.forEach((f, k) => {
      const y = this.ground(f.x, f.z);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + rng() * 0.2;
        const g = new THREE.IcosahedronGeometry(0.15 + rng() * 0.07, 2);
        const p = g.getAttribute('position');
        const [sx, sy, sz] = [0.8 + rng() * 0.6, 0.6 + rng() * 0.4, 0.8 + rng() * 0.5];
        for (let j = 0; j < p.count; j++) {
          const n = 1 + 0.12 * Math.sin(p.getX(j) * 23 + i) * Math.cos(p.getZ(j) * 19 + k);
          p.setXYZ(j, p.getX(j) * sx * n, p.getY(j) * sy * n, p.getZ(j) * sz * n);
        }
        g.computeVertexNormals();
        g.translate(f.x + Math.cos(a) * 0.82, y + 0.05, f.z + Math.sin(a) * 0.82);
        lists.stone.push(paint(g, hex(0x6f665b).multiplyScalar(0.7 + rng() * 0.5)));
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        lists.wood.push(pole([f.x + Math.cos(a) * 0.55, y + 0.03, f.z + Math.sin(a) * 0.55], [f.x + Math.cos(a + 2.7) * 0.1, y + 0.34, f.z + Math.sin(a + 2.7) * 0.1], 0.055, 0.045, hex(0x2c211a), 7));
      }
      lists.wood.push(...logs(f.x + 2.1, y, f.z - 1.3, 0.6 + k, 2, 0.9, hex(0x7a6044), rng));
      lists.clay.push(jar(2, f.x - 1.2, y - 0.02, f.z + 0.7, 0.55, 1, hex(0x7d5a40), 16), jar(1, f.x - 1.65, y - 0.02, f.z + 0.2, 0.62, 2, hex(0xa8764e), 14));
    });
    for (const kind of ['stone', 'wood', 'clay'] as const) {
      for (const g of lists[kind]) this.solids.push(...fit(g));
      const geo = mergeGeometries(lists[kind]);
      for (const g of lists[kind]) g.dispose();
      if (!geo) throw new Error('hearth geometry merge failed');
      const mesh = new THREE.Mesh(geo, this.material(kind));
      mesh.name = `hearth-${kind}`;
      this.add(mesh, false);
    }
    for (const f of CAMPFIRES.slice(0, q.level === 'low' ? 1 : 3)) {
      const light = new THREE.PointLight(0xff9a4a, 0, 60, 1.7);
      light.position.set(f.x, this.ground(f.x, f.z) + 1.7, f.z);
      this.lights.push(light);
      this.object.add(light);
    }
  }

  /** `night`: 0 by day (fires out) .. 1. */
  update(time: number, night: number, eye: THREE.Vector3): void {
    const near = Math.hypot(eye.x + 70, eye.z - 300) < 1500;
    this.object.visible = near;
    this.flames.begin();
    if (near && night > 0.05) {
      CAMPFIRES.forEach((f, k) => {
        const y = this.ground(f.x, f.z) + 0.12;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + k;
          const r = i ? 0.27 : 0;
          this.flames.add(f.x + Math.cos(a) * r, y, f.z + Math.sin(a) * r, (i ? 0.85 : 1.5) * Math.min(1, night * 1.6), (k * 0.31 + i * 0.17) % 1);
        }
      });
    }
    this.flames.end();
    this.lights.forEach((l, i) => {
      l.intensity = night * 95 * (0.82 + 0.14 * Math.sin(time * 9.1 + i * 1.7) * Math.sin(time * 5.3 + i * 3.6) + 0.06 * Math.sin(time * 23 + i));
    });
  }

  dispose(): void {
    this.flames.dispose();
    for (const o of this.object.children) {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      if ((o as THREE.PointLight).isPointLight) (o as THREE.PointLight).dispose();
    }
    for (const m of this.materials.values()) m.dispose();
    this.object.removeFromParent();
  }
}
