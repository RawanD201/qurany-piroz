/**
 * Sculpts smooth bodies from blended volumes, once at load.
 *
 * Volumes (tapered limbs, ellipsoids and lofted profiles) are joined with a
 * smooth union into one distance field, which is turned into a mesh with the
 * "surface nets" method: one vertex per grid cell that the surface passes
 * through. Shoulders flow into necks and thighs into bellies, with no seams
 * between primitives. Colours blend the same way, and hollows are darkened by
 * sampling the field just outside.
 *
 * Heads and feet can be meshed on a finer grid than the body (several `parts`),
 * and figures that are the same on both sides are only worked out once.
 */
import { BufferAttribute, BufferGeometry, Color } from 'three';

export type V3 = readonly [number, number, number];
export type V4 = readonly [number, number, number, number];

export interface VolumeOptions {
  color: Color;
  /** Blend radius with its neighbours, in metres. */
  k?: number;
  /** Free channels blended like the colour (what they mean is up to the model). */
  tags?: V4;
  /** Repeat on the other side of x = 0. */
  mirror?: boolean;
  /** Extra shape: added to the distance (wool, folds of cloth). */
  relief?: (x: number, y: number, z: number) => number;
  /** Narrower across x than along y/z (limbs only): 1 = round, 0.6 = flat. */
  flat?: number;
  /** Cuts a hollow instead of adding a mass (nostrils, flanks, eye sockets). */
  carve?: boolean;
}

interface Volume extends VolumeOptions {
  dist(x: number, y: number, z: number): number;
  k: number;
  /** Bounding sphere, to skip volumes that are far away. */
  cx: number;
  cy: number;
  cz: number;
  cr: number;
}

export interface SculptedPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  color: Color;
  tags: [number, number, number, number];
}

/** A box of space meshed on a grid of `cell` metres. */
export interface Part {
  lo: V3;
  hi: V3;
  cell: number;
}

export interface BuildOptions {
  /** Finest first: each part leaves out what an earlier one already covers. */
  parts: readonly Part[];
  /** The figure is the same on both sides of x = 0 (parts must be centred on it). */
  symmetric?: boolean;
  /** Cuts everything off at y = 0. */
  grounded?: boolean;
  /** Attribute that receives the four blended tag channels. */
  tagName?: string;
  /** May repaint each point (markings, countershading). */
  finish?: (p: SculptedPoint) => void;
}

const FAR = 1e3;
const BLOCK = 4;
const LOFT_STEPS = 48;

/** Corner pairs of a cell's twelve edges. */
const EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
];

/** Smooth curve through (x, y) pairs without overshoot, sampled at x. */
function curveThrough(xs: number[], ys: number[], x: number): number {
  let i = 0;
  while (i < xs.length - 2 && x > xs[i + 1]) i++;
  const slope = (j: number): number => (ys[j + 1] - ys[j]) / (xs[j + 1] - xs[j]);
  const tangent = (j: number): number => {
    if (j === 0) return slope(0);
    if (j === xs.length - 1) return slope(j - 1);
    const a = slope(j - 1);
    const b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const w = xs[i + 1] - xs[i];
  const t = Math.min(1, Math.max(0, (x - xs[i]) / w));
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * w * tangent(i) + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * w * tangent(i + 1);
}

export class Sculpt {
  private readonly volumes: Volume[] = [];
  private grounded = false;

  private add(v: Volume): this {
    this.volumes.push(v);
    return this;
  }

  /** Tapered limb from a (radius ra) to b (radius rb). */
  limb(a: V3, b: V3, ra: number, rb: number, o: VolumeOptions): this {
    const [ax, ay, az] = a;
    const f = o.flat ?? 1;
    const inv = 1 / f;
    const bx = (b[0] - ax) * inv;
    const by = b[1] - ay;
    const bz = b[2] - az;
    const len2 = bx * bx + by * by + bz * bz || 1e-6;
    return this.add({
      ...o,
      k: o.k ?? 0.08,
      cx: (ax + b[0]) / 2,
      cy: (ay + b[1]) / 2,
      cz: (az + b[2]) / 2,
      cr: Math.sqrt(len2) / 2 + Math.max(ra, rb),
      dist: (x, y, z) => {
        const px = (x - ax) * inv;
        const py = y - ay;
        const pz = z - az;
        const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / len2));
        const dx = px - bx * h;
        const dy = py - by * h;
        const dz = pz - bz * h;
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        // Flattened limbs: undo the stretch along the direction of the offset.
        const s = f === 1 || len < 1e-6 ? 1 : Math.sqrt(dx * dx * f * f + dy * dy + dz * dz) / len;
        return (len - (ra + (rb - ra) * h)) * s;
      },
    });
  }

  /** Ellipsoid with radii r at c, tilted by `pitch` around the x axis (positive: front end down). */
  blob(c: V3, r: V3, o: VolumeOptions, pitch = 0): this {
    const cos = Math.cos(pitch);
    const sin = Math.sin(pitch);
    const [ix, iy, iz] = [1 / r[0], 1 / r[1], 1 / r[2]];
    const least = -Math.min(r[0], r[1], r[2]);
    return this.add({
      ...o,
      k: o.k ?? 0.08,
      cx: c[0],
      cy: c[1],
      cz: c[2],
      cr: Math.max(r[0], r[1], r[2]),
      dist: (x, y, z) => {
        const px = (x - c[0]) * ix;
        const dy = y - c[1];
        const dz = z - c[2];
        const py = (dy * cos + dz * sin) * iy;
        const pz = (dz * cos - dy * sin) * iz;
        const k0 = Math.sqrt(px * px + py * py + pz * pz);
        const qx = px * ix;
        const qy = py * iy;
        const qz = pz * iz;
        const k1 = Math.sqrt(qx * qx + qy * qy + qz * qz);
        return k1 < 1e-6 ? least : (k0 * (k0 - 1)) / k1;
      },
    });
  }

  /**
   * A body drawn by its profile: at each station t metres from `origin` along
   * `dir` it reaches `up` above and `down` below the axis, and `half` to each
   * side: [t, up, down, half]. `dir` may point anywhere; "up" is at right angles
   * to it in the plane that contains the world's up (for a level axis: +y).
   */
  loft(origin: V3, dir: V3, stations: readonly V4[], o: VolumeOptions): this {
    const dl = Math.hypot(dir[0], dir[1], dir[2]);
    const [ax, ay, az] = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
    // Sideways axis: x made perpendicular to the direction; up completes it.
    const ll = Math.sqrt(1 - ax * ax);
    const [lx, ly, lz] = [ll, (-ay * ax) / ll, (-az * ax) / ll];
    const [ux, uy, uz] = [ay * lz - az * ly, az * lx - ax * lz, ax * ly - ay * lx];
    const [ox, oy, oz] = origin;
    const ts = stations.map((s) => s[0]);
    const t0 = ts[0];
    const t1 = ts[ts.length - 1];
    const N = LOFT_STEPS;
    const mid = new Float32Array(N + 1);
    const ry = new Float32Array(N + 1);
    const rx = new Float32Array(N + 1);
    const steep = new Float32Array(N + 1);
    let reach = 0;
    const [ups, downs, halves] = [1, 2, 3].map((c) => stations.map((s) => s[c]));
    for (let i = 0; i <= N; i++) {
      const t = t0 + ((t1 - t0) * i) / N;
      const a = curveThrough(ts, ups, t);
      const b = curveThrough(ts, downs, t);
      mid[i] = (a + b) / 2;
      ry[i] = Math.max(0.004, (a - b) / 2);
      rx[i] = Math.max(0.004, curveThrough(ts, halves, t));
      reach = Math.max(reach, Math.abs(a), Math.abs(b), rx[i]);
    }
    const step = (t1 - t0) / N;
    for (let i = 0; i <= N; i++) {
      const p = Math.max(0, i - 1);
      const n = Math.min(N, i + 1);
      const run = (n - p) * step;
      const s = Math.max(Math.abs(ry[n] - ry[p]) + Math.abs(mid[n] - mid[p]), Math.abs(rx[n] - rx[p])) / run;
      steep[i] = 1 / Math.sqrt(1 + s * s);
    }
    const c = (t0 + t1) / 2;
    return this.add({
      ...o,
      k: o.k ?? 0.08,
      cx: ox + ax * c,
      cy: oy + ay * c,
      cz: oz + az * c,
      cr: Math.hypot((t1 - t0) / 2, reach),
      dist: (x, y, z) => {
        const px = x - ox;
        const py = y - oy;
        const pz = z - oz;
        const t = px * ax + py * ay + pz * az;
        const g = Math.min(N, Math.max(0, (t - t0) / step));
        const i = Math.min(N - 1, g | 0);
        const f = g - i;
        const w = rx[i] + (rx[i + 1] - rx[i]) * f;
        const h = ry[i] + (ry[i + 1] - ry[i]) * f;
        const m = mid[i] + (mid[i + 1] - mid[i]) * f;
        const qx = (px * lx + py * ly + pz * lz) / w;
        const qy = (px * ux + py * uy + pz * uz - m) / h;
        const k0 = Math.sqrt(qx * qx + qy * qy);
        const k1 = Math.sqrt((qx * qx) / (w * w) + (qy * qy) / (h * h));
        const d = (k1 < 1e-6 ? -Math.min(w, h) : (k0 * (k0 - 1)) / k1) * (steep[i] + (steep[i + 1] - steep[i]) * f);
        const over = t < t0 ? t0 - t : t - t1;
        if (over <= 0) return Math.max(d, over);
        return d > 0 ? Math.sqrt(d * d + over * over) : over;
      },
    });
  }

  private field(list: readonly Volume[], x: number, y: number, z: number): number {
    let d = FAR;
    for (const v of list) {
      let e = v.dist(v.mirror && x < 0 ? -x : x, y, z);
      if (v.relief && Math.abs(e) < 0.14) e += v.relief(x, y, z);
      if (v.carve) {
        const h = Math.max(v.k - Math.abs(d + e), 0) / v.k;
        d = Math.max(d, -e) + h * h * v.k * 0.25;
      } else {
        const h = Math.max(v.k - Math.abs(d - e), 0) / v.k;
        d = Math.min(d, e) - h * h * v.k * 0.25;
      }
    }
    return this.grounded ? Math.max(d, -y) : d;
  }

  /** The volumes that can matter within `r` of a point, given a bound on the distance there. */
  private near(x: number, y: number, z: number, r: number, bound: number): Volume[] {
    return this.volumes.filter((v) => {
      const sx = (v.mirror ? Math.abs(x) : x) - v.cx;
      const sy = y - v.cy;
      const sz = z - v.cz;
      return Math.sqrt(sx * sx + sy * sy + sz * sz) - v.cr < bound + r + v.k + 0.05;
    });
  }

  build(o: BuildOptions): BufferGeometry {
    this.grounded = o.grounded ?? false;
    const pos: number[] = [];
    const normal: number[] = [];
    const color: number[] = [];
    const tags: number[] = [];
    const index: number[] = [];
    o.parts.forEach((part, i) => this.mesh(part, o.parts.slice(0, i), o, pos, normal, color, tags, index));
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
    geo.setAttribute('color', new BufferAttribute(new Float32Array(color), 3));
    if (o.tagName) geo.setAttribute(o.tagName, new BufferAttribute(new Float32Array(tags), 4));
    geo.setIndex(index);
    return geo;
  }

  private mesh(part: Part, done: readonly Part[], o: BuildOptions, pos: number[], normal: number[], color: number[], tags: number[], index: number[]): void {
    const { cell } = part;
    const sym = o.symmetric ?? false;
    const half = Math.ceil(part.hi[0] / cell);
    const lo: V3 = sym ? [-half * cell, part.lo[1], part.lo[2]] : part.lo;
    const nx = sym ? half * 2 + 1 : Math.ceil((part.hi[0] - lo[0]) / cell) + 1;
    const ny = Math.ceil((part.hi[1] - lo[1]) / cell) + 1;
    const nz = Math.ceil((part.hi[2] - lo[2]) / cell) + 1;
    const first = sym ? half : 0;
    const at = (i: number, j: number, k: number): number => (k * ny + j) * nx + i;
    const f = new Float32Array(nx * ny * nz);

    // Blocks of 4³ samples: one look at the centre rules out most of the volume,
    // and tells which shapes matter for the rest.
    const bx = Math.ceil((nx - first) / BLOCK);
    const by = Math.ceil(ny / BLOCK);
    const bz = Math.ceil(nz / BLOCK);
    const lists: Array<Volume[] | undefined> = new Array<Volume[] | undefined>(bx * by * bz);
    const reach = cell * (BLOCK / 2) * Math.sqrt(3);
    const mid = (BLOCK - 1) / 2;
    for (let kb = 0; kb < bz; kb++) {
      for (let jb = 0; jb < by; jb++) {
        for (let ib = 0; ib < bx; ib++) {
          const [i0, j0, k0] = [first + ib * BLOCK, jb * BLOCK, kb * BLOCK];
          const x = lo[0] + (i0 + mid) * cell;
          const y = lo[1] + (j0 + mid) * cell;
          const z = lo[2] + (k0 + mid) * cell;
          const centre = this.field(this.volumes, x, y, z);
          const skip = Math.abs(centre) > reach * 2 + 0.03;
          const list = skip ? undefined : this.near(x, y, z, reach * 2, Math.max(centre, 0) + reach);
          if (list) lists[(kb * by + jb) * bx + ib] = list;
          for (let k = k0; k < Math.min(nz, k0 + BLOCK); k++) {
            for (let j = j0; j < Math.min(ny, j0 + BLOCK); j++) {
              for (let i = i0; i < Math.min(nx, i0 + BLOCK); i++) {
                const d = list ? this.field(list, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell) : centre;
                f[at(i, j, k)] = d;
                if (sym) f[at(nx - 1 - i, j, k)] = d;
              }
            }
          }
        }
      }
    }

    // One vertex in every cell that the surface passes through.
    const covered = (x: number, y: number, z: number): boolean =>
      done.some((p) => {
        const m = cell * 1.8;
        return x > p.lo[0] + m && x < p.hi[0] - m && y > p.lo[1] + m && y < p.hi[1] - m && z > p.lo[2] + m && z < p.hi[2] - m;
      });
    const cellIndex = new Int32Array(nx * ny * nz).fill(-1);
    const base = pos.length / 3;
    const found: number[] = [];
    const where: number[] = [];
    const corner = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) {
      for (let j = 0; j < ny - 1; j++) {
        for (let i = first; i < nx - 1; i++) {
          let mask = 0;
          for (let c = 0; c < 8; c++) {
            corner[c] = f[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
            if (corner[c] < 0) mask |= 1 << c;
          }
          if (mask === 0 || mask === 255) continue;
          if (done.length && covered(lo[0] + (i + 0.5) * cell, lo[1] + (j + 0.5) * cell, lo[2] + (k + 0.5) * cell)) continue;
          let sx = 0;
          let sy = 0;
          let sz = 0;
          let n = 0;
          for (const [a, b] of EDGES) {
            const da = corner[a];
            const db = corner[b];
            if (da < 0 === db < 0) continue;
            const t = da / (da - db);
            sx += (a & 1) + ((b & 1) - (a & 1)) * t;
            sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
            sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
            n++;
          }
          cellIndex[at(i, j, k)] = found.length / 3;
          found.push(lo[0] + (i + sx / n) * cell, lo[1] + (j + sy / n) * cell, lo[2] + (k + sz / n) * cell);
          where.push(((k / BLOCK) | 0) * (by * bx) + ((j / BLOCK) | 0) * bx + (((i - first) / BLOCK) | 0));
        }
      }
    }

    const count = found.length / 3;
    const e = cell * 0.55;
    const h = Math.max(4 * Math.max(...o.parts.map((p) => p.cell)), 0.09);
    const pt: SculptedPoint = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, color: new Color(), tags: [0, 0, 0, 0] };
    for (let v = 0; v < count; v++) {
      let x = found[v * 3];
      let y = found[v * 3 + 1];
      let z = found[v * 3 + 2];
      const list = lists[where[v]] ?? this.volumes;
      const here = this.field(list, x, y, z);
      const gx = this.field(list, x + e, y, z) - here;
      const gy = this.field(list, x, y + e, z) - here;
      const gz = this.field(list, x, y, z + e) - here;
      const gl = Math.hypot(gx, gy, gz) || 1;
      pt.nx = gx / gl;
      pt.ny = gy / gl;
      pt.nz = gz / gl;
      // Onto the true surface, so that a coarse and a fine grid meet without a step.
      const off = Math.min(cell * 0.4, Math.max(-cell * 0.4, here));
      x = pt.x = Math.sign(x) * Math.max(0, Math.abs(x - pt.nx * off));
      y = pt.y = y - pt.ny * off;
      z = pt.z = z - pt.nz * off;

      // Colour and tags: every nearby volume weighted by closeness.
      let sum = 0;
      let [r, g, b] = [0, 0, 0];
      pt.tags.fill(0);
      for (const vol of list) {
        const d = Math.abs(vol.dist(vol.mirror ? Math.abs(x) : x, y, z));
        if (vol.carve && d > cell) continue;
        const w = Math.exp((-Math.max(d - 0.004, 0) / vol.k) * 6) + 1e-9;
        sum += w;
        r += vol.color.r * w;
        g += vol.color.g * w;
        b += vol.color.b * w;
        if (vol.tags) for (let t = 0; t < 4; t++) pt.tags[t] += vol.tags[t] * w;
      }
      pt.color.setRGB(r / sum, g / sum, b / sum);
      for (let t = 0; t < 4; t++) pt.tags[t] /= sum;
      o.finish?.(pt);
      const open = Math.min(1, Math.max(0, this.field(list, x + pt.nx * h, y + pt.ny * h, z + pt.nz * h) / h));
      const shade = 0.42 + 0.58 * open;
      pos.push(x, y, z);
      normal.push(pt.nx, pt.ny, pt.nz);
      color.push(pt.color.r * shade, pt.color.g * shade, pt.color.b * shade);
      tags.push(...pt.tags);
    }

    // The other side is a mirror image of the side that was worked out.
    if (sym) {
      for (let v = 0; v < count; v++) {
        const a = (base + v) * 3;
        pos.push(-pos[a], pos[a + 1], pos[a + 2]);
        normal.push(-normal[a], normal[a + 1], normal[a + 2]);
        color.push(color[a], color[a + 1], color[a + 2]);
        const t = (base + v) * 4;
        tags.push(tags[t], tags[t + 1], tags[t + 2], tags[t + 3]);
      }
      for (let k = 0; k < nz - 1; k++) {
        for (let j = 0; j < ny - 1; j++) {
          for (let i = first; i < nx - 1; i++) {
            const c = cellIndex[at(i, j, k)];
            if (c >= 0) cellIndex[at(nx - 2 - i, j, k)] = c + count;
          }
        }
      }
    }

    const quad = (a: number, b: number, c: number, d: number, flip: boolean): void => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) index.push(base + a, base + c, base + b, base + b, base + c, base + d);
      else index.push(base + a, base + b, base + c, base + b, base + d, base + c);
    };
    for (let k = 0; k < nz - 1; k++) {
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          const inside = f[at(i, j, k)] < 0;
          if (j > 0 && k > 0 && inside !== f[at(i + 1, j, k)] < 0)
            quad(cellIndex[at(i, j - 1, k - 1)], cellIndex[at(i, j, k - 1)], cellIndex[at(i, j - 1, k)], cellIndex[at(i, j, k)], !inside);
          if (i > 0 && k > 0 && inside !== f[at(i, j + 1, k)] < 0)
            quad(cellIndex[at(i - 1, j, k - 1)], cellIndex[at(i, j, k - 1)], cellIndex[at(i - 1, j, k)], cellIndex[at(i, j, k)], inside);
          if (i > 0 && j > 0 && inside !== f[at(i, j, k + 1)] < 0)
            quad(cellIndex[at(i - 1, j - 1, k)], cellIndex[at(i, j - 1, k)], cellIndex[at(i - 1, j, k)], cellIndex[at(i, j, k)], !inside);
        }
      }
    }
  }
}
