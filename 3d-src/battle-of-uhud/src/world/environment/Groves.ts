import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { colorize, merge } from '../geo';
import type { Placement } from '../layout';

/** A palm for the distance: a short trunk and seven coarse leaves. */
function coarsePalm(): THREE.BufferGeometry {
  const rng = createRng(9);
  const H = 10;
  const trunk = new THREE.CylinderGeometry(0.2, 0.28, H, 5, 1, true);
  trunk.translate(0.35, H / 2, 0);
  const parts = [colorize(trunk, 0x6b5440, { aSway: () => 0 })];
  for (let i = 0; i < 7; i++) {
    const pts: number[] = [];
    const len = 4 + rng();
    const [segs, droop] = [3, 2.4 + rng() * 1.4];
    const at = (s: number, side: number): [number, number, number] => {
      const t = s / segs;
      return [t * len, Math.sin(t * Math.PI * 0.55) * 1.1 - t * t * droop, side * (Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.62 + 0.05)];
    };
    for (let s = 0; s < segs; s++) pts.push(...at(s, -1), ...at(s, 1), ...at(s + 1, -1), ...at(s, 1), ...at(s + 1, 1), ...at(s + 1, -1));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.rotateY((i / 7) * Math.PI * 2 + rng() * 0.4);
    g.translate(0.8, H, 0);
    g.computeVertexNormals();
    parts.push(colorize(g, new THREE.Color(0x5b7334).multiplyScalar(0.85 + rng() * 0.3), { aSway: () => 0.6 }));
  }
  return merge(parts);
}

/** A palm on the horizon: a trunk and a crown of a few leaves. */
function markPalm(): THREE.BufferGeometry {
  const H = 10;
  const parts: THREE.BufferGeometry[] = [];
  for (const turn of [0, Math.PI / 2]) {
    const q = new THREE.PlaneGeometry(0.5, H);
    q.rotateY(turn);
    q.translate(0.4, H / 2, 0);
    parts.push(colorize(q, 0x6b5440, { aSway: () => 0 }));
  }
  const pts: number[] = [];
  for (let i = 0; i < 6; i++) {
    const [a, c] = [(i / 6) * Math.PI * 2, ((i + 1.25) / 6) * Math.PI * 2];
    const y = H - 0.7 - (i % 2);
    pts.push(0.8, H + 1, 0, 0.8 + Math.sin(c) * 4, y, Math.cos(c) * 4, 0.8 + Math.sin(a) * 4, y, Math.cos(a) * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.computeVertexNormals();
  parts.push(colorize(g, 0x5b7334, { aSway: () => 0 }));
  return merge(parts);
}

/** The palms of one square of land: from afar they are drawn together, from near each by its own distance. */
interface Grove {
  x: number;
  z: number;
  /** How far its palms stand from its middle. */
  r: number;
  palms: number[];
  coarse: THREE.InstancedMesh;
  mark: THREE.InstancedMesh;
}
const SQUARE = 300;

/** The palm gardens of Medina in three degrees of detail, by the distance from the viewer. */
export class Groves {
  readonly object = new THREE.Group();
  private readonly groves: Grove[] = [];
  private readonly matrices: THREE.Matrix4[];
  private readonly near: THREE.InstancedMesh;
  private readonly far: THREE.InstancedMesh;
  private readonly geometries: THREE.BufferGeometry[];
  private readonly nearRadius: number;
  /** Beyond this palms are only marks. */
  private readonly coarseRadius: number;
  private readonly seenFrom = new THREE.Vector3(1e9, 0, 0);

  constructor(opts: { palm: THREE.BufferGeometry; material: THREE.Material; palms: readonly Placement[]; sink: number; quality: QualityProfile; ground: (x: number, z: number) => number }) {
    this.object.name = 'Groves';
    const { palms, material } = opts;
    const level = opts.quality.level;
    this.nearRadius = level === 'low' ? 55 : level === 'medium' ? 85 : 115;
    this.coarseRadius = level === 'low' ? 380 : level === 'medium' ? 650 : 950;
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    this.matrices = palms.map((p) => new THREE.Matrix4().compose(new THREE.Vector3(p.x, opts.ground(p.x, p.z) - opts.sink * p.scale, p.z), q.setFromAxisAngle(up, p.rot), new THREE.Vector3().setScalar(p.scale)));
    const [coarse, mark] = [coarsePalm(), markPalm()];
    this.geometries = [coarse, mark];
    const squares = new Map<string, number[]>();
    palms.forEach((p, i) => {
      const key = `${Math.floor(p.x / SQUARE)},${Math.floor(p.z / SQUARE)}`;
      const list = squares.get(key);
      if (list) list.push(i);
      else squares.set(key, [i]);
    });
    const mesh = (g: THREE.BufferGeometry, list: readonly number[]): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(g, material, list.length);
      list.forEach((n, i) => m.setMatrixAt(i, this.matrices[n]));
      m.computeBoundingSphere();
      m.visible = false;
      this.object.add(m);
      return m;
    };
    for (const list of squares.values()) {
      const x = list.reduce((sum, i) => sum + palms[i].x, 0) / list.length;
      const z = list.reduce((sum, i) => sum + palms[i].z, 0) / list.length;
      const c = mesh(coarse, list);
      const m = mesh(mark, list);
      // Both show the same palms.
      m.instanceMatrix = c.instanceMatrix;
      this.groves.push({ x, z, r: Math.max(...list.map((i) => Math.hypot(palms[i].x - x, palms[i].z - z))), palms: list, coarse: c, mark: m });
    }
    // As many as ever stand near the viewer at once.
    let most = 1;
    for (const o of this.groves) most = Math.max(most, this.groves.reduce((sum, b) => sum + (Math.hypot(b.x - o.x, b.z - o.z) < this.nearRadius + b.r + o.r ? b.palms.length : 0), 0));
    const pool = (g: THREE.BufferGeometry): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(g, material, most);
      m.count = 0;
      m.frustumCulled = false;
      m.receiveShadow = true;
      this.object.add(m);
      return m;
    };
    this.near = pool(opts.palm);
    this.near.name = 'Palms';
    this.near.castShadow = level === 'high';
    this.far = pool(coarse);
  }

  /** Chooses again how finely each palm is drawn when the viewer has moved. */
  update(eye: THREE.Vector3): void {
    if (this.seenFrom.distanceToSquared(eye) < 15 * 15) return;
    this.seenFrom.copy(eye);
    let near = 0;
    let far = 0;
    const at = new THREE.Vector3();
    for (const o of this.groves) {
      const d = Math.hypot(o.x - eye.x, o.z - eye.z);
      const each = d < this.nearRadius + o.r;
      o.coarse.visible = !each && d < this.coarseRadius;
      o.mark.visible = !each && !o.coarse.visible;
      if (!each) continue;
      for (const i of o.palms) {
        const m = this.matrices[i];
        at.setFromMatrixPosition(m);
        if (Math.hypot(at.x - eye.x, at.z - eye.z) < this.nearRadius) this.near.setMatrixAt(near++, m);
        else this.far.setMatrixAt(far++, m);
      }
    }
    this.near.count = near;
    this.near.instanceMatrix.needsUpdate = true;
    this.far.count = far;
    this.far.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.object.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    this.object.removeFromParent();
  }
}
