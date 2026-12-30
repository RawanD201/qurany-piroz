import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { Obstacle } from '../../controls/Collision';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, palmOutline, palmPlacements, rockPlacements, shrubPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { perPoint, smoothNormals } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

function colored(geo: THREE.BufferGeometry, color: THREE.Color, sway: (y: number) => number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const sw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    col[i * 3] = color.r;
    col[i * 3 + 1] = color.g;
    col[i * 3 + 2] = color.b;
    sw[i] = sway(g.attributes.position.getY(i));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

/** A date palm (original low-poly model): curved trunk and a crown of arching fronds. */
export function palmGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const H = 10;
  // Trunk: tapered, slightly curved, ringed.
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
  parts.push(colored(trunk, new THREE.Color(0x6b5440), (y) => (y / H) ** 2 * 0.25));
  const top = new THREE.Vector3(0.9, H, 0);
  const rng = createRng(12);
  const leaf = (angle: number, droop: number, len: number, color: THREE.Color) => {
    const seg = 6;
    const pts: number[] = [];
    const idx: number[] = [];
    for (let s = 0; s <= seg; s++) {
      const t = s / seg;
      const w = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.42 + 0.04;
      const ox = t * len;
      const oy = Math.sin(t * Math.PI * 0.55) * 1.1 - t * t * droop;
      pts.push(ox, oy, -w, ox, oy + 0.06, w);
      if (s < seg) {
        const a = s * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setIndex(idx);
    g.rotateY(angle);
    g.translate(top.x, top.y, top.z);
    g.computeVertexNormals();
    return colored(g, color, (y) => 0.45 + Math.abs(y - H) * 0.25);
  };
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rng() * 0.3;
    const green = new THREE.Color().setHSL(0.24 + rng() * 0.04, 0.45, 0.2 + rng() * 0.08);
    parts.push(leaf(a, 2.2 + rng() * 1.6, 3.8 + rng() * 1.2, green));
  }
  for (let i = 0; i < 4; i++) {
    parts.push(leaf(rng() * Math.PI * 2, 4.5, 2.8, new THREE.Color(0x7a6040)));
  }
  // Date clusters.
  const dates = new THREE.IcosahedronGeometry(0.32, 0);
  dates.translate(top.x + 0.3, H - 0.6, 0.2);
  parts.push(colored(dates, new THREE.Color(0x8a4a20), () => 0.3));
  const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return merged;
}

function shrubGeometry(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.8, 1);
  const p = g.attributes.position;
  const rng = createRng(77);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.75 + rough(i) * 0.45;
    p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.15, p.getY(i) * k * 0.65) + 0.35, p.getZ(i) * k * 1.2);
  }
  smoothNormals(g);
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
  g.computeVertexNormals();
  return colored(g, new THREE.Color(0xffffff), () => 0);
}

/**
 * Palms, shrubs and boulders as instanced meshes. None stand where the ground
 * gives way (the dwelling's own garden palms are part of the Settlement and
 * sink with it).
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** What of it is solid. */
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

    const palmGeo = palmGeometry();
    const shrubGeo = shrubGeometry();
    const rockGeo = rockGeometry();
    this.geometries.push(palmGeo, shrubGeo, rockGeo);
    const palmMat = swayMat('Palm', 0.85, 1);
    const shrubMat = swayMat('Shrub', 0.95, 0.35);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rock';
    this.materials.push(rockMat);

    const rng = createRng(4321);
    const shrubColors = [0x7a7a4c, 0x6a6a44, 0x8a8058, 0x5e6440, 0x8c8a6c].map((c) => new THREE.Color(c));
    const rockColors = [0x9a8672, 0x8a7a68, 0x7c6c5c, 0xa8927a].map((c) => new THREE.Color(c));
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
      list.forEach((p, i) => {
        qn.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.rot);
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
    const palms = palmPlacements(q.vegetationScale);
    const shrubs = shrubPlacements(q.vegetationScale);
    const rocks = rockPlacements(q.vegetationScale);
    build('Palms', palmGeo, palmMat, palms, null, { shadows: true, sink: 0.2 });
    build('Shrubs', shrubGeo, shrubMat, shrubs, shrubColors, { shadows: false, sink: 0.1 });
    build('Rocks', rockGeo, rockMat, rocks, rockColors, { shadows: q.level === 'high', sink: 0.35 });

    for (const { x, z, scale } of palms) {
      const g = ground(x, z) - 0.2 * scale;
      for (const { r, from, to } of palmOutline(scale)) this.solids.push({ kind: 'circle', tag: 'plant', x, z, r, y0: g + from, y1: g + to });
    }
    for (const [list, geo, tag, sink] of [[shrubs, shrubGeo, 'plant', 0.1], [rocks, rockGeo, 'rock', 0.35]] as const) {
      geo.computeBoundingBox();
      const { min, max } = geo.boundingBox as THREE.Box3;
      const [hw, hd] = [Math.max(max.x, -min.x), Math.max(max.z, -min.z)];
      for (const { x, z, scale, rot } of list) {
        const g = ground(x, z) - sink * scale;
        this.solids.push({ kind: 'rect', tag, x, z, hw: hw * scale, hd: hd * scale, rot, y0: g + min.y * scale - 1, y1: g + max.y * scale });
      }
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
