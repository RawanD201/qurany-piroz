import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  type Placement,
  olivePlacements,
  reedPlacements,
  riverTreePlacements,
  rockPlacements,
  shrubPlacements,
  treePlacements,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { perPoint, smoothNormals } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';
import type { Obstacle } from '../../controls/Collision';

/** Adds vertex colours and a sway weight to a geometry (non-indexed, no uvs). */
function colored(geo: THREE.BufferGeometry, color: THREE.Color | ((y: number, i: number) => THREE.Color), sway: (y: number) => number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const sw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = g.attributes.position.getY(i);
    const c = typeof color === 'function' ? color(y, i) : color;
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
    sw[i] = sway(y);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  if (g.attributes.uv) g.deleteAttribute('uv');
  smoothNormals(g);
  return g;
}

function blob(r: number, seed: number, squash = 0.75, detail = 1): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position;
  const rng = createRng(seed);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.78 + rough(i) * 0.4;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * squash, p.getZ(i) * k);
  }
  return g;
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const m = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return m;
}

/** An olive tree (original low-poly model): a short, gnarled trunk and a broad silver-green crown. */
function oliveGeometry(): THREE.BufferGeometry {
  const rng = createRng(31);
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.22, 0.42, 2.2, 6, 4, true);
  trunk.translate(0, 1.1, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    tp.setX(i, tp.getX(i) + Math.sin(y * 2.2) * 0.18);
    tp.setZ(i, tp.getZ(i) + Math.cos(y * 1.7) * 0.12);
  }
  parts.push(colored(trunk, new THREE.Color(0x5a4a3a), () => 0));
  const leaf = new THREE.Color(0x7b8a5e);
  for (let i = 0; i < 5; i++) {
    const b = blob(1.3 + rng() * 0.5, 40 + i, 0.6);
    const a = (i / 5) * Math.PI * 2;
    b.translate(Math.cos(a) * 1.1, 2.6 + rng() * 0.6, Math.sin(a) * 1.1);
    parts.push(colored(b, leaf.clone().offsetHSL(0, 0, (rng() - 0.5) * 0.06), (y) => 0.15 + (y - 2) * 0.12));
  }
  const top = blob(1.5, 49, 0.55);
  top.translate(0, 3.3, 0);
  parts.push(colored(top, leaf, (y) => 0.2 + (y - 2) * 0.12));
  return merge(parts);
}

/** A terebinth / oak (original low-poly model): a stout trunk and a dark, rounded crown. */
function treeGeometry(): THREE.BufferGeometry {
  const rng = createRng(32);
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.28, 0.5, 3.2, 6, 2, true);
  trunk.translate(0, 1.6, 0);
  parts.push(colored(trunk, new THREE.Color(0x4e4032), () => 0));
  const leaf = new THREE.Color(0x4f5e32);
  for (let i = 0; i < 6; i++) {
    const b = blob(1.8 + rng() * 0.6, 60 + i, 0.7);
    const a = (i / 6) * Math.PI * 2 + rng();
    b.translate(Math.cos(a) * 1.6, 4 + rng() * 0.9, Math.sin(a) * 1.6);
    parts.push(colored(b, leaf.clone().offsetHSL(0, 0, (rng() - 0.5) * 0.05), (y) => 0.12 + (y - 3) * 0.1));
  }
  const top = blob(2.2, 69, 0.65);
  top.translate(0, 5.2, 0);
  parts.push(colored(top, leaf, (y) => 0.2 + (y - 3) * 0.1));
  return merge(parts);
}

/** A tamarisk / willow by the water (original low-poly model): several stems and a feathery crown. */
function riverTreeGeometry(): THREE.BufferGeometry {
  const rng = createRng(33);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.CylinderGeometry(0.08, 0.16, 3.4, 5, 1, true);
    s.translate(0, 1.7, 0);
    s.rotateZ((rng() - 0.5) * 0.5);
    s.rotateY(rng() * Math.PI * 2);
    parts.push(colored(s, new THREE.Color(0x5e5244), () => 0));
  }
  const leaf = new THREE.Color(0x6f7c55);
  for (let i = 0; i < 5; i++) {
    const c = new THREE.ConeGeometry(1.3 + rng() * 0.5, 3.4 + rng(), 7, 1, true);
    const a = (i / 5) * Math.PI * 2;
    c.translate(Math.cos(a) * 0.9, 3.6 + rng() * 0.8, Math.sin(a) * 0.9);
    parts.push(colored(c, leaf.clone().offsetHSL(0, 0, (rng() - 0.5) * 0.06), (y) => 0.2 + (y - 2) * 0.18));
  }
  return merge(parts);
}

/** A clump of reeds: thin tapering blades. */
function reedGeometry(): THREE.BufferGeometry {
  const rng = createRng(34);
  const pts: number[] = [];
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2;
    const r = rng() * 0.5;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const h = 1.6 + rng() * 1.3;
    const lean = (rng() - 0.5) * 0.5;
    const w = 0.035;
    const ox = Math.cos(a + 1.57) * w;
    const oz = Math.sin(a + 1.57) * w;
    pts.push(x - ox, 0, z - oz, x + ox, 0, z + oz, x + lean, h, z + lean * 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return colored(g, (y) => new THREE.Color(0x6e7a3a).lerp(new THREE.Color(0xb0a462), Math.min(1, y / 2.6)), (y) => y * 0.25);
}

function shrubGeometry(): THREE.BufferGeometry {
  const g = blob(0.8, 77, 0.65);
  g.translate(0, 0.35, 0);
  return colored(g, new THREE.Color(0xffffff), (y) => y * 0.3);
}

function rockGeometry(): THREE.BufferGeometry {
  const g = new THREE.DodecahedronGeometry(1, 1);
  const p = g.attributes.position;
  const rng = createRng(91);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.7 + rough(i) * 0.5;
    p.setXYZ(i, p.getX(i) * k * 1.3, p.getY(i) * k * 0.75, p.getZ(i) * k);
  }
  return colored(g, new THREE.Color(0xffffff), () => 0);
}

/**
 * Trees, reeds, shrubs and boulders as instanced meshes (all original models
 * made in code). Olive groves around the settlement, terebinths on the hills,
 * tamarisks and reeds along the river.
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** What of it is solid: trunks, crowns, shrubs and the larger rocks (reeds and grass are walked through). */
  readonly solids: Obstacle[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Vegetation';
    const q = opts.quality;
    const swayMat = (name: string, rough: number, strength: number) => {
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, side: THREE.DoubleSide });
      m.name = name;
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = opts.shared.uTime;
        shader.uniforms.uWind = opts.shared.uWind;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float aSway;\nuniform float uTime;\nuniform float uWind;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            #ifdef USE_INSTANCING
              float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07;
            #else
              float ph = 0.0;
            #endif
            float w = (0.25 + uWind) * aSway * ${strength.toFixed(2)};
            transformed.x += sin(uTime * 1.3 + ph) * w + sin(uTime * 3.1 + ph * 2.0 + position.y) * w * 0.25;
            transformed.z += cos(uTime * 1.1 + ph * 1.3) * w * 0.6;`,
          );
      };
      this.materials.push(m);
      return m;
    };

    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const rng = createRng(4321);
    const build = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, list: Placement[], tint: THREE.Color[] | null, opt: { yScale?: number; sink?: number; shadows: boolean }) => {
      this.geometries.push(geo);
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

    const leafMat = swayMat('Trees', 0.9, 0.35);
    const reedMat = swayMat('Reeds', 0.9, 1.2);
    const shrubMat = swayMat('Shrubs', 0.95, 0.3);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rocks';
    this.materials.push(rockMat);
    const vs = q.vegetationScale;
    const shrubColors = [0x7a7a4c, 0x6a6a44, 0x8a8058, 0x5e6440, 0x8c8a6c].map((c) => new THREE.Color(c));
    const rockColors = [0xb4ab98, 0xa49a88, 0x968c7a, 0xbcb2a0].map((c) => new THREE.Color(c));
    const olives = olivePlacements(vs);
    const trees = treePlacements(vs);
    const riverTrees = riverTreePlacements(vs);
    const shrubs = shrubPlacements(vs);
    const rocks = rockPlacements(vs);
    this.outline(olives, ground, [{ r: 0.56, from: -1, to: 2 }, { r: 2.95, from: 1.35, to: 4.15 }]);
    this.outline(trees, ground, [{ r: 0.52, from: -1, to: 3 }, { r: 4.05, from: 2.3, to: 6.7 }]);
    this.outline(riverTrees, ground, [{ r: 0.6, from: -1, to: 1.6 }, { r: 2.7, from: 1.35, to: 6.3 }]);
    this.outline(shrubs, ground, [{ r: 0.92, from: -1, to: 0.88 }]);
    for (const { x, z, rot, scale } of rocks) this.solids.push({ kind: 'rect', tag: 'rock', x, z, hw: 1.5 * scale, hd: 1.18 * scale, rot, y0: ground(x, z) - 1.2 * scale, y1: ground(x, z) + 0.56 * scale });
    build('Olives', oliveGeometry(), leafMat, olives, null, { shadows: q.level !== 'low', sink: 0.1 });
    build('Terebinths', treeGeometry(), leafMat, trees, null, { shadows: q.level !== 'low', sink: 0.15 });
    build('RiverTrees', riverTreeGeometry(), leafMat, riverTrees, null, { shadows: q.level === 'high', sink: 0.1 });
    build('Reeds', reedGeometry(), reedMat, reedPlacements(vs), null, { shadows: false, sink: 0.05 });
    build('Shrubs', shrubGeometry(), shrubMat, shrubs, shrubColors, { shadows: false, sink: 0.1 });
    build('Rocks', rockGeometry(), rockMat, rocks, rockColors, { shadows: q.level === 'high', sink: 0.35 });
  }

  /** The outlines of the models above, at each place where one stands. */
  private outline(list: Placement[], ground: (x: number, z: number) => number, parts: ReadonlyArray<{ r: number; from: number; to: number }>): void {
    for (const { x, z, scale } of list) {
      const g = ground(x, z);
      for (const { r, from, to } of parts) this.solids.push({ kind: 'circle', tag: 'plant', x, z, r: r * scale, y0: g + from * scale, y1: g + to * scale });
    }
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
