/**
 * For the tests: the hill, the cave and the city as they are really drawn in a year: the plants as
 * large as the shader makes them, upright or fallen; the houses as high as they have risen; and the
 * ground cut away where the cave opens.
 */
import * as THREE from 'three';
import { smoothstep } from '../src/core/math';
import { CAVE_BOUNDS, CAVE_ORIGIN, blobSmooth, caveSDF, wallNoise } from '../src/world/cave/caveShape';
import { surfaceNets } from '../src/world/cave/surfaceNets';
import { type HeightGrid, sampleGrid } from '../src/world/heightGrid';
import { Shapes } from './shapes';

function mesh(name: string, pos: readonly number[] | Float32Array): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
  m.name = name;
  return m;
}

/** GROWTH_VERTEX of Vegetation. */
function grown(m: THREE.InstancedMesh, maturity: number, year: number, box: THREE.Box3): THREE.Mesh | null {
  const p = m.geometry.getAttribute('position');
  const life = m.geometry.getAttribute('aLife');
  const out: number[] = [];
  const at = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const axis = new THREE.Vector3();
  for (let i = 0; i < m.count; i++) {
    const [born, died, phase] = [life.getX(i), life.getY(i), life.getW(i) * 6.2831];
    m.getMatrixAt(i, at);
    if (year < born || year > died + 7 || box.distanceToPoint(v.setFromMatrixPosition(at)) > 20) continue;
    const decay = 1 - smoothstep(died + 2, died + 7, year);
    const size = (0.06 + 0.94 * smoothstep(0, maturity, year - born) ** 0.8) * decay;
    const fall = smoothstep(died, died + 1.2, year) * 1.45;
    axis.set(Math.cos(phase), 0, Math.sin(phase));
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k).multiplyScalar(size).applyAxisAngle(axis, fall);
      v.y -= (1 - decay) * 0.6;
      v.applyMatrix4(at);
      out.push(v.x, v.y, v.z);
    }
  }
  return out.length ? mesh(`As drawn: ${m.name}`, out) : null;
}

/** The vertex shader of City. */
function risen(m: THREE.Mesh, year: number, box: THREE.Box3): THREE.Mesh {
  const p = m.geometry.getAttribute('position');
  const years = m.geometry.getAttribute('aYears');
  const out: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    if (p.getX(i) < box.min.x - 30 || p.getX(i) > box.max.x + 30 || p.getZ(i) < box.min.z - 30 || p.getZ(i) > box.max.z + 30) continue;
    const up = smoothstep(years.getX(i), years.getX(i) + 3, year) * (1 - smoothstep(years.getY(i), years.getY(i) + 4, year));
    if (up < 0.002) continue;
    const base = years.getZ(i);
    for (let k = i; k < i + 3; k++) out.push(p.getX(k), base + (p.getY(k) - base) * up, p.getZ(k));
  }
  return mesh('As drawn: City', out);
}

/** The rock around the cave and the ground, each where the other is not. */
export function hill(grid: HeightGrid, box: THREE.Box3): THREE.Mesh[] {
  const b = CAVE_BOUNDS;
  const o = CAVE_ORIGIN;
  const ground: number[] = [];
  const a = new THREE.Vector3();
  // Small pieces, as the shader decides for every point.
  const cut = (tri: THREE.Vector3[], keep: (c: THREE.Vector3) => boolean, out: number[], edge: number): void => {
    const [p, q, r] = tri;
    if (Math.max(p.distanceTo(q), q.distanceTo(r), r.distanceTo(p)) > edge) {
      const [pq, qr, rp] = [p.clone().lerp(q, 0.5), q.clone().lerp(r, 0.5), r.clone().lerp(p, 0.5)];
      for (const t of [[p, pq, rp], [pq, q, qr], [rp, qr, r], [pq, qr, rp]]) cut(t, keep, out, edge);
      return;
    }
    if (keep(a.copy(p).add(q).add(r).divideScalar(3))) out.push(...p.toArray(), ...q.toArray(), ...r.toArray());
  };
  // insideCaveVolume in caveShape.ts.
  const open = (w: THREE.Vector3): boolean => {
    const [x, y, z] = [w.x - o.x, w.y - o.y, w.z - o.z];
    if (x < b.minX || x > b.maxX || y < b.minY || y > b.maxY || z < b.minZ || z > b.maxZ) return false;
    return y >= 0.22 + 0.012 * Math.max(0, z) - 0.05 && blobSmooth(x, y, z) + wallNoise(x, y, z) < 0;
  };
  const { xs, zs, h } = grid;
  const V = (i: number, j: number): THREE.Vector3 => new THREE.Vector3(xs[i], h[j * xs.length + i], zs[j]);
  for (let j = 0; j < zs.length - 1; j++) {
    if (zs[j + 1] < box.min.z || zs[j] > box.max.z) continue;
    for (let i = 0; i < xs.length - 1; i++) {
      if (xs[i + 1] < box.min.x || xs[i] > box.max.x) continue;
      const near = xs[i + 1] > o.x + b.minX && xs[i] < o.x + b.maxX && zs[j + 1] > o.z + b.minZ && zs[j] < o.z + 4;
      for (const t of [[V(i, j), V(i, j + 1), V(i + 1, j)], [V(i + 1, j), V(i, j + 1), V(i + 1, j + 1)]]) cut(t, near ? (c) => !open(c) : () => true, ground, near ? 0.25 : 1e3);
    }
  }
  const list = [mesh('Terrain', ground)];
  if (box.intersectsBox(new THREE.Box3(new THREE.Vector3(o.x + b.minX, o.y + b.minY, o.z + b.minZ), new THREE.Vector3(o.x + b.maxX, o.y + b.maxY, o.z + b.maxZ)))) {
    const { positions, indices } = surfaceNets({
      sdf: caveSDF,
      coarse: (x, y, z) => Math.max(blobSmooth(x, y, z), -y - 0.05),
      coarseMargin: 0.95,
      min: [b.minX, b.minY, b.minZ],
      max: [b.maxX, b.maxY, b.maxZ],
      cell: 0.27,
    });
    const rock: number[] = [];
    const at = (k: number): THREE.Vector3 => new THREE.Vector3(positions[k * 3] + o.x, positions[k * 3 + 1] + o.y, positions[k * 3 + 2] + o.z);
    for (let t = 0; t < indices.length; t += 3) {
      const tri = [at(indices[t]), at(indices[t + 1]), at(indices[t + 2])];
      // The shell ends where it would stand out of the hill.
      if (tri.some((p) => p.y < sampleGrid(grid, p.x, p.z))) rock.push(...tri.flatMap((p) => p.toArray()));
    }
    list.push(mesh('CaveRock', rock));
  }
  return list;
}

export interface Drawn {
  vegetation: THREE.Object3D;
  city: THREE.Object3D;
  /** Whatever stands there as its buffers say. */
  others?: readonly THREE.Object3D[];
}

const MATURITY: Record<string, number> = { 'Trees:pine': 55, 'Trees:cypress': 45, 'Trees:oak': 70, 'Trees:olive': 40 };

export function drawnAt(d: Drawn, land: readonly THREE.Object3D[], year: number, box: THREE.Box3): Shapes {
  const all = new THREE.Group();
  for (const m of land) all.add(m);
  const homes: Array<[THREE.Object3D, THREE.Object3D | null]> = [];
  for (const o of d.vegetation.children) {
    if (!(o instanceof THREE.InstancedMesh)) continue;
    if (o.name === 'Boulders') homes.push([o, o.parent]);
    else {
      const g = grown(o, MATURITY[o.name] ?? 8, year, box);
      if (g) all.add(g);
    }
  }
  for (const o of d.others ?? []) homes.push([o, o.parent]);
  for (const [o] of homes) all.add(o);
  const reach = box.clone().expandByScalar(1);
  if (Math.hypot(box.getCenter(new THREE.Vector3()).x - 70, box.getCenter(new THREE.Vector3()).z + 1080) < 260) all.add(risen(d.city.children[0] as THREE.Mesh, year, reach));
  const shapes = new Shapes(all, { box, cell: 1 });
  for (const [o, home] of homes) home?.add(o);
  return shapes;
}
