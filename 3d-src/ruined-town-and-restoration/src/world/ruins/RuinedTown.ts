import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, buildings, potteryShards, roofDebris, rubbleStones, toWorld, wallPieces } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import type { Solid } from '../../controls/solid/solids';
import { turnedSolid } from '../turnedSolid';
import type { Mound } from './footing';
import { MeshBuilder } from './MeshBuilder';

export interface RuinedTownOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  stoneMap: THREE.Texture;
  stoneNormal: THREE.Texture;
  grid: HeightGrid;
}

const C = (hex: number) => new THREE.Color(hex);
/** Stone tints (multiplied with the masonry texture). Reconstruction. */
const TINTS = [0xffffff, 0xf6efe4, 0xece2d2, 0xe2d6c4, 0xf2e8dc, 0xd8ccba].map(C);
const BEAM = C(0x4a3a2c);
const BEAM_DARK = C(0x2f251d);
const SLAB = C(0x8a7458);
const PLASTER = C(0xbfae92);

/**
 * The ruined town: every standing wall fragment, fallen roof beams and roof
 * slabs inside the houses with stones from the walls lying over them, rubble
 * heaps and scattered stones, broken pottery, the dry well and the stumps of
 * columns in the large building. A visual reconstruction of "a township which
 * had fallen into utter ruin" (2:259); nothing here is a historical model.
 */
export class RuinedTown implements WorldSystem {
  readonly object = new THREE.Group();
  /** What the walls have lost and what stands about in them: one cannot pass through it. */
  readonly solids: Solid[] = [];
  /** Mounds of rubble, which one climbs over. */
  readonly mounds: Mound[] = [];
  private readonly disposables: Array<{ dispose(): void }> = [];

  constructor(opts: RuinedTownOptions) {
    this.object.name = 'RuinedTown';
    const q = opts.quality;
    const rng = createRng(31415);
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    // ------------------------------------------------------------ masonry
    const mb = new MeshBuilder();
    for (const p of wallPieces()) {
      const tint = TINTS[Math.floor(rng() * TINTS.length)].clone();
      if (p.tag === 'fieldWall') tint.multiplyScalar(0.86);
      const g = Math.min(p.base, ground(p.x, p.z));
      const sink = 0.45;
      mb.frame(p.x, g - sink, p.z, p.rot);
      const h = p.h + (p.base - g) + sink;
      mb.box(0, h / 2, 0, p.len, h, p.thick, tint, { grime: 0.28, topTint: 0.86 });
      // Broken tops: a few loose blocks of uneven height (more at high quality).
      const blocks = p.tag === 'fieldWall' ? 1 : q.detail ? 3 : q.level === 'medium' ? 2 : 1;
      for (let i = 0; i < blocks; i++) {
        if (rng() < 0.35) continue;
        const bw = Math.min(p.len * 0.9, 0.35 + rng() * 0.5);
        const bh = 0.18 + rng() * 0.28;
        const bx = (rng() - 0.5) * (p.len - bw);
        const bz = (rng() - 0.5) * p.thick * 0.3;
        const bd = p.thick * (0.7 + rng() * 0.3);
        mb.box(bx, h + bh / 2 - 0.04, bz, bw, bh, bd, tint, { topTint: 0.86 });
        const [c, s] = [Math.cos(p.rot), Math.sin(p.rot)];
        const top = g - sink + h;
        this.solids.push({ kind: 'rect', x: p.x + bx * c + bz * s, z: p.z - bx * s + bz * c, hw: bw / 2, hd: bd / 2, rot: p.rot, y0: top - 0.04, y1: top + bh - 0.04 });
      }
    }
    // Rubble mounds where houses fell most completely.
    const mound = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const m4 = new THREE.Matrix4();
    for (const b of buildings()) {
      const n = Math.round(1 + b.damage * 4);
      for (let i = 0; i < n; i++) {
        const [x, z] = toWorld(b, (rng() - 0.5) * b.w * 0.8, (rng() - 0.5) * b.d * 0.8);
        const r = 0.9 + rng() * 1.4 * b.damage;
        const hgt = 0.25 + rng() * 0.55 * b.damage;
        const turn = rng() * 6;
        m4.compose(new THREE.Vector3(x, ground(x, z) - 0.05, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(r * 1.3, hgt, r));
        this.mounds.push({ x, y: ground(x, z) - 0.05, z, rx: r * 1.3, rz: r, h: hgt, turn });
        mb.geometry(mound, m4, TINTS[2].clone().multiplyScalar(0.8));
      }
    }
    // Column stumps and a fallen drum in the large building.
    const hall = buildings()[0];
    const drum = new THREE.CylinderGeometry(0.42, 0.45, 1, 10);
    for (let i = 0; i < 6; i++) {
      const lx = (i % 3) * 4.5 - 4.5;
      const lz = i < 3 ? -2 : 2;
      const [x, z] = toWorld(hall, lx, lz);
      const hgt = 0.6 + rng() * 2.4;
      m4.compose(new THREE.Vector3(x, ground(x, z) + hgt / 2 - 0.1, z), new THREE.Quaternion(), new THREE.Vector3(1, hgt, 1));
      mb.geometry(drum, m4, TINTS[1]);
      this.solids.push({ kind: 'circle', x, z, r: 0.45, y0: ground(x, z) - 0.2, y1: ground(x, z) + hgt - 0.1 });
    }
    {
      const [x, z] = toWorld(hall, 1.5, 0.2);
      m4.compose(new THREE.Vector3(x, ground(x, z) + 0.38, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, Math.PI / 2)), new THREE.Vector3(0.9, 1.6, 0.9));
      mb.geometry(drum, m4, TINTS[3]);
      this.solids.push(turnedSolid('slab', m4, [0.45, 0.5, 0.45]));
    }
    // The dry well: a ring of stones around a dark shaft, one coping stone fallen.
    {
      const w = LOCATIONS.well;
      const gy = ground(w.x, w.z);
      const ring = new THREE.TorusGeometry(1.15, 0.32, 6, 14);
      ring.rotateX(Math.PI / 2);
      m4.compose(new THREE.Vector3(w.x, gy + 0.45, w.z), new THREE.Quaternion(), new THREE.Vector3(1, 1.5, 1));
      mb.geometry(ring, m4, TINTS[0]);
      const shaft = new THREE.CylinderGeometry(0.85, 0.85, 0.2, 14);
      m4.compose(new THREE.Vector3(w.x, gy + 0.32, w.z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
      mb.geometry(shaft, m4, C(0x080605));
      this.solids.push(mb.orientedBox(w.x + 1.6, gy + 0.2, w.z + 0.6, 1.1, 0.35, 0.6, 0.5, 0.15, 0.2, TINTS[1]));
      ring.dispose();
      shaft.dispose();
    }
    mound.dispose();
    drum.dispose();
    const masonryGeo = mb.build();
    const masonryMat = new THREE.MeshStandardMaterial({ map: opts.stoneMap, normalMap: opts.stoneNormal, vertexColors: true, roughness: 0.94, metalness: 0 });
    masonryMat.name = 'Masonry';
    masonryMat.normalScale.set(0.9, 0.9);
    const masonry = new THREE.Mesh(masonryGeo, masonryMat);
    masonry.name = 'Masonry';
    masonry.castShadow = true;
    masonry.receiveShadow = true;
    this.object.add(masonry);
    this.disposables.push(masonryGeo, masonryMat);

    // ------------------------------------------------------------ fallen roofs
    const db = new MeshBuilder();
    for (const d of roofDebris()) {
      if (d.kind === 'beam') {
        this.solids.push(db.orientedBox(d.x, d.y, d.z, d.w, d.h, d.d, d.yaw, d.tilt, d.roll, rng() < 0.4 ? BEAM_DARK : BEAM));
      } else {
        // Roof slabs: packed earth over reeds; the underside shows plaster.
        this.solids.push(db.orientedBox(d.x, d.y, d.z, d.w, d.h, d.d, d.yaw, d.tilt, d.roll, rng() < 0.5 ? SLAB : PLASTER.clone().multiplyScalar(0.85)));
      }
    }
    const debrisGeo = db.build();
    const debrisMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    debrisMat.name = 'RoofDebris';
    const debris = new THREE.Mesh(debrisGeo, debrisMat);
    debris.name = 'RoofDebris';
    debris.castShadow = true;
    debris.receiveShadow = true;
    this.object.add(debris);
    this.disposables.push(debrisGeo, debrisMat);

    // ------------------------------------------------------------ rubble (instanced)
    const stones = rubbleStones(q.rubbleScale);
    const stoneGeo = new THREE.DodecahedronGeometry(1, 0);
    {
      const p = stoneGeo.attributes.position;
      const r2 = createRng(5);
      for (let i = 0; i < p.count; i++) {
        const k = 0.75 + r2() * 0.4;
        p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * 0.8, p.getZ(i) * k);
      }
      stoneGeo.computeVertexNormals();
    }
    const stoneMat = new THREE.MeshStandardMaterial({ map: opts.stoneMap, roughness: 0.95, metalness: 0 });
    stoneMat.name = 'Rubble';
    const rubble = new THREE.InstancedMesh(stoneGeo, stoneMat, Math.max(1, stones.length));
    rubble.name = 'Rubble';
    const e = new THREE.Euler();
    const qn = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const tint = new THREE.Color();
    stones.forEach((s, i) => {
      e.set(s.tilt, s.rot, s.tilt * 0.5);
      qn.setFromEuler(e);
      pos.set(s.x, ground(s.x, s.z) + s.y + s.s * 0.35, s.z);
      scl.set(s.s, s.s, s.s);
      m4.compose(pos, qn, scl);
      rubble.setMatrixAt(i, m4);
      // Small stones on the ground are stepped over.
      if (s.y + s.s * 1.4 > 0.35) this.solids.push(turnedSolid('lump', m4, [1.32, 0.84, 1.06]));
      const k = 0.82 + rng() * 0.25;
      rubble.setColorAt(i, tint.setRGB(k, k * 0.95, k * 0.86));
    });
    rubble.count = stones.length;
    rubble.instanceMatrix.needsUpdate = true;
    if (rubble.instanceColor) rubble.instanceColor.needsUpdate = true;
    rubble.castShadow = q.level !== 'low';
    rubble.receiveShadow = true;
    rubble.computeBoundingSphere();
    this.object.add(rubble);
    this.disposables.push(stoneGeo, stoneMat, rubble);

    // ------------------------------------------------------------ pottery shards
    const shards = potteryShards(q.rubbleScale);
    const shardGeo = new THREE.CylinderGeometry(1, 1, 0.5, 6, 1, true, 0, 1.4);
    const shardMat = new THREE.MeshStandardMaterial({ color: 0xb06a42, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
    shardMat.name = 'Pottery';
    const pottery = new THREE.InstancedMesh(shardGeo, shardMat, Math.max(1, shards.length));
    pottery.name = 'Pottery';
    shards.forEach((s, i) => {
      e.set(Math.PI / 2 + s.tilt * 0.3, s.rot, 0);
      qn.setFromEuler(e);
      pos.set(s.x, ground(s.x, s.z) + 0.05, s.z);
      scl.set(s.s, s.s, s.s);
      m4.compose(pos, qn, scl);
      pottery.setMatrixAt(i, m4);
      const k = 0.75 + rng() * 0.35;
      pottery.setColorAt(i, tint.setRGB(k, k * 0.92, k * 0.85));
    });
    pottery.count = shards.length;
    pottery.instanceMatrix.needsUpdate = true;
    if (pottery.instanceColor) pottery.instanceColor.needsUpdate = true;
    pottery.receiveShadow = true;
    pottery.computeBoundingSphere();
    this.object.add(pottery);
    this.disposables.push(shardGeo, shardMat, pottery);
  }

  update(_ctx: FrameContext): void {
    /* Static. */
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.object.removeFromParent();
  }
}
