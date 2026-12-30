/**
 * For the tests: what is really drawn, triangle by triangle, to find out whether a camera, a
 * walker or anything that moves would touch or pass through it. It knows nothing of the lists
 * of obstacles, so it also finds whatever is missing from them.
 *
 * Shapes that a shader moves (grass in the wind, waves, walking figures) are where their
 * buffers put them: leave out by `skip` what is only given its place on the graphics card.
 */
import { type Box3, InstancedMesh, type Material, Matrix4, Mesh, type Object3D, Vector3 } from 'three';

export interface Touch {
  name: string;
  /** How far away it is (m). */
  d: number;
}

export interface ShapesOptions {
  /** Only what lies in this part of the world; keep it small, or it takes long. */
  box: Box3;
  skip?: (mesh: Mesh, path: string) => boolean;
  cell?: number;
}

const drawn = (m: Material): boolean => m.visible && m.opacity > 0.02;

function pathOf(o: Object3D): string {
  const names: string[] = [];
  for (let p: Object3D | null = o; p; p = p.parent) if (p.name) names.unshift(p.name);
  return names.join('/') || o.type;
}

export class Shapes {
  private readonly at: number[] = [];
  private readonly of: number[] = [];
  private readonly names: string[] = [];
  private readonly grid = new Map<number, number[]>();
  private readonly cell: number;

  constructor(root: Object3D, o: ShapesOptions) {
    this.cell = o.cell ?? 1;
    const { box } = o;
    root.updateMatrixWorld(true);
    const m = new Matrix4();
    const v = [new Vector3(), new Vector3(), new Vector3()];
    root.traverseVisible((mesh) => {
      if (!(mesh instanceof Mesh) || !(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).some(drawn)) return;
      const path = pathOf(mesh);
      if (o.skip?.(mesh, path)) return;
      const g = mesh.geometry;
      const p = g.getAttribute('position');
      if (!p) return;
      const name = this.names.push(path) - 1;
      const n = g.index ? g.index.count : p.count;
      const from = Math.min(n, g.drawRange.start);
      const to = Math.min(n, g.drawRange.start + g.drawRange.count);
      g.computeBoundingSphere();
      const ball = g.boundingSphere!;
      for (let i = 0; i < (mesh instanceof InstancedMesh ? mesh.count : 1); i++) {
        m.copy(mesh.matrixWorld);
        if (mesh instanceof InstancedMesh) {
          mesh.getMatrixAt(i, m);
          m.premultiply(mesh.matrixWorld);
        }
        if (box.distanceToPoint(v[0].copy(ball.center).applyMatrix4(m)) > ball.radius * m.getMaxScaleOnAxis()) continue;
        for (let t = from; t + 2 < to; t += 3) {
          for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, g.index ? g.index.getX(t + k) : t + k).applyMatrix4(m);
          this.add(v, name, box);
        }
      }
    });
  }

  get count(): number {
    return this.of.length;
  }

  private key(i: number, j: number, k: number): number {
    return ((i + 4096) * 8192 + (j + 4096)) * 1024 + (k & 1023);
  }

  private add([a, b, c]: Vector3[], name: number, box: Box3): void {
    const lo = [Math.min(a.x, b.x, c.x), Math.min(a.y, b.y, c.y), Math.min(a.z, b.z, c.z)];
    const hi = [Math.max(a.x, b.x, c.x), Math.max(a.y, b.y, c.y), Math.max(a.z, b.z, c.z)];
    if (![...lo, ...hi].every(Number.isFinite)) return;
    for (const [i, e] of (['x', 'y', 'z'] as const).entries()) {
      lo[i] = Math.max(lo[i], box.min[e]);
      hi[i] = Math.min(hi[i], box.max[e]);
      if (lo[i] > hi[i]) return;
    }
    const id = this.of.push(name) - 1;
    this.at.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    const f = (x: number): number => Math.floor(x / this.cell);
    for (let i = f(lo[0]); i <= f(hi[0]); i++) {
      for (let j = f(lo[2]); j <= f(hi[2]); j++) {
        for (let k = f(lo[1]); k <= f(hi[1]); k++) {
          const key = this.key(i, j, k);
          const list = this.grid.get(key);
          if (list) list.push(id);
          else this.grid.set(key, [id]);
        }
      }
    }
  }

  /** What is drawn within `r` of a point, the nearest of it; null where there is nothing. */
  near(x: number, y: number, z: number, r: number): Touch | null {
    const f = (q: number): number => Math.floor(q / this.cell);
    let best = r * r;
    let who = -1;
    for (let i = f(x - r); i <= f(x + r); i++) {
      for (let j = f(z - r); j <= f(z + r); j++) {
        for (let k = f(y - r); k <= f(y + r); k++) {
          for (const id of this.grid.get(this.key(i, j, k)) ?? []) {
            const d = apart(this.at, id * 9, x, y, z);
            if (d < best) [best, who] = [d, this.of[id]];
          }
        }
      }
    }
    return who < 0 ? null : { name: this.names[who], d: Math.sqrt(best) };
  }

  /** What lies between two points, the first of it; null where the way is open. */
  between(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): Touch | null {
    const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z];
    const l = Math.hypot(dx, dy, dz);
    const f = (q: number): number => Math.floor(q / this.cell);
    const seen = new Set<number>();
    let best = Infinity;
    let who = -1;
    const n = Math.max(1, Math.ceil((l / this.cell) * 4));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      for (const id of this.grid.get(this.key(f(a.x + dx * t), f(a.z + dz * t), f(a.y + dy * t))) ?? []) {
        if (seen.has(id)) continue;
        seen.add(id);
        const h = crossing(this.at, id * 9, a.x, a.y, a.z, dx, dy, dz);
        if (h < best) [best, who] = [h, this.of[id]];
      }
    }
    return who < 0 ? null : { name: this.names[who], d: best * l };
  }
}

/** Square of the distance from a point to a triangle. */
function apart(p: readonly number[], o: number, x: number, y: number, z: number): number {
  const [ax, ay, az] = [p[o], p[o + 1], p[o + 2]];
  const [abx, aby, abz] = [p[o + 3] - ax, p[o + 4] - ay, p[o + 5] - az];
  const [acx, acy, acz] = [p[o + 6] - ax, p[o + 7] - ay, p[o + 8] - az];
  const [px, py, pz] = [x - ax, y - ay, z - az];
  const to = (u: number, w: number): number => (px - abx * u - acx * w) ** 2 + (py - aby * u - acy * w) ** 2 + (pz - abz * u - acz * w) ** 2;
  const d1 = abx * px + aby * py + abz * pz;
  const d2 = acx * px + acy * py + acz * pz;
  if (d1 <= 0 && d2 <= 0) return to(0, 0);
  const ab = abx * abx + aby * aby + abz * abz;
  const ac = acx * acx + acy * acy + acz * acz;
  const bc = abx * acx + aby * acy + abz * acz;
  const [d3, d4] = [d1 - ab, d2 - bc];
  if (d3 >= 0 && d4 <= d3) return to(1, 0);
  const [d5, d6] = [d1 - bc, d2 - ac];
  if (d6 >= 0 && d5 <= d6) return to(0, 1);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return to(d1 / (d1 - d3 || 1), 0);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return to(0, d2 / (d2 - d6 || 1));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + (d5 - d6) || 1);
    return to(1 - w, w);
  }
  const s = va + vb + vc || 1;
  return to(vb / s, vc / s);
}

/** Where along a line (0..1) it meets a triangle; Infinity where it does not. */
function crossing(p: readonly number[], o: number, x: number, y: number, z: number, dx: number, dy: number, dz: number): number {
  const [e1x, e1y, e1z] = [p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2]];
  const [e2x, e2y, e2z] = [p[o + 6] - p[o], p[o + 7] - p[o + 1], p[o + 8] - p[o + 2]];
  const [hx, hy, hz] = [dy * e2z - dz * e2y, dz * e2x - dx * e2z, dx * e2y - dy * e2x];
  const det = e1x * hx + e1y * hy + e1z * hz;
  if (Math.abs(det) < 1e-10) return Infinity;
  const [sx, sy, sz] = [x - p[o], y - p[o + 1], z - p[o + 2]];
  const u = (sx * hx + sy * hy + sz * hz) / det;
  if (u < 0 || u > 1) return Infinity;
  const [qx, qy, qz] = [sy * e1z - sz * e1y, sz * e1x - sx * e1z, sx * e1y - sy * e1x];
  const w = (dx * qx + dy * qy + dz * qz) / det;
  if (w < 0 || u + w > 1) return Infinity;
  const t = (e2x * qx + e2y * qy + e2z * qz) / det;
  return t >= 0 && t <= 1 ? t : Infinity;
}
