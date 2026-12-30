/**
 * The images his people were devoted to (21:52): plain upright stones, roughly hewn, without faces. The
 * Quran does not describe them; it tells of one that was the biggest (21:58) and that the others were
 * broken into pieces. Each is one shape cut into blocks along uneven faces, so that it stands whole until
 * it is struck and then falls apart. Where every block is depends only on the time since the blow.
 */
import { BufferGeometry, Color, Euler, Float32BufferAttribute, Group, type Material, Mesh, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../../build/kit';
import { createSurface } from '../../build/surfaces';
import { smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import { worldNoise } from '../../core/simplex';
import type { QualityLevel, QualityProfile } from '../../core/types';
import { fit } from '../../controls/solid/fit';
import type { Obstacle } from '../../controls/solid/solids';
import { castAsSheet } from '../../gfx/shadowOffset';
import type { XZ } from '../layout';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { BENCH, BENCH_LIFT } from './plan';

export interface IdolPlace extends XZ {
  /** Height (m). */
  h: number;
  yaw: number;
}

const BZ = -59.35;
/** The biggest stands in the middle; it is number 0. */
export const IDOLS: readonly IdolPlace[] = [
  { x: 0, z: BZ - 0.2, h: 3.6, yaw: 0 },
  { x: -8.3, z: BZ + 0.05, h: 1.7, yaw: 0.14 },
  { x: -5.6, z: BZ, h: 2.05, yaw: 0.05 },
  { x: -2.95, z: BZ + 0.05, h: 1.75, yaw: -0.04 },
  { x: 2.95, z: BZ, h: 2.0, yaw: 0.06 },
  { x: 5.65, z: BZ + 0.05, h: 1.65, yaw: -0.08 },
  { x: 8.3, z: BZ, h: 1.95, yaw: -0.14 },
];

/** Where one stands (z) who strikes them. */
export const BEFORE_IDOLS = -58.2;

/** Distance from a point to the line between two others, on the ground. */
function beside(p: XZ, a: XZ, b: XZ): number {
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t);
}

const TINTS = [0x9d8f7a, 0x8a7d6b, 0xa79a86, 0x74695c, 0x978772, 0x867a6d, 0xa3937b, 0x7d7265, 0x91836f];

type V = [number, number, number];

/** Half width, half depth and squareness of an image at a share of its height. */
function girth(t: number): [number, number, number] {
  const key: Array<[number, number, number, number]> = [
    [0, 0.17, 0.14, 5], [0.1, 0.17, 0.14, 5], [0.125, 0.135, 0.11, 3.4], [0.4, 0.118, 0.098, 3], [0.6, 0.138, 0.104, 3], [0.7, 0.148, 0.1, 3], [0.755, 0.105, 0.085, 2.6], [0.785, 0.062, 0.062, 2.2], [0.815, 0.072, 0.074, 2.3], [0.9, 0.082, 0.086, 2.4], [0.965, 0.068, 0.072, 2.3], [1, 0.03, 0.03, 2],
  ];
  let i = 1;
  while (i < key.length - 1 && key[i][0] < t) i++;
  const [a, b] = [key[i - 1], key[i]];
  const u = smoothstep(a[0], b[0], t);
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
}

/** A point of the hewn surface at an angle and a share of the height. */
function surface(a: number, t: number, h: number, seed: number): V {
  const [w, d, p] = girth(t);
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const r = 1 / Math.pow(Math.pow(Math.abs(s), p) + Math.pow(Math.abs(c), p), 1 / p);
  let k = 1 + worldNoise.noise(s * 1.7 + seed, t * 5 + c * 1.7) * 0.07 + worldNoise.noise(s * 5 + seed, t * 14 + c * 5) * 0.03;
  // Arms laid across the front, no more than a swelling in the stone.
  const front = Math.max(0, c);
  k += 0.085 * front * Math.exp(-(((t - 0.5 - 0.06 * Math.abs(s)) * 26) ** 2));
  return [s * r * w * h * k, t * h, c * r * d * h * k];
}

interface Cut {
  y0: number;
  y1: number;
  a0: number;
  a1: number;
}

/** The faces along which it breaks: the same for the blocks on both sides, and even at the outer edge. */
const crackY = (x: number, z: number, y: number, h: number, seed: number): number => worldNoise.noise(x * 4 + seed + y * 7, z * 4) * 0.035 * h;
const crackA = (r: number, t: number, a: number, seed: number): number => worldNoise.noise(r * 3 + seed + a * 5, t * 9) * 0.3 * (1 - r) * r * 4;

function block(c: Cut, h: number, seed: number, fine: number, outer: Color, inner: Color): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const nt = Math.max(3, Math.round(((c.a1 - c.a0) / (Math.PI * 2)) * 34 * fine));
  const ny = Math.max(2, Math.round((c.y1 - c.y0) * 30 * fine));
  const nr = Math.max(2, Math.round(4 * fine));
  const edge = (t: number, x: number, z: number): number => t * h + (t > 0 && t < 1 ? crackY(x, z, t, h, seed) : 0);
  const patch = (nu: number, nv: number, at: (u: number, v: number) => V, tint: Color, flip: boolean): void => {
    const start = pos.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const p = at(i / nu, j / nv);
        pos.push(...p);
        col.push(tint.r, tint.g, tint.b);
      }
    }
    const m = nu + 1;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const q = start + j * m + i;
        if (flip) idx.push(q, q + m, q + 1, q + 1, q + m, q + m + 1);
        else idx.push(q, q + 1, q + m, q + 1, q + m + 1, q + m);
      }
    }
  };
  /** A point inside: r = 0 on the middle line, 1 on the surface. */
  const inside = (a: number, t: number, r: number): V => {
    const p = surface(a + crackA(r, t, a, seed), t, h, seed);
    return [p[0] * r, p[1], p[2] * r];
  };
  const A = (u: number): number => c.a0 + (c.a1 - c.a0) * u;
  const T = (v: number): number => c.y0 + (c.y1 - c.y0) * v;
  // Outside. Its rim follows the cracks above and below.
  patch(nt, ny, (u, v) => {
    const t = T(v);
    const p = surface(A(u), t, h, seed);
    const lo = edge(c.y0, p[0], p[2]) - c.y0 * h;
    const hi = edge(c.y1, p[0], p[2]) - c.y1 * h;
    return [p[0], p[1] + lo * (1 - v) + hi * v, p[2]];
  }, outer, false);
  // Above and below.
  for (const [t, up] of [[c.y0, false], [c.y1, true]] as const) {
    patch(nt, nr, (u, v) => {
      const p = surface(A(u), t, h, seed);
      const [x, z] = [p[0] * (1 - v), p[2] * (1 - v)];
      return [x, edge(t, x, z), z];
    }, t > 0 && t < 1 ? inner : outer, !up);
  }
  // The two faces toward its neighbours, unless it goes all the way round.
  if (c.a1 - c.a0 < Math.PI * 2 - 0.01) {
    for (const [a, first] of [[c.a0, true], [c.a1, false]] as const) {
      patch(nr, ny, (u, v) => {
        const p = inside(a, T(v), u);
        const lo = edge(c.y0, p[0], p[2]) - c.y0 * h;
        const hi = edge(c.y1, p[0], p[2]) - c.y1 * h;
        return [p[0], p[1] + lo * (1 - v) + hi * v, p[2]];
      }, inner, !first);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const out = paint(g, outer);
  out.setAttribute('color', new Float32BufferAttribute(col, 3));
  return out;
}

/** How an image comes apart: rings of blocks, each ring cut into two or three. */
function cuts(rng: () => number, big: boolean): Cut[] {
  const ys = [0, 0.13 + rng() * 0.03, 0.38 + rng() * 0.07, 0.6 + rng() * 0.06, 0.785, 1];
  const out: Cut[] = [];
  for (let i = 1; i < ys.length; i++) {
    const n = i === 1 ? 1 : i === ys.length - 1 ? 1 + Math.round(rng()) : 2 + Math.round(rng() * (big ? 1 : 0.8));
    const turn = rng() * Math.PI * 2;
    for (let k = 0; k < n; k++) out.push({ y0: ys[i - 1], y1: ys[i], a0: turn + (k / n) * Math.PI * 2, a1: turn + ((k + 1) / n) * Math.PI * 2 });
  }
  return out;
}

interface Piece {
  mesh: Mesh;
  from: Vector3;
  to: Vector3;
  axis: Vector3;
  turn: number;
  lift: number;
  fall: number;
  delay: number;
}

interface Idol {
  place: IdolPlace;
  whole: Mesh;
  pieces: Piece[];
  base: number;
}

const UP = new Vector3(0, 1, 0);

export class Idols {
  readonly object = new Group();
  /** The images as they stand, and the pieces where they come to rest. */
  readonly solids: readonly Obstacle[];
  private readonly list: Idol[] = [];
  private readonly material: Material;
  private readonly q = new Quaternion();
  private readonly e = new Euler();

  /** `floor`: height of the floor of the court. */
  constructor(shared: SharedUniforms, quality: QualityProfile, floor: number) {
    this.object.name = 'Images';
    this.material = createSurface(kitUniforms(shared), 'stone', { above: 'position.y + 0.6' });
    this.material.customProgramCacheKey = () => 'idols';
    const fine: Record<QualityLevel, number> = { low: 0.6, medium: 0.85, high: 1.2 };
    IDOLS.forEach((place, i) => this.list.push(this.make(place, i, floor, fine[quality.level], quality.shadows)));
    this.solids = this.list.flatMap(({ whole }, i) => {
      this.set(i, 99);
      return [whole, ...this.list[i].pieces.map((p) => p.mesh)].flatMap((m) => {
        m.updateMatrix();
        return fit(m.geometry, m.matrix, { layer: 0.3 }).map((o): Obstacle => ({ ...o, when: () => m.visible }));
      });
    });
    this.reset();
  }

  private mesh(g: BufferGeometry, shadows: boolean): Mesh {
    const m = new Mesh(g, this.material);
    m.castShadow = shadows;
    castAsSheet(m);
    m.receiveShadow = true;
    this.object.add(m);
    return m;
  }

  private make(place: IdolPlace, i: number, floor: number, fine: number, shadows: boolean): Idol {
    const rng = createRng(4300 + i * 17);
    const seed = 3 + i * 11.3;
    const outer = new Color().setHex(TINTS[i % TINTS.length]);
    const inner = outer.clone().multiplyScalar(1.28);
    const base = floor + BENCH_LIFT;
    const blocks = cuts(rng, i === 0).map((c) => ({ c, g: block(c, place.h, seed, fine, outer, inner) }));
    const merged = mergeGeometries(blocks.map((b) => b.g));
    if (!merged) throw new Error('idol geometry merge failed');
    const whole = this.mesh(merged, shadows);
    whole.position.set(place.x, base, place.z);
    whole.rotation.y = place.yaw;
    const pieces: Piece[] = [];
    // The biggest is never broken in the story.
    if (i === 0) for (const b of blocks) b.g.dispose();
    else {
      for (const { c, g } of blocks) {
        g.computeBoundingBox();
        const mid = g.boundingBox!.getCenter(new Vector3());
        const size = g.boundingBox!.getSize(new Vector3());
        g.translate(-mid.x, -mid.y, -mid.z);
        g.computeBoundingSphere();
        const from = mid.clone().applyAxisAngle(UP, place.yaw).add(new Vector3(place.x, base, place.z));
        const foot = c.y0 === 0;
        const a = Math.atan2(mid.x, mid.z) + (rng() - 0.5) * 0.9 + place.yaw;
        const out = foot ? 0.04 : 0.45 + rng() * 1.5 + mid.y * 0.55;
        const flat = Math.min(size.x, size.y, size.z);
        const to = new Vector3(from.x + Math.sin(a) * out * 0.75, 0, from.z + (foot ? 0 : Math.abs(Math.cos(a)) * out * 0.9 + 0.25));
        // Beside whoever has struck it, not on him, and not where he stands next.
        const wide = 0.36 + Math.hypot(size.x, size.z) / 2;
        const aside = Math.sign(to.x - place.x) || 1;
        for (let k = 0; k < 30 && !foot && (beside({ x: place.x, z: BEFORE_IDOLS }, from, to) < wide || IDOLS.some((p) => Math.hypot(p.x - to.x, BEFORE_IDOLS - to.z) < wide)); k++) {
          to.x += aside * 0.12;
          to.z -= 0.05;
        }
        const onBench = to.z < BENCH.z1 - 0.05 && Math.abs(to.x) < BENCH.x1;
        to.y = foot ? from.y : (onBench ? base : floor) + flat * 0.42;
        const height = Math.max(0.05, from.y - to.y);
        pieces.push({
          mesh: this.mesh(g, shadows),
          from,
          to,
          axis: new Vector3(rng() - 0.5, (rng() - 0.5) * 0.4, rng() - 0.5).normalize(),
          turn: foot ? 0.05 : (1.2 + rng() * 2.2) * (rng() < 0.5 ? -1 : 1),
          lift: foot ? 0 : 0.5 + rng() * 0.9,
          fall: Math.sqrt((2 * height) / 9.8),
          delay: foot ? 0 : 0.05 + (1 - c.y1) * 0.22,
        });
      }
    }
    return { place, whole, pieces, base };
  }

  /** How long ago image `i` was struck (s); below zero it stands whole. */
  set(i: number, since: number): void {
    const { whole, pieces, place } = this.list[i];
    const broken = since >= 0 && pieces.length > 0;
    whole.visible = !broken;
    for (const p of pieces) {
      p.mesh.visible = broken;
      if (!broken) continue;
      const s = Math.max(0, since - p.delay);
      // Up a little from the blow, down, and one small bounce.
      const rise = p.lift / 9.8;
      const T = rise + Math.sqrt(rise * rise + p.fall * p.fall) + 0.02;
      const k = Math.min(1, s / T);
      const y = s < T ? p.from.y + p.lift * s - 4.9 * s * s : p.to.y + (s < T + 0.34 ? Math.sin(((s - T) / 0.34) * Math.PI) * 0.07 * p.fall : 0);
      const slide = Math.min(1, k * 0.82 + 0.18 * smoothstep(T, T + 0.7, s));
      p.mesh.position.set(p.from.x + (p.to.x - p.from.x) * slide, Math.max(p.to.y, y), p.from.z + (p.to.z - p.from.z) * slide);
      const turned = p.turn * (0.86 * k + 0.14 * smoothstep(T, T + 0.5, s));
      this.q.setFromEuler(this.e.set(0, place.yaw, 0));
      p.mesh.quaternion.setFromAxisAngle(p.axis, turned).multiply(this.q);
    }
  }

  /** Where image `i` stands, and the height of its foot. */
  at(i: number): IdolPlace & { y: number } {
    return { ...this.list[i].place, y: this.list[i].base };
  }

  reset(): void {
    for (const i of this.list.keys()) this.set(i, -1);
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    this.material.dispose();
    this.object.removeFromParent();
  }
}
