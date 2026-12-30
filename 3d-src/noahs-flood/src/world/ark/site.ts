/**
 * Construction-site props around the ark's terrace (artistic reconstruction):
 * log piles (the wood — "gopher wood" in Genesis 6:14, an unidentified tree),
 * plank stacks and a crate of nails ("planks and nails", Quran 54:13), a
 * workbench, sawhorses, rope coils and scattered wood chips.
 *
 * Built in site-local space (the ark's frame on the terrace) and placed with a
 * single transform; obstacles are converted to world space.
 */
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  TorusGeometry,
  type BufferGeometry,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Obstacle } from '../../core/types';
import { mulberry32 } from '../../core/math';
import { ARK_SITE } from '../layout';
import { solidsOf } from '../../controls/solid/outline';
import { slab } from './hull';

export interface SiteBuild {
  group: Group;
  obstacles: Obstacle[];
  timberTargets: Object3D[];
  plankTargets: Object3D[];
  /** Wood chips shown only while work is going on. */
  chips: InstancedMesh;
  dispose(): void;
}

const COS = Math.cos(ARK_SITE.yaw);
const SIN = Math.sin(ARK_SITE.yaw);

/** What a prop takes up, from the ark's frame on the terrace to the world. */
function inWorld(o: Obstacle): Obstacle {
  const at = { ...o, space: 'world' as const, x: ARK_SITE.center[0] + o.x * COS + o.z * SIN, z: ARK_SITE.center[1] - o.x * SIN + o.z * COS, yMin: ARK_SITE.groundY + o.yMin, yMax: ARK_SITE.groundY + o.yMax };
  if (at.kind === 'box') at.yaw += ARK_SITE.yaw;
  return at;
}

function logPile(x: number, z: number, length: number, rand: () => number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const r = 0.36;
  const rows = [4, 3, 2, 1];
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      const g = new CylinderGeometry(r * (0.9 + rand() * 0.2), r, length * (0.92 + rand() * 0.08), 8, 1);
      g.rotateX(Math.PI / 2);
      const offset = (i - (count - 1) / 2) * r * 2.05;
      g.translate(x + offset, r + row * r * 1.75, z + (rand() - 0.5) * 0.6);
      parts.push(g);
    }
  });
  const m = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  m.userData = { yaw: 0 };
  return m;
}

function plankStack(x: number, z: number, length: number, rand: () => number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let layer = 0; layer < 7; layer++) {
    const y = 0.2 + layer * 0.14;
    // Spacer battens between layers.
    parts.push(slab(x - 1.3, y - 0.06, z - length * 0.35 - 0.1, x + 1.3, y, z - length * 0.35 + 0.1, false));
    parts.push(slab(x - 1.3, y - 0.06, z + length * 0.35 - 0.1, x + 1.3, y, z + length * 0.35 + 0.1, false));
    for (let b = 0; b < 5; b++) {
      const bx = x - 1.0 + b * 0.5 + (rand() - 0.5) * 0.04;
      parts.push(slab(bx - 0.22, y, z - length / 2 + rand() * 0.3, bx + 0.22, y + 0.07, z + length / 2 - rand() * 0.3));
    }
  }
  const m = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  m.userData = { yaw: 0 };
  return m;
}

export function buildSite(woodMat: Material, barkMat: Material, darkMat: Material, ropeMat: Material, quality: 'low' | 'medium' | 'high'): SiteBuild {
  const group = new Group();
  group.name = 'ark-site-props';
  group.position.set(ARK_SITE.center[0], ARK_SITE.groundY, ARK_SITE.center[1]);
  group.rotation.y = ARK_SITE.yaw;
  const rand = mulberry32(611);
  const geos: BufferGeometry[] = [];
  const obstacles: Obstacle[] = [];
  const stands = (...list: BufferGeometry[]): void => void obstacles.push(...list.flatMap((g) => solidsOf(g)).map(inWorld));
  const proxyMat = new MeshBasicMaterial();
  const proxyGeo = new BoxGeometry(1, 1, 1);
  const timberTargets: Object3D[] = [];
  const plankTargets: Object3D[] = [];

  const addProxy = (list: Object3D[], x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const p = new Mesh(proxyGeo, proxyMat);
    p.visible = false;
    p.position.set(x, y, z);
    p.scale.set(sx, sy, sz);
    group.add(p);
    list.push(p);
  };

  // --- Log piles (bark material)
  const logs: Array<[number, number, number]> = [[22, -32, 12], [26, 20, 11], [4, -84, 13], [-20, -58, 10]];
  const logGeos = logs.map(([x, z, len]) => logPile(x, z, len, rand));
  stands(...logGeos);
  const logGeo = mergeGeometries(logGeos)!;
  logGeos.forEach((g) => g.dispose());
  geos.push(logGeo);
  const logMesh = new Mesh(logGeo, barkMat);
  logMesh.castShadow = quality !== 'low';
  logMesh.receiveShadow = true;
  group.add(logMesh);
  for (const [x, z, len] of logs) {
    addProxy(timberTargets, x, 1.3, z, 3.4, 2.8, len);
  }

  // --- Plank stacks and the crate of nails (wood material)
  const stacks: Array<[number, number, number]> = [[17, 44, 9], [-19, -40, 8], [30, -6, 7]];
  const woodParts: BufferGeometry[] = stacks.map(([x, z, len]) => plankStack(x, z, len, rand));
  for (const [x, z, len] of stacks) {
    addProxy(plankTargets, x, 0.7, z, 2.8, 1.4, len);
  }

  // Workbench with a mallet.
  const bx = 15;
  const bz = 6;
  woodParts.push(slab(bx - 1.6, 0.85, bz - 0.6, bx + 1.6, 1.0, bz + 0.6, false));
  for (const [dx, dz] of [[-1.4, -0.45], [1.4, -0.45], [-1.4, 0.45], [1.4, 0.45]]) {
    woodParts.push(slab(bx + dx - 0.08, 0, bz + dz - 0.08, bx + dx + 0.08, 0.85, bz + dz + 0.08));
  }
  woodParts.push(slab(bx - 0.3, 1.0, bz - 0.1, bx + 0.25, 1.18, bz + 0.12)); // mallet head

  // Crate of nails, open at the top.
  const cx = 13;
  const cz = 0.5;
  woodParts.push(slab(cx - 0.6, 0, cz - 0.45, cx + 0.6, 0.08, cz + 0.45));
  woodParts.push(slab(cx - 0.6, 0, cz - 0.45, cx + 0.6, 0.7, cz - 0.39));
  woodParts.push(slab(cx - 0.6, 0, cz + 0.39, cx + 0.6, 0.7, cz + 0.45));
  woodParts.push(slab(cx - 0.6, 0, cz - 0.45, cx - 0.54, 0.7, cz + 0.45));
  woodParts.push(slab(cx + 0.54, 0, cz - 0.45, cx + 0.6, 0.7, cz + 0.45));
  addProxy(plankTargets, cx, 0.5, cz, 1.6, 1.2, 1.2);

  // Sawhorses holding a log.
  for (const dz of [-1.8, 1.8]) {
    const sz = -6 + dz;
    woodParts.push(slab(25.6, 0.9, sz - 0.08, 27.4, 1.02, sz + 0.08, false));
    woodParts.push(slab(25.7, 0, sz - 0.06, 25.85, 0.95, sz + 0.06));
    woodParts.push(slab(27.15, 0, sz - 0.06, 27.3, 0.95, sz + 0.06));
  }

  stands(...woodParts);
  const woodGeo = mergeGeometries(woodParts)!;
  woodParts.forEach((g) => g.dispose());
  geos.push(woodGeo);
  const woodMesh = new Mesh(woodGeo, woodMat);
  woodMesh.castShadow = quality !== 'low';
  woodMesh.receiveShadow = true;
  group.add(woodMesh);

  // Log on the sawhorses (bark).
  const sawLog = new CylinderGeometry(0.33, 0.36, 7, 8);
  sawLog.rotateX(Math.PI / 2);
  sawLog.translate(26.5, 1.35, -6);
  geos.push(sawLog);
  stands(sawLog);
  group.add(new Mesh(sawLog, barkMat));

  // Nails in the crate (dark metal pins).
  const nailGeo = new CylinderGeometry(0.012, 0.008, 0.16, 4);
  geos.push(nailGeo);
  const nails = new InstancedMesh(nailGeo, darkMat, 90);
  const m4 = new Matrix4();
  const obj = new Object3D();
  for (let i = 0; i < 90; i++) {
    obj.position.set(cx + (rand() - 0.5) * 1.0, 0.55 + rand() * 0.12, cz + (rand() - 0.5) * 0.75);
    obj.rotation.set((rand() - 0.5) * 2.5, rand() * 6, (rand() - 0.5) * 2.5);
    obj.updateMatrix();
    nails.setMatrixAt(i, obj.matrix);
  }
  nails.instanceMatrix.needsUpdate = true;
  group.add(nails);
  // Dark heap under the nails so the crate reads as full.
  const heap = slab(cx - 0.52, 0.08, cz - 0.37, cx + 0.52, 0.55, cz + 0.37);
  geos.push(heap);
  group.add(new Mesh(heap, darkMat));

  // Rope coils.
  const ropeGeo = new TorusGeometry(0.55, 0.11, 6, 18);
  ropeGeo.rotateX(Math.PI / 2);
  geos.push(ropeGeo);
  for (const [x, z] of [[13, 24], [-16, -26], [18, -14]]) {
    for (let k = 0; k < 3; k++) {
      const rope = new Mesh(ropeGeo, ropeMat);
      rope.position.set(x, 0.1 + k * 0.18, z);
      rope.scale.setScalar(1 - k * 0.12);
      group.add(rope);
    }
    obstacles.push(inWorld({ kind: 'circle', space: 'world', x, z, r: 0.67, yMin: 0, yMax: 0.55 }));
  }

  // Wood chips scattered around the hull footprint.
  const chipGeo = new BoxGeometry(0.22, 0.03, 0.12);
  geos.push(chipGeo);
  const chipCount = quality === 'low' ? 250 : 700;
  const chips = new InstancedMesh(chipGeo, woodMat, chipCount);
  const tint = new Color();
  for (let i = 0; i < chipCount; i++) {
    const side = rand() < 0.5 ? -1 : 1;
    const x = side * (12 + Math.pow(rand(), 1.5) * 14);
    const z = (rand() - 0.5) * 150;
    obj.position.set(x, 0.02, z);
    obj.rotation.set(0, rand() * 6.28, 0);
    obj.scale.setScalar(0.7 + rand());
    obj.updateMatrix();
    m4.copy(obj.matrix);
    chips.setMatrixAt(i, m4);
    tint.setRGB(1.1 + rand() * 0.3, 1.05 + rand() * 0.25, 0.95 + rand() * 0.2);
    chips.setColorAt(i, tint);
  }
  chips.instanceMatrix.needsUpdate = true;
  if (chips.instanceColor) chips.instanceColor.needsUpdate = true;
  group.add(chips);

  return {
    group,
    obstacles,
    timberTargets,
    plankTargets,
    chips,
    dispose() {
      for (const g of geos) g.dispose();
      proxyGeo.dispose();
      proxyMat.dispose();
      group.clear();
    },
  };
}

/** Bark material for logs (shared helper). */
export function createBarkMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: new Color().setHex(0x5b4636), roughness: 0.95 });
}
