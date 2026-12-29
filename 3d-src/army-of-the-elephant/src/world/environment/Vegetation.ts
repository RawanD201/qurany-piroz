import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, rockPlacements, shrubPlacements, treePlacements } from '../layout';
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

/**
 * An umbrella-thorn acacia (original low-poly model): a forked, leaning trunk
 * and a flat, wide crown of small leaves — the typical tree of desert wadis.
 */
function acaciaGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const rng = createRng(12);
  const bark = new THREE.Color(0x5a4636);
  const branch = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r0: number, r1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const g = new THREE.CylinderGeometry(r1, r0, len, 5, 1, true);
    g.translate(0, len / 2, 0);
    const dir = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    g.translate(x0, y0, z0);
    parts.push(colored(g, bark, (y) => Math.max(0, y - 1.5) * 0.04));
  };
  branch(0, 0, 0, 0.3, 1.9, 0.1, 0.22, 0.16);
  const tips: Array<[number, number, number]> = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rng() * 0.6;
    const r = 1.4 + rng() * 1.2;
    const tip: [number, number, number] = [0.3 + Math.cos(a) * r, 3.3 + rng() * 0.6, 0.1 + Math.sin(a) * r];
    branch(0.3, 1.9, 0.1, ...tip, 0.13, 0.06);
    tips.push(tip);
  }
  // Flat crown: a few overlapping, flattened clumps.
  for (let i = 0; i < 7; i++) {
    const t = tips[i % tips.length];
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    const rough = perPoint(g, rng);
    for (let k = 0; k < p.count; k++) {
      const j = 0.8 + rough(k) * 0.35;
      p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.32, p.getZ(k) * j);
    }
    const sc = 1.6 + rng() * 1.1;
    g.scale(sc, sc, sc);
    g.translate(t[0] * 0.8 + (rng() - 0.5) * 1.2, t[1] + 0.25 + rng() * 0.3, t[2] * 0.8 + (rng() - 0.5) * 1.2);
    smoothNormals(g);
    const leaf = new THREE.Color().setHSL(0.17 + rng() * 0.05, 0.32, 0.2 + rng() * 0.06);
    parts.push(colored(g, leaf, (y) => 0.3 + Math.max(0, y - 3) * 0.12));
  }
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

/** Acacias, shrubs and boulders as instanced meshes. */
export class Vegetation {
  readonly object = new THREE.Group();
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

    const treeGeo = acaciaGeometry();
    const shrubGeo = shrubGeometry();
    const rockGeo = rockGeometry();
    this.geometries.push(treeGeo, shrubGeo, rockGeo);
    const treeMat = swayMat('Acacia', 0.9, 0.5);
    const shrubMat = swayMat('Shrub', 0.95, 0.35);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rock';
    this.materials.push(rockMat);

    const rng = createRng(4321);
    const shrubColors = [0x8a7a4c, 0x7a7046, 0x948458, 0x6e6a44, 0xa08e66].map((c) => new THREE.Color(c));
    const rockColors = [0x6e5c50, 0x5c4c42, 0x7c6654, 0x86664e, 0x4e423c].map((c) => new THREE.Color(c));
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
    build('Acacias', treeGeo, treeMat, treePlacements(q.vegetationScale), null, { shadows: true, sink: 0.15 });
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
