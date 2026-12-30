import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Obstacle } from '../../controls/Collision';
import { createRng } from '../../core/noise';
import type { FrameContext, LocationId, QualityProfile, WorldSystem } from '../../core/types';
import { type GardenTree, courtTrees, cx, shebaTrees, sx } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { smoothNormals } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

type Kind = GardenTree['kind'];

function paint(g: THREE.BufferGeometry, c: THREE.ColorRepresentation, jitter = 0, seed = 1): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  ng.deleteAttribute('uv');
  const base = new THREE.Color(c);
  const rng = createRng(seed);
  const n = ng.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) {
    const k = 1 + (rng() - 0.5) * jitter;
    for (let j = 0; j < 3 && i + j < n; j++) col.set([base.r * k, base.g * k, base.b * k], (i + j) * 3);
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return ng;
}

function finish(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  smoothNormals(g);
  g.computeBoundingSphere();
  return g;
}

/** Date palm: a slightly leaning trunk and a crown of arching fronds. */
function palmGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.17, 0.26, 8.5, 7, 4);
  trunk.translate(0, 4.25, 0);
  const pos = trunk.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setX(i, pos.getX(i) + (y / 8.5) ** 2 * 0.5);
    // Ringed bark: small radial bumps.
    const k = 1 + 0.06 * Math.sin(y * 9);
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  parts.push(paint(trunk, 0x7a5c3e, 0.2, 3));
  const fronds = 13;
  for (let k = 0; k < fronds; k++) {
    const a = (k / fronds) * Math.PI * 2;
    const droop = 0.25 + (k % 3) * 0.22;
    const f = new THREE.PlaneGeometry(0.75, 3.6, 1, 6);
    f.translate(0, 1.8, 0);
    const fp = f.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const y = fp.getY(i);
      const t = y / 3.6;
      // Arch outward and down; narrow towards the tip.
      fp.setX(i, fp.getX(i) * (1 - t * 0.85));
      fp.setZ(i, -Math.sin(t * Math.PI * 0.5) * 0.4 - t * t * droop * 2.2);
    }
    f.rotateX(-Math.PI / 2 + 0.7);
    f.rotateY(a);
    f.translate(0.5, 8.4, 0);
    parts.push(paint(f, 0x4f6d2c, 0.25, 10 + k));
  }
  const dates = new THREE.SphereGeometry(0.3, 6, 4);
  dates.scale(1, 1.4, 1);
  dates.translate(0.75, 7.9, 0.2);
  parts.push(paint(dates, 0xb8742a, 0.2, 40));
  return finish(parts);
}

/** A rounded orchard tree (pomegranate-like) with a few red fruits. */
function fruitGeometry(detail: number): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.1, 0.15, 1.8, 6);
  trunk.translate(0, 0.9, 0);
  const crown = new THREE.IcosahedronGeometry(1.6, detail);
  crown.scale(1.1, 0.85, 1.1);
  crown.translate(0, 2.6, 0);
  const parts = [paint(trunk, 0x6a4a32, 0.2, 5), paint(crown, 0x4a6b2a, 0.35, 6)];
  const rng = createRng(17);
  for (let k = 0; k < 7; k++) {
    const a = rng() * Math.PI * 2;
    const f = new THREE.IcosahedronGeometry(0.11, 0);
    f.translate(Math.cos(a) * 1.55, 2.3 + rng() * 0.8, Math.sin(a) * 1.55);
    parts.push(paint(f, 0xb0302a, 0.15, 20 + k));
  }
  return finish(parts);
}

function cypressGeometry(): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.12, 0.18, 1.2, 6);
  trunk.translate(0, 0.6, 0);
  const body = new THREE.CylinderGeometry(0.15, 0.85, 7.5, 9, 3);
  body.translate(0, 4.9, 0);
  const tip = new THREE.ConeGeometry(0.16, 0.9, 7);
  tip.translate(0, 9.1, 0);
  return finish([paint(trunk, 0x5a4030, 0.2, 7), paint(body, 0x2e4a2c, 0.3, 8), paint(tip, 0x2e4a2c, 0.3, 9)]);
}

function oliveGeometry(detail: number): THREE.BufferGeometry {
  const trunk = new THREE.CylinderGeometry(0.16, 0.3, 1.6, 6);
  trunk.translate(0, 0.8, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + Math.sin(tp.getY(i) * 3) * 0.12);
  const parts = [paint(trunk, 0x6e5a48, 0.25, 11)];
  const blobs: Array<[number, number, number, number]> = [
    [0, 2.3, 0, 1.4],
    [0.9, 2.1, 0.4, 1.0],
    [-0.8, 2.2, -0.3, 1.05],
  ];
  blobs.forEach(([x, y, z, r], i) => {
    const b = new THREE.IcosahedronGeometry(r, detail);
    b.scale(1.2, 0.7, 1.2);
    b.translate(x, y, z);
    parts.push(paint(b, 0x7d8a5c, 0.3, 30 + i));
  });
  return finish(parts);
}

function shrubGeometry(): THREE.BufferGeometry {
  const b = new THREE.IcosahedronGeometry(0.75, 1);
  b.scale(1.2, 0.8, 1.2);
  b.translate(0, 0.5, 0);
  return finish([paint(b, 0x51703a, 0.35, 50)]);
}

const BUILDERS: Record<Kind, (detail: number) => THREE.BufferGeometry> = {
  palm: palmGeometry,
  fruit: fruitGeometry,
  cypress: cypressGeometry,
  olive: oliveGeometry,
  shrub: shrubGeometry,
};

/** The room a kind takes up, from below upwards: height from, to, radius, and how far it leans to one side (m). */
const ROOM: Record<Kind, ReadonlyArray<readonly [from: number, to: number, r: number, ox?: number, oz?: number]>> = {
  palm: [[0, 8.5, 0.32], [6, 8.5, 0.3, 0.42], [7.4, 10.3, 4.1, 0.5]],
  fruit: [[0, 1.4, 0.17], [1.2, 1.9, 1.55], [1.9, 3.35, 1.8], [3.35, 4, 1.5]],
  cypress: [[0, 1.2, 0.2], [1.1, 3, 0.9], [3, 5, 0.7], [5, 7, 0.52], [7, 9.6, 0.34]],
  olive: [[0, 1.5, 0.42], [1.3, 3.3, 1.72], [1.35, 2.85, 1.24, 0.9, 0.4], [1.4, 3, 1.3, -0.8, -0.3]],
  shrub: [[0, 0.9, 0.95], [0.9, 1.15, 0.6]],
};

/** Approximate height of each kind (for the sway gradient). */
const HEIGHTS: Record<Kind, number> = { palm: 9.5, fruit: 4, cypress: 9.5, olive: 3.4, shrub: 1.2 };

/**
 * Palms, orchards, cypresses, olive trees and shrubs as instanced meshes (one
 * per kind and place), swaying gently in the wind. All planting is artistic;
 * for Sheba, the Quran mentions two gardens (34:15) without describing them.
 */
export class Vegetation implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  /** Trunks, crowns and shrubs as they stand (world coordinates). */
  readonly solids: Obstacle[] = [];
  private readonly meshes: Array<{ mesh: THREE.InstancedMesh; location: LocationId }> = [];
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; ground: (x: number, z: number) => number }) {
    this.object.name = 'Vegetation';
    const shared = opts.shared;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.uniforms.uWind = shared.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;\nattribute float aSway;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          {
            vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float ph = ip.x * 0.37 + ip.z * 0.21;
            float h = clamp(transformed.y * aSway, 0.0, 1.0);
            float s = (0.25 + uWind) * h * h;
            transformed.x += sin(uTime * 1.3 + ph) * 0.12 * s;
            transformed.z += cos(uTime * 1.1 + ph * 1.3) * 0.09 * s;
          }`,
        );
    };
    this.material = mat;
    const rng = createRng(909);
    const scale = opts.quality.vegetationScale;
    for (const location of ['sheba', 'court'] as LocationId[]) {
      const list = location === 'sheba' ? shebaTrees() : courtTrees();
      const wx = location === 'sheba' ? sx : cx;
      for (const kind of Object.keys(BUILDERS) as Kind[]) {
        // Every tree is kept (they block walking); only shrubs thin out on lower quality.
        const keep = list.filter((t) => t.kind === kind && (t.kind !== 'shrub' || rng() < scale));
        if (!keep.length) continue;
        const geo = BUILDERS[kind](opts.quality.level === 'low' ? 0 : 1);
        geo.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1 / HEIGHTS[kind]), 1));
        addRelief(mat, { kind: 'plant', level: opts.quality.level });
        const mesh = new THREE.InstancedMesh(geo, mat, keep.length);
        const d = new THREE.Object3D();
        keep.forEach((t, i) => {
          const x = wx(t.x);
          d.position.set(x, opts.ground(x, t.z) - 0.05, t.z);
          d.rotation.set(0, rng() * Math.PI * 2, 0);
          d.scale.setScalar(t.scale);
          d.updateMatrix();
          mesh.setMatrixAt(i, d.matrix);
          const [c, sn] = [Math.cos(d.rotation.y) * t.scale, Math.sin(d.rotation.y) * t.scale];
          for (const [from, to, r, ox = 0, oz = 0] of ROOM[kind]) {
            this.solids.push({ kind: 'circle', x: x + ox * c + oz * sn, z: t.z - ox * sn + oz * c, r: r * t.scale, y0: d.position.y + from * t.scale, y1: d.position.y + to * t.scale });
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        mesh.name = `Vegetation:${location}:${kind}`;
        mesh.userData.hotspot = location === 'sheba' ? 'shebaGardens' : 'court';
        this.object.add(mesh);
        this.meshes.push({ mesh, location });
        this.pickables.push(mesh);
      }
    }
  }

  update(ctx: FrameContext): void {
    const here: LocationId = ctx.camera.position.x < 0 ? 'sheba' : 'court';
    for (const m of this.meshes) m.mesh.visible = m.location === here;
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.mesh.geometry.dispose();
      m.mesh.dispose();
    }
    this.material.dispose();
    this.object.removeFromParent();
  }
}
