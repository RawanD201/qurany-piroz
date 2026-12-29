import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, acaciaPlacements, rockPlacements, shrubPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { acaciaGeometry, swayMaterial } from './acacia';
import { perPoint, smoothNormals } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

function shrubGeometry(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.8, 1);
  const p = g.attributes.position;
  const rng = createRng(77);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.7 + rough(i) * 0.5;
    p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.15, p.getY(i) * k * 0.6) + 0.32, p.getZ(i) * k * 1.2);
  }
  smoothNormals(g);
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  const n = ng.attributes.position.count;
  const col = new Float32Array(n * 3).fill(1);
  const sw = new Float32Array(n);
  for (let i = 0; i < n; i++) sw[i] = Math.max(0, ng.attributes.position.getY(i)) * 0.3;
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ng.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  ng.deleteAttribute('uv');
  return ng;
}

function rockGeometry(): THREE.BufferGeometry {
  const g = new THREE.DodecahedronGeometry(1, 1);
  const p = g.attributes.position;
  const rng = createRng(91);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.72 + rough(i) * 0.45;
    p.setXYZ(i, p.getX(i) * k * 1.3, p.getY(i) * k * 0.72, p.getZ(i) * k);
  }
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  ng.computeVertexNormals();
  ng.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count * 3).fill(1), 3));
  ng.deleteAttribute('uv');
  return ng;
}

/** Scattered acacias, desert shrubs and granite boulders as instanced meshes. */
export class Vegetation {
  readonly object = new THREE.Group();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Vegetation';
    const q = opts.quality;
    const acacias = [acaciaGeometry(11), acaciaGeometry(23, { height: 4.2, spread: 3.4, trunks: 2 }), acaciaGeometry(37, { height: 6, spread: 4.8, trunks: 2 })];
    const shrubGeo = shrubGeometry();
    const rockGeo = rockGeometry();
    this.geometries.push(...acacias, shrubGeo, rockGeo);
    const treeMat = swayMaterial('Acacia', opts.shared.uTime, opts.shared.uWind, 0.06, 0.88);
    const shrubMat = swayMaterial('Shrub', opts.shared.uTime, opts.shared.uWind, 0.12, 0.95);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, flatShading: true });
    rockMat.name = 'Rock';
    this.materials.push(treeMat, shrubMat, rockMat);

    const rng = createRng(4321);
    const shrubColors = [0x7a7a4c, 0x6a6a44, 0x8a8058, 0x5e6440, 0x9a8c62].map((c) => new THREE.Color(c));
    const rockColors = [0x6e5446, 0x5e483c, 0x7a6252, 0x584640, 0x8a705c].map((c) => new THREE.Color(c));
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    const build = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, list: Placement[], tint: THREE.Color[] | null, opt: { yScale?: number; sink?: number; shadows: boolean }) => {
      if (!list.length) return;
      addRelief(mat, { kind: mat.side === THREE.DoubleSide ? 'plant' : 'ground', level: opts.quality.level });
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.name = name;
      const m = new THREE.Matrix4();
      const qn = new THREE.Quaternion();
      const s = new THREE.Vector3();
      const pos = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);
      list.forEach((p, i) => {
        qn.setFromAxisAngle(up, p.rot);
        s.set(p.scale, p.scale * (opt.yScale ?? 1), p.scale);
        pos.set(p.x, ground(p.x, p.z) - (opt.sink ?? 0) * p.scale, p.z);
        m.compose(pos, qn, s);
        im.setMatrixAt(i, m);
        if (tint) im.setColorAt(i, tint[Math.floor(rng() * tint.length)]);
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = opt.shadows;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      this.object.add(im);
    };
    const trees = acaciaPlacements(q.vegetationScale);
    acacias.forEach((geo, k) =>
      build(
        `Acacias${k}`,
        geo,
        treeMat,
        trees.filter((_, i) => i % acacias.length === k),
        null,
        { shadows: true, sink: 0.05 },
      ),
    );
    build('Shrubs', shrubGeo, shrubMat, shrubPlacements(q.vegetationScale), shrubColors, { shadows: false, sink: 0.1 });
    build('Rocks', rockGeo, rockMat, rockPlacements(q.vegetationScale), rockColors, { shadows: q.level === 'high', sink: 0.35 });
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}
