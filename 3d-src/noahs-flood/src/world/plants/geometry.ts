/**
 * Plants and stones, built once and instanced: date palms with feathered fronds,
 * broad-leaved trees and shrubs made of leaf cards, tall dry grass, and boulders.
 * Leaf cards carry the normal of the crown they belong to, so a tree is shaded
 * as one rounded mass instead of as separate flat cards.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  IcosahedronGeometry,
  Vector3,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../core/math';
import { worldNoise } from '../../core/noise';
import { LEAF_UV } from './leafTexture';

const srgb = (hex: number): Color => new Color().setHex(hex);
type V3 = [number, number, number];

/** Collects triangles with position, normal, colour, uv and leafiness (aLeaf). */
class PlantMesh {
  private readonly pos: number[] = [];
  private readonly nrm: number[] = [];
  private readonly col: number[] = [];
  private readonly uv: number[] = [];
  private readonly leaf: number[] = [];
  private readonly idx: number[] = [];

  vertex(p: Vector3, n: Vector3, c: Color, shade: number, u: number, v: number, leaf: number): number {
    this.pos.push(p.x, p.y, p.z);
    this.nrm.push(n.x, n.y, n.z);
    this.col.push(c.r * shade, c.g * shade, c.b * shade);
    this.uv.push(u, v);
    this.leaf.push(leaf);
    return this.leaf.length - 1;
  }

  tri(a: number, b: number, c: number): void {
    this.idx.push(a, b, c);
  }

  /** A tapering limb through the points; `ring` darkens bands along it. */
  limb(points: V3[], r0: number, r1: number, color: Color, sides = 7, ring = 0): void {
    const n = points.length;
    const p = new Vector3();
    const nv = new Vector3();
    const dir = new Vector3();
    const side = new Vector3();
    const up = new Vector3();
    const [u0, v0, u1, v1] = LEAF_UV.bark;
    let prev: number[] = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(n - 1, i + 1)];
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      side.set(0, 0, 1);
      if (Math.abs(dir.z) > 0.9) side.set(1, 0, 0);
      side.cross(dir).normalize();
      up.crossVectors(dir, side);
      if (i > 0) len += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1], points[i][2] - points[i - 1][2]);
      const r = r0 + ((r1 - r0) * i) / (n - 1);
      const row: number[] = [];
      for (let k = 0; k <= sides; k++) {
        const t = (k / sides) * Math.PI * 2;
        nv.copy(side).multiplyScalar(Math.cos(t)).addScaledVector(up, Math.sin(t));
        p.set(...points[i]).addScaledVector(nv, r * (ring && i % 2 ? 1.12 : 1));
        const shade = (ring && i % 2 ? 1 - ring : 1) * 0.95;
        row.push(this.vertex(p, nv, color, shade, u0 + (((len * 0.3) % 1) * 0.9 + 0.05) * (u1 - u0), v0 + (k / sides) * (v1 - v0), 0));
      }
      if (i > 0) {
        for (let k = 0; k < sides; k++) {
          this.tri(prev[k], prev[k + 1], row[k]);
          this.tri(prev[k + 1], row[k + 1], row[k]);
        }
      }
      prev = row;
    }
  }

  /** A square leaf card at `c`, facing `face`, lit with normal `n`. */
  card(c: Vector3, face: Vector3, n: Vector3, size: number, roll: number, color: Color, shade: number, rect: readonly number[], leaf = 1): void {
    const a = new Vector3(0, 1, 0);
    if (Math.abs(face.y) > 0.9) a.set(1, 0, 0);
    const x = new Vector3().crossVectors(a, face).normalize();
    const y = new Vector3().crossVectors(face, x);
    const cr = Math.cos(roll) * size * 0.5;
    const sr = Math.sin(roll) * size * 0.5;
    const p = new Vector3();
    const id: number[] = [];
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      p.copy(c).addScaledVector(x, s * cr - t * sr).addScaledVector(y, s * sr + t * cr);
      id.push(this.vertex(p, n, color, shade * (0.94 + t * 0.06), s < 0 ? rect[0] : rect[2], t < 0 ? rect[1] : rect[3], leaf));
    }
    this.tri(id[0], id[1], id[2]);
    this.tri(id[0], id[2], id[3]);
  }

  /** Dark, low-poly heart of a crown: hides the sky between the cards. */
  core(c: Vector3, r: Vector3, color: Color, shade: number): void {
    const g = mergeVertices(stripped(new IcosahedronGeometry(1, 1)));
    const pos = g.getAttribute('position');
    const base = this.leaf.length;
    const p = new Vector3();
    const n = new Vector3();
    const mu = (LEAF_UV.bark[0] + LEAF_UV.bark[2]) / 2;
    const mv = (LEAF_UV.bark[1] + LEAF_UV.bark[3]) / 2;
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(pos, i).normalize();
      p.copy(n).multiply(r).add(c);
      this.vertex(p, n, color, shade, mu, mv, 0.5);
    }
    const index = g.index!;
    for (let i = 0; i < index.count; i += 3) this.tri(base + index.getX(i), base + index.getX(i + 1), base + index.getX(i + 2));
    g.dispose();
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nrm), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('aLeaf', new BufferAttribute(new Float32Array(this.leaf), 1));
    g.setIndex(this.idx);
    return g;
  }
}

function stripped(g: BufferGeometry): BufferGeometry {
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  return g;
}

export function buildPalm(fronds = 19): BufferGeometry {
  const m = new PlantMesh();
  const rand = mulberry32(88);
  const H = 9;
  const bark = srgb(0x7d6a55);
  const pts: V3[] = [];
  const rows = 22;
  const bend = (t: number): number => Math.pow(t, 2) * 1.1;
  for (let i = 0; i <= rows; i++) pts.push([bend(i / rows), (i / rows) * H, 0]);
  m.limb(pts, 0.33, 0.2, bark, 8, 0.32);
  const top = new Vector3(bend(1), H, 0);

  const [u0, v0, u1, v1] = LEAF_UV.frond;
  const green = srgb(0x6d8a3c);
  const old = srgb(0xa08b52);
  const frond = (yaw: number, lift: number, len: number, droop: number, color: Color, shade: number): void => {
    const seg = 7;
    const dir = new Vector3(Math.cos(yaw), 0, Math.sin(yaw));
    const side = new Vector3(-dir.z, 0, dir.x);
    const p = new Vector3();
    const n = new Vector3();
    const spine: Vector3[] = [];
    // Follow the rachis: starts at `lift`, bends down along its length.
    let ang = lift;
    p.copy(top).addScaledVector(dir, 0.12);
    for (let i = 0; i <= seg; i++) {
      spine.push(p.clone());
      p.addScaledVector(dir, (Math.cos(ang) * len) / seg);
      p.y += (Math.sin(ang) * len) / seg;
      ang -= droop / seg;
    }
    const half = 0.62;
    let prev: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const row: number[] = [];
      for (const s of [-1, 0, 1]) {
        // The leaflets rise from the rachis in a shallow V.
        const q = spine[i].clone().addScaledVector(side, s * half);
        q.y += Math.abs(s) * 0.16 * (1 - t * 1.4);
        n.set(dir.x * 0.25 * t + side.x * s * -0.35, 1, dir.z * 0.25 * t + side.z * s * -0.35).normalize();
        row.push(m.vertex(q, n, color, shade * (0.62 + 0.42 * t), u0 + t * (u1 - u0), v0 + (s * 0.5 + 0.5) * (v1 - v0), 1));
      }
      if (i > 0) {
        for (let k = 0; k < 2; k++) {
          m.tri(prev[k], prev[k + 1], row[k]);
          m.tri(prev[k + 1], row[k + 1], row[k]);
        }
      }
      prev = row;
    }
  };
  for (let i = 0; i < fronds; i++) {
    const tier = i / fronds;
    frond(i * 2.39996 + rand() * 0.2, 1.25 - tier * 1.35, 3.6 + rand() * 0.9, 1.5 + rand() * 0.5, green, 0.85 + rand() * 0.3);
  }
  // Last year's fronds hang against the trunk.
  for (let i = 0; i < Math.round(fronds * 0.35); i++) frond(i * 2.39996 + 1, -0.75 - rand() * 0.35, 2.5 + rand() * 0.6, 0.7, old, 0.7 + rand() * 0.2);
  // Date clusters under the crown.
  const dates = srgb(0x9a5a24);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + 0.4;
    m.core(new Vector3(top.x + Math.cos(a) * 0.5, H - 0.55, Math.sin(a) * 0.5), new Vector3(0.15, 0.32, 0.15), dates, 1);
  }
  return m.build();
}

interface Crown {
  c: V3;
  r: V3;
}

function leafCrown(m: PlantMesh, crowns: Crown[], cards: number, size: number, rect: readonly number[], lo: Color, hi: Color, seed: number, core: number): void {
  const rand = mulberry32(seed);
  const all = crowns.reduce((s, c) => s + c.r[0] * c.r[1], 0);
  const yMin = Math.min(...crowns.map((c) => c.c[1] - c.r[1]));
  const yMax = Math.max(...crowns.map((c) => c.c[1] + c.r[1]));
  const color = new Color();
  for (const { c, r } of crowns) {
    const centre = new Vector3(...c);
    if (core > 0) m.core(centre, new Vector3(...r).multiplyScalar(core), lo, 0.62);
    const count = Math.round((cards * r[0] * r[1]) / all);
    for (let i = 0; i < count; i++) {
      // Even cover over the ellipsoid (golden spiral), slightly ragged.
      const y = 1 - (2 * (i + 0.5)) / count;
      if (y < -0.75) continue;
      const a = i * 2.39996 + rand() * 0.5;
      const s = Math.sqrt(1 - y * y);
      const out = new Vector3(Math.cos(a) * s, y, Math.sin(a) * s);
      const p = out.clone().multiply(new Vector3(...r)).multiplyScalar(0.78 + rand() * 0.26).add(centre);
      const t = Math.min(1, Math.max(0, (p.y - yMin) / (yMax - yMin)));
      color.copy(lo).lerp(hi, t * 0.75 + rand() * 0.25);
      const face = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(1.5).add(out).normalize();
      m.card(p, face, out, size * (0.8 + rand() * 0.45), rand() * 6.28, color, 0.62 + 0.42 * t + rand() * 0.12, rect);
    }
  }
}

export function buildTree(cards = 150, variant = 0): BufferGeometry {
  const m = new PlantMesh();
  const bark = srgb(0x6b5846);
  const lean = variant ? -0.5 : 0.35;
  m.limb([[0, -0.3, 0], [0.05, 0.8, 0.03], [lean * 0.4, 2.0, 0.1], [lean, 3.4, 0]], 0.4, 0.22, bark, 8);
  const crowns: Crown[] = variant
    ? [
        { c: [-0.6, 5.0, 0.1], r: [2.5, 1.5, 2.3] },
        { c: [1.1, 4.5, 0.9], r: [1.8, 1.15, 1.6] },
        { c: [0.3, 5.9, -0.8], r: [1.7, 1.15, 1.7] },
        { c: [-2.1, 4.2, -0.9], r: [1.4, 0.9, 1.4] },
      ]
    : [
        { c: [0.2, 5.4, 0], r: [2.2, 1.8, 2.2] },
        { c: [1.7, 4.6, 0.8], r: [1.6, 1.2, 1.6] },
        { c: [-1.4, 4.7, -0.8], r: [1.75, 1.3, 1.7] },
        { c: [0.4, 6.7, -0.4], r: [1.4, 1.05, 1.4] },
      ];
  for (const { c } of crowns) m.limb([[lean * 0.7, 2.7, 0.05], [(lean + c[0]) * 0.5, (3.2 + c[1]) * 0.5, c[2] * 0.4], [c[0] * 0.92, c[1], c[2] * 0.9]], 0.15, 0.05, bark, 5);
  leafCrown(m, crowns, cards, 1.75, LEAF_UV.broad, srgb(0x4a5a2a), srgb(variant ? 0x8c9150 : 0x7f9043), 17 + variant * 5, 0.66);
  return m.build();
}

export function buildShrub(cards = 34): BufferGeometry {
  const m = new PlantMesh();
  leafCrown(
    m,
    [{ c: [-0.4, 0.42, 0.1], r: [0.75, 0.52, 0.7] }, { c: [0.45, 0.36, -0.15], r: [0.65, 0.44, 0.65] }, { c: [0.05, 0.62, -0.1], r: [0.5, 0.42, 0.5] }],
    cards, 0.78, LEAF_UV.small, srgb(0x55603a), srgb(0x94945c), 41, 0.6,
  );
  return m.build();
}

/** A clump of tall dry grass. */
export function buildTuft(blades = 11): BufferGeometry {
  const m = new PlantMesh();
  const rand = mulberry32(64);
  const lo = srgb(0x55602c);
  const hi = srgb(0xb3a765);
  const mu = 0.5;
  const mv = (LEAF_UV.bark[1] + LEAF_UV.bark[3]) / 2;
  const c = new Color();
  const n = new Vector3();
  const p = new Vector3();
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4;
    const h = 0.55 + rand() * 0.5;
    const lean = 0.12 + rand() * 0.34;
    const w = 0.022;
    const ox = Math.cos(a * 1.7) * 0.1;
    const oz = Math.sin(a * 1.7) * 0.1;
    let prev: number[] = [];
    for (let k = 0; k <= 3; k++) {
      const t = k / 3;
      const out = lean * t * t;
      c.copy(lo).lerp(hi, t);
      const row: number[] = [];
      for (const s of k === 3 ? [0] : [-1, 1]) {
        p.set(ox + Math.cos(a) * out - Math.sin(a) * s * w * (1 - t * 0.7), h * t, oz + Math.sin(a) * out + Math.cos(a) * s * w * (1 - t * 0.7));
        n.set(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize();
        row.push(m.vertex(p, n, c, 0.6 + 0.4 * t, mu, mv, 0.5));
      }
      if (k > 0) {
        m.tri(prev[0], prev[1], row[0]);
        if (row.length > 1) m.tri(prev[1], row[1], row[0]);
      }
      prev = row;
    }
  }
  return m.build();
}

/** A stand of river reeds: arching leaves and stiff stalks with brown heads. */
export function buildReeds(stalks = 18): BufferGeometry {
  const m = new PlantMesh();
  const rand = mulberry32(91);
  const lo = srgb(0x4f5f2a);
  const hi = srgb(0x9aa35a);
  const head = srgb(0x6e4a2c);
  const mu = 0.5;
  const mv = (LEAF_UV.bark[1] + LEAF_UV.bark[3]) / 2;
  const c = new Color();
  const n = new Vector3();
  const p = new Vector3();
  for (let i = 0; i < stalks; i++) {
    const a = i * 2.4 + rand() * 0.5;
    const r = Math.sqrt((i + 0.5) / stalks) * 0.75;
    const ox = Math.cos(a * 1.3) * r;
    const oz = Math.sin(a * 1.3) * r;
    const h = 1.35 + rand() * 0.95;
    const leafy = i % 3 !== 0;
    const lean = leafy ? 0.25 + rand() * 0.55 : 0.05 + rand() * 0.12;
    const w = leafy ? 0.026 : 0.013;
    let prev: number[] = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const out = lean * t * t;
      c.copy(lo).lerp(hi, t * 0.8 + rand() * 0.2);
      const row: number[] = [];
      for (const s of leafy && k === 4 ? [0] : [-1, 1]) {
        const half = s * w * (leafy ? 1 - t * 0.6 : 1);
        p.set(ox + Math.cos(a) * out - Math.sin(a) * half, h * (t - (leafy ? t * t * t * 0.16 : 0)), oz + Math.sin(a) * out + Math.cos(a) * half);
        n.set(Math.cos(a) * 0.5, 0.9, Math.sin(a) * 0.5).normalize();
        row.push(m.vertex(p, n, c, 0.5 + 0.5 * t, mu, mv, 0.5));
      }
      if (k > 0) {
        m.tri(prev[0], prev[1], row[0]);
        if (row.length > 1) m.tri(prev[1], row[1], row[0]);
      }
      prev = row;
    }
    if (!leafy) m.limb([[ox + Math.cos(a) * lean * 0.8, h * 0.94, oz + Math.sin(a) * lean * 0.8], [ox + Math.cos(a) * lean, h * 1.1, oz + Math.sin(a) * lean]], 0.036, 0.03, head, 5);
  }
  return m.build();
}

/** A boulder: a rough ball planed off by a few random cuts. */
export function buildRock(detail: number): BufferGeometry {
  const rand = mulberry32(77);
  const g = mergeVertices(stripped(new IcosahedronGeometry(1, detail)));
  const pos = g.getAttribute('position');
  const cuts = Array.from({ length: 9 }, () => ({
    n: new Vector3(rand() * 2 - 1, rand() * 1.6 - 0.5, rand() * 2 - 1).normalize(),
    d: 0.62 + rand() * 0.26,
  }));
  const v = new Vector3();
  const colors = new Float32Array(pos.count * 3);
  const a = srgb(0x9a8f7f);
  const b = srgb(0x5f574c);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.multiplyScalar(1 + worldNoise.noise(v.x * 1.4 + 3, v.z * 1.4 + v.y * 1.1) * 0.22);
    for (const cut of cuts) {
      const over = v.dot(cut.n) - cut.d;
      if (over > 0) v.addScaledVector(cut.n, -over * 0.92);
    }
    v.multiplyScalar(1 + worldNoise.noise(v.x * 5, v.z * 5 + v.y * 4) * 0.04);
    v.y *= 0.72;
    pos.setXYZ(i, v.x, v.y, v.z);
    c.copy(b).lerp(a, Math.min(1, Math.max(0, 0.45 + v.y * 0.8)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.computeVertexNormals();
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}
