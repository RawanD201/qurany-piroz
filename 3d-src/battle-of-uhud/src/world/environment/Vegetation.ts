import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { colorize, merge, place, strut } from '../geo';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, acaciaPlacements, boulderPlacements, shrubPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { palmPlacements } from '../town';
import { addRelief } from '../../gfx/relief';
import { Groves } from './Groves';

/** How deep a palm stands in the ground, for its size. */
export const PALM_SINK = 0.2;

/** An umbrella-thorn acacia (original low-poly model): forked trunk and flat, layered crown. */
function acaciaGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const bark = new THREE.Color(0x4a3a2c);
  const sway = (k: number) => ({ aSway: (y: number) => Math.max(0, y - 1.2) * k });
  const base = new THREE.Vector3(0, 0, 0);
  const fork = new THREE.Vector3(0.2, 1.6, 0.1);
  parts.push(colorize(strut(base, fork, 0.2, 0.15, 6), bark, sway(0.02)));
  const tips: THREE.Vector3[] = [new THREE.Vector3(-1.4, 3.6, 0.6), new THREE.Vector3(1.6, 3.8, -0.4), new THREE.Vector3(0.3, 4.0, 1.5)];
  for (const t of tips) parts.push(colorize(strut(fork, t, 0.12, 0.06, 5), bark, sway(0.03)));
  const rng = createRng(31);
  const greens = [0x5d6236, 0x6a6c3c, 0x535a30];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.SphereGeometry(1, 9, 5);
    const t = tips[i % tips.length];
    place(c, [t.x * 0.8 + (rng() - 0.5), 4.1 + rng() * 0.4, t.z * 0.8 + (rng() - 0.5)], [0, rng() * 3, 0], [2.4 + rng(), 0.42, 2.0 + rng() * 0.8]);
    parts.push(colorize(c, greens[i % greens.length], sway(0.25)));
  }
  return merge(parts);
}

const PALM_GREEN = [0x5b7334, 0x687f3e, 0x50672e];

/**
 * A date palm (original low-poly model): a ringed, slightly leaning trunk and a crown of arching
 * leaves, each a stem with two rows of narrow leaflets; last year's leaves hang below.
 */
function palmGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const H = 10;
  const trunk = new THREE.CylinderGeometry(0.2, 0.3, H, 7, 10, true);
  trunk.translate(0, H / 2, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    const t = y / H;
    const ring = 1 + 0.08 * Math.max(0, Math.sin(y * 9));
    tp.setX(i, tp.getX(i) * ring + t * t * 0.9);
    tp.setZ(i, tp.getZ(i) * ring);
  }
  trunk.computeVertexNormals();
  parts.push(colorize(trunk, 0x6b5440, { aSway: (y) => (y / H) ** 2 * 0.25 }));
  const top = new THREE.Vector3(0.9, H, 0);
  const rng = createRng(12);
  const leaf = (angle: number, droop: number, len: number, pairs: number, color: THREE.Color) => {
    const pts: number[] = [];
    // The stem: out, up and over.
    const stem = (t: number): [number, number] => [t * len, Math.sin(t * Math.PI * 0.55) * 1.1 - t * t * droop];
    for (let s = 0; s < 5; s++) {
      const [[x0, y0], [x1, y1]] = [stem(s / 5), stem((s + 1) / 5)];
      const [w0, w1] = [0.05 * (1 - s / 6), 0.05 * (1 - (s + 1) / 6)];
      pts.push(x0, y0, -w0, x0, y0, w0, x1, y1, -w1, x0, y0, w0, x1, y1, w1, x1, y1, -w1);
    }
    // The leaflets: longest in the middle, standing up a little from the stem and pointing forward.
    for (let i = 0; i < pairs; i++) {
      const t = 0.1 + (0.88 * i) / (pairs - 1);
      const long = 0.3 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95));
      const [x, y] = stem(t);
      const [x1, y1] = stem(Math.min(1, t + (0.95 / pairs) * 0.9));
      for (const side of [-1, 1]) {
        const tip = [x + long * 0.62, y + long * (0.2 - 0.45 * t) - rng() * 0.12, side * long * (0.82 + rng() * 0.2)];
        if (side > 0) pts.push(x, y, 0, tip[0], tip[1], tip[2], x1, y1, 0);
        else pts.push(x, y, 0, x1, y1, 0, tip[0], tip[1], tip[2]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.rotateY(angle);
    g.translate(top.x, top.y, top.z);
    g.computeVertexNormals();
    return colorize(g, color, { aSway: (y) => 0.45 + Math.abs(y - H) * 0.25 });
  };
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * Math.PI * 2 + rng() * 0.3;
    // The young leaves stand up, the older ones bend down.
    parts.push(leaf(a, 0.9 + (i % 3) * 1.1 + rng() * 0.9, 3.7 + rng() * 1.1, 13, new THREE.Color(PALM_GREEN[i % 3]).multiplyScalar(0.85 + rng() * 0.3)));
  }
  for (let i = 0; i < 5; i++) parts.push(leaf(rng() * Math.PI * 2, 4.5, 2.6, 8, new THREE.Color(0x7a6040)));
  const dates = new THREE.IcosahedronGeometry(0.3, 0);
  dates.translate(top.x + 0.3, H - 0.6, 0.2);
  parts.push(colorize(dates, 0x8a4a20, { aSway: () => 0.3 }));
  return merge(parts);
}

/** Smooth normals for a polyhedron (welds its vertices first). */
function smooth(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  const m = mergeVertices(geo, 1e-4);
  geo.dispose();
  return m;
}

function shrubGeometry(): THREE.BufferGeometry {
  const g = smooth(new THREE.IcosahedronGeometry(0.8, 1));
  const p = g.attributes.position;
  const rng = createRng(77);
  for (let i = 0; i < p.count; i++) {
    const k = 0.75 + rng() * 0.45;
    p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.15, p.getY(i) * k * 0.62) + 0.33, p.getZ(i) * k * 1.2);
  }
  g.computeVertexNormals();
  return colorize(g, 0xffffff, { aSway: (y) => y * 0.3 });
}

function boulderGeometry(seed: number): THREE.BufferGeometry {
  const g = smooth(new THREE.DodecahedronGeometry(1, 1));
  const p = g.attributes.position;
  const rng = createRng(seed);
  for (let i = 0; i < p.count; i++) {
    const k = 0.78 + rng() * 0.35;
    p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * 0.95, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return colorize(g, 0xffffff, { aSway: () => 0 });
}

/**
 * Acacias, shrubs, boulders and the palm gardens of Medina as instanced meshes.
 */
export class Vegetation {
  readonly object = new THREE.Group();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly groves: Groves;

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
    const acaciaGeo = acaciaGeometry();
    const palmGeo = palmGeometry();
    const shrubGeo = shrubGeometry();
    const boulderGeo = boulderGeometry(91);
    this.geometries.push(acaciaGeo, palmGeo, shrubGeo, boulderGeo);
    const treeMat = swayMat('Trees', 0.88, 0.6);
    // Their leaves are drawn one by one: no relief on them.
    const palmMat = swayMat('Palms', 0.85, 0.6);
    const shrubMat = swayMat('Shrubs', 0.95, 0.35);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    rockMat.name = 'Boulders';
    this.materials.push(rockMat);

    const rng = createRng(4321);
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const build = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, list: Placement[], tint: (p: Placement) => THREE.Color | null, opt: { yScale?: number; sink?: number; shadows: boolean }) => {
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
        const c = tint(p);
        if (c) im.setColorAt(i, c);
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = opt.shadows;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      this.object.add(im);
    };
    const shrubColors = [0x7a7a4c, 0x6a6a44, 0x8a8058, 0x5e6440, 0x8c8a6c].map((c) => new THREE.Color(c));
    const granite = [0x7a6254, 0x6c564a, 0x86685a, 0x5e4a40, 0x8a7262].map((c) => new THREE.Color(c));
    const basalt = [0x34302c, 0x3e3833, 0x2c2826].map((c) => new THREE.Color(c));
    const pickC = (arr: THREE.Color[]) => arr[Math.floor(rng() * arr.length)];
    build('Acacias', acaciaGeo, treeMat, acaciaPlacements(q.vegetationScale), () => null, { shadows: q.level !== 'low', sink: 0.1 });
    build('Shrubs', shrubGeo, shrubMat, shrubPlacements(q.vegetationScale), () => pickC(shrubColors), { shadows: false, sink: 0.1 });
    build('Boulders', boulderGeo, rockMat, boulderPlacements(q.vegetationScale), (p) => pickC((p as Placement & { basalt: boolean }).basalt ? basalt : granite), {
      shadows: q.level === 'high',
      sink: 0.3,
    });
    this.groves = new Groves({ palm: palmGeo, material: palmMat, palms: palmPlacements(q.vegetationScale), sink: PALM_SINK, quality: q, ground });
    this.object.add(this.groves.object);
  }

  /** The palms are drawn more finely where the viewer is. */
  update(eye: THREE.Vector3): void {
    this.groves.update(eye);
  }

  dispose(): void {
    this.groves.dispose();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}
