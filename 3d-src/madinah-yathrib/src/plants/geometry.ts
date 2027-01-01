/**
 * Plants and stones, built once and instanced: olives, cypresses, acacias and
 * shrubs made of leaf cards, date palms with feathered fronds, tall dry grass, and boulders. Leaf cards carry the
 * normal of the crown they belong to, so a tree is shaded as one rounded mass
 * instead of as separate flat cards.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  IcosahedronGeometry,
  Vector3,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng } from '../core/noise';
import { worldNoise } from '../core/simplex';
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
  core(c: Vector3, r: Vector3, color: Color, shade: number, detail = 1): void {
    const g = mergeVertices(stripped(new IcosahedronGeometry(1, detail)));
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

interface Crown {
  c: V3;
  r: V3;
}

function leafCrown(m: PlantMesh, crowns: Crown[], cards: number, size: number, rect: readonly number[], lo: Color, hi: Color, seed: number, core: number, detail = 1): void {
  const rand = createRng(seed);
  const all = crowns.reduce((s, c) => s + c.r[0] * c.r[1], 0);
  const yMin = Math.min(...crowns.map((c) => c.c[1] - c.r[1]));
  const yMax = Math.max(...crowns.map((c) => c.c[1] + c.r[1]));
  const color = new Color();
  for (const { c, r } of crowns) {
    const centre = new Vector3(...c);
    if (core > 0) m.core(centre, new Vector3(...r).multiplyScalar(core), lo, 0.62, detail);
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

/** An old olive: a short twisted trunk, a low broad crown of small grey-green leaves. */
export function buildOlive(cards = 120, variant = 0): BufferGeometry {
  const m = new PlantMesh();
  const bark = srgb(0x6e6050);
  const k = variant ? -1 : 1;
  m.limb([[0.12 * k, -0.3, 0], [0.02, 0.5, 0.08 * k], [0.24 * k, 1.1, -0.05], [0.1 * k, 1.7, 0.1]], 0.42, 0.2, bark, 8);
  m.limb([[-0.14 * k, -0.25, 0.06], [-0.2 * k, 0.6, -0.08], [-0.55 * k, 1.25, 0.05]], 0.27, 0.13, bark, 6);
  const crowns: Crown[] = [
    { c: [0.5 * k, 2.75, 0.2], r: [1.5, 0.95, 1.4] },
    { c: [-0.95 * k, 2.4, -0.35], r: [1.25, 0.85, 1.25] },
    { c: [0.1 * k, 2.35, 1.05 * k], r: [1.1, 0.75, 1.0] },
    { c: [0.35 * k, 2.2, -1.05], r: [1.15, 0.7, 0.95] },
    { c: [-0.2, 3.35, -0.1], r: [0.95, 0.6, 0.95] },
  ];
  for (const { c } of crowns) m.limb([[(c[0] > 0 ? 0.12 : -0.3) * k * k, 1.35, 0.02], [c[0] * 0.6, (1.5 + c[1]) * 0.5, c[2] * 0.5], [c[0] * 0.9, c[1], c[2] * 0.9]], 0.12, 0.04, bark, 5);
  leafCrown(m, crowns, cards, cards < 60 ? 1.3 : 0.98, LEAF_UV.small, srgb(0x5c674d), srgb(0xb9bda0), 17 + variant * 5, 0.64);
  return m.build();
}

/** An olive from hundreds of metres away: a stem under two rounded masses of leaves. */
export function buildOliveSpeck(variant = 0): BufferGeometry {
  const m = new PlantMesh();
  const k = variant ? -1 : 1;
  m.limb([[0, -0.3, 0], [0.05 * k, 1.9, 0]], 0.42, 0.22, srgb(0x6e6050), 3);
  const crowns: Crown[] = [
    { c: [0.3 * k, 2.6, 0.3], r: [1.65, 1.1, 1.6] },
    { c: [-0.7 * k, 2.55, -0.5], r: [1.4, 1.0, 1.35] },
  ];
  leafCrown(m, crowns, 9, 1.9, LEAF_UV.small, srgb(0x5c674d), srgb(0xb9bda0), 17 + variant * 5, 0.8, 0);
  return m.build();
}

/** A cypress: one narrow dark flame of foliage. */
export function buildCypress(cards = 110): BufferGeometry {
  const m = new PlantMesh();
  m.limb([[0, -0.3, 0], [0.03, 1.4, 0]], 0.2, 0.15, srgb(0x5d4d3d), 6);
  const crowns: Crown[] = [
    { c: [0, 2.1, 0], r: [0.78, 1.35, 0.78] },
    { c: [0.05, 3.9, 0.04], r: [0.84, 1.6, 0.84] },
    { c: [-0.03, 5.9, 0], r: [0.68, 1.6, 0.68] },
    { c: [0.02, 7.7, 0], r: [0.42, 1.4, 0.42] },
  ];
  leafCrown(m, crowns, cards, cards < 60 ? 1.05 : 0.78, LEAF_UV.small, srgb(0x2f3b28), srgb(0x5b6844), 29, 0.72);
  return m.build();
}

/** An acacia of the dry valleys: bent stems and a thin flat crown. */
export function buildAcacia(cards = 80): BufferGeometry {
  const m = new PlantMesh();
  const bark = srgb(0x5d4c3b);
  m.limb([[0, -0.3, 0], [0.1, 0.7, 0.05], [0.45, 1.6, 0.15], [0.8, 2.5, 0.1]], 0.19, 0.09, bark, 7);
  m.limb([[0.05, 0.4, 0], [-0.3, 1.2, -0.1], [-0.85, 2.3, -0.35]], 0.13, 0.06, bark, 6);
  const crowns: Crown[] = [
    { c: [0.9, 2.75, 0.2], r: [1.75, 0.34, 1.6] },
    { c: [-1.05, 2.5, -0.5], r: [1.45, 0.3, 1.35] },
    { c: [0.1, 3.05, -0.75], r: [1.25, 0.26, 1.2] },
  ];
  for (const { c } of crowns) for (const s of [-1, 1]) m.limb([[c[0] * 0.55, 1.9, c[2] * 0.4], [c[0] + s * 0.7, c[1] - 0.05, c[2] + s * 0.5]], 0.05, 0.02, bark, 4);
  leafCrown(m, crowns, cards, cards < 50 ? 1.1 : 0.82, LEAF_UV.small, srgb(0x5b5c3a), srgb(0x97935f), 53, 0);
  return m.build();
}

/** A low bush of dry land: wiry stems from one root, and many small sprigs with light between them. */
export function buildShrub(cards = 140, size = 0.44): BufferGeometry {
  const m = new PlantMesh();
  const rand = createRng(97);
  const wood = srgb(0x6e6250);
  for (let i = 0; i < 9 && cards > 60; i++) {
    const a = i * 2.39996 + rand() * 0.5;
    const d = 0.3 + rand() * 0.55;
    const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
    m.limb([[0, -0.1, 0], [x * 0.45, 0.2, z * 0.45], [x, 0.42 + rand() * 0.3, z]], 0.022, 0.008, wood, 4);
  }
  leafCrown(
    m,
    [{ c: [-0.4, 0.42, 0.1], r: [0.72, 0.5, 0.66] }, { c: [0.45, 0.36, -0.15], r: [0.62, 0.42, 0.62] }, { c: [0.05, 0.62, -0.1], r: [0.5, 0.42, 0.5] }, { c: [0.1, 0.34, 0.5], r: [0.44, 0.34, 0.4] }, { c: [0, 0.34, 0.05], r: [0.62, 0.34, 0.5] }],
    // No solid inside: it showed as a dark ball between the sprigs.
    cards, size, LEAF_UV.small, srgb(0x7f8362), srgb(0xb9b490), 41, 0, 1,
  );
  return m.build();
}

/** A clump of tall dry grass. */
export function buildTuft(blades = 11): BufferGeometry {
  const m = new PlantMesh();
  const rand = createRng(64);
  const lo = srgb(0x77704f);
  const hi = srgb(0xaba28a);
  const mu = 0.5;
  const mv = (LEAF_UV.bark[1] + LEAF_UV.bark[3]) / 2;
  const c = new Color();
  const n = new Vector3();
  const p = new Vector3();
  for (let i = 0; i < blades; i++) {
    const a = i * 2.4;
    const h = 0.26 + Math.pow(rand(), 1.6) * 0.72;
    const lean = 0.1 + rand() * 0.42;
    const w = 0.012 + rand() * 0.008;
    const off = 0.03 + rand() * 0.17;
    const ox = Math.cos(a * 1.7) * off;
    const oz = Math.sin(a * 1.7) * off;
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

/** A boulder: a rough ball planed off by a few random cuts. */
export function buildRock(detail: number): BufferGeometry {
  const rand = createRng(77);
  const g = mergeVertices(stripped(new IcosahedronGeometry(1, detail)));
  const pos = g.getAttribute('position');
  const cuts = Array.from({ length: 9 }, () => ({
    n: new Vector3(rand() * 2 - 1, rand() * 1.6 - 0.5, rand() * 2 - 1).normalize(),
    d: 0.62 + rand() * 0.26,
  }));
  const v = new Vector3();
  const colors = new Float32Array(pos.count * 3);
  const a = srgb(0xa38d70);
  const b = srgb(0x65543f);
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

/**
 * A date palm: a trunk armoured with the stumps of old leaves, and a crown of stiff, grey-green
 * fronds that rise, arch and droop. `simple`: for the far side of a garden.
 */
export function buildPalm(fronds = 30, simple = false): BufferGeometry {
  const m = new PlantMesh();
  const rand = createRng(88);
  const H = 9;
  const bark = srgb(0x8a7965);
  const pts: V3[] = [];
  const rows = simple ? 5 : 20;
  const bend = (t: number): number => Math.pow(t, 2) * 1.1;
  for (let i = 0; i <= rows; i++) pts.push([bend(i / rows), (i / rows) * H, 0]);
  m.limb(pts, 0.3, 0.2, bark, simple ? 5 : 13);
  const top = new Vector3(bend(1), H, 0);
  // Under the crown the stumps of leaves cut in the last years still stand out.
  for (let i = 0; i < (simple ? 0 : 26); i++) {
    const a = i * 2.39996;
    const y = H - 0.1 - i * 0.045;
    const x = bend(y / H);
    const r = 0.17;
    const out = 0.17 + rand() * 0.1;
    m.limb([[x + Math.cos(a) * r, y, Math.sin(a) * r], [x + Math.cos(a) * (r + out), y + 0.16 + rand() * 0.1, Math.sin(a) * (r + out)]], 0.07, 0.035, bark, 4);
  }

  const [u0, v0, u1, v1] = LEAF_UV.frond;
  const green = srgb(0x6a745c);
  const young = srgb(0x7f8768);
  const old = srgb(0x8f7d5c);
  const color = new Color();
  const frond = (yaw: number, lift: number, len: number, droop: number, c: Color, shade: number): void => {
    const seg = simple ? 4 : 7;
    const dir = new Vector3(Math.cos(yaw), 0, Math.sin(yaw));
    const side = new Vector3(-dir.z, 0, dir.x);
    const p = new Vector3();
    const n = new Vector3();
    const up = new Vector3();
    const spine: Vector3[] = [];
    const turns: number[] = [];
    // Follow the rib: stiff where it starts, bending more and more toward its tip.
    let ang = lift;
    p.copy(top).addScaledVector(dir, 0.12);
    for (let i = 0; i <= seg; i++) {
      spine.push(p.clone());
      turns.push(ang);
      p.addScaledVector(dir, (Math.cos(ang) * len) / seg);
      p.y += (Math.sin(ang) * len) / seg;
      ang -= (droop / seg) * (0.35 + (1.3 * i) / seg);
    }
    const half = simple ? 0.6 : 0.47;
    let prev: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const row: number[] = [];
      // Square to the rib, so that the two rows of leaflets make a V along all of it.
      up.set(-dir.x * Math.sin(turns[i]), Math.cos(turns[i]), -dir.z * Math.sin(turns[i]));
      for (const s of [-1, 0, 1]) {
        const q = spine[i].clone().addScaledVector(side, s * half).addScaledVector(up, Math.abs(s) * 0.26 * (1 - t * 0.9));
        n.copy(up).addScaledVector(side, s * -0.45).addScaledVector(dir, 0.15 * t);
        n.y += 0.5;
        row.push(m.vertex(q, n.normalize(), c, shade * (0.56 + 0.48 * t), u0 + t * (u1 - u0), v0 + (s * 0.5 + 0.5) * (v1 - v0), 1));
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
    color.copy(young).lerp(green, Math.min(1, tier * 1.8 + rand() * 0.3));
    frond(i * 2.39996 + rand() * 0.3, 1.36 - tier * 1.55 + (rand() - 0.5) * 0.16, 3.2 + rand() * 1.0 - (tier < 0.12 ? 0.9 : 0), 0.9 + tier * 0.7 + rand() * 0.5, color, 0.8 + rand() * 0.3);
  }
  // A few dead ones hang close against the trunk.
  for (let i = 0; i < Math.round(fronds * 0.14); i++) frond(i * 2.39996 + 1, -1.05 - rand() * 0.25, 1.9 + rand() * 0.7, 0.35, old, 0.55 + rand() * 0.2);
  // Date clusters under the crown, each on a bowed stalk.
  const dates = srgb(0x7c4a24);
  for (let i = 0; i < (simple ? 0 : 5); i++) {
    const a = i * 1.35 + 0.4;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    m.limb([[top.x + dx * 0.15, H, dz * 0.15], [top.x + dx * 0.5, H + 0.12, dz * 0.5], [top.x + dx * 0.66, H - 0.3, dz * 0.66]], 0.022, 0.014, srgb(0xb08a46), 4);
    for (let k = 0; k < 3; k++) m.core(new Vector3(top.x + dx * 0.66 + (rand() - 0.5) * 0.16, H - 0.45 - k * 0.16, dz * 0.66 + (rand() - 0.5) * 0.16), new Vector3(0.13 - k * 0.02, 0.15, 0.13 - k * 0.02), dates, 0.8 + rand() * 0.3);
  }
  return m.build();
}

/** A palm across a garden or two: leafy cards bent once, on a thin trunk. */
export function buildPalmMid(): BufferGeometry {
  const m = new PlantMesh();
  const rand = createRng(88);
  m.limb([[0, 0, 0], [0.28, 4.5, 0], [1.1, 9, 0]], 0.33, 0.22, srgb(0x7d6a55), 4);
  const [u0, v0, u1, v1] = LEAF_UV.frond;
  const green = srgb(0x616f4b);
  const n = new Vector3();
  for (let i = 0; i < 13; i++) {
    const yaw = i * 2.39996 + rand() * 0.2;
    const lift = 1.2 - (i / 13) * 1.75;
    const len = 3.7 + rand() * 0.8;
    const [dx, dz] = [Math.cos(yaw), Math.sin(yaw)];
    const shade = 0.85 + rand() * 0.3;
    const mid = [Math.cos(lift) * len * 0.5, Math.sin(lift) * len * 0.5];
    const end = [mid[0] + Math.cos(lift - 1) * len * 0.5, mid[1] + Math.sin(lift - 1) * len * 0.5];
    const row = ([r, y]: readonly number[], t: number): [number, number] => {
      const at = (s: number): number => m.vertex(new Vector3(1.1 + dx * r - dz * s * 0.72, 9 + y, dz * r + dx * s * 0.72), n.set(dx * 0.3 * t, 1, dz * 0.3 * t).normalize(), green, shade * (0.62 + 0.42 * t), u0 + t * (u1 - u0), s < 0 ? v0 : v1, 1);
      return [at(-1), at(1)];
    };
    const [a, b, c] = [row([0.1, 0], 0), row(mid, 0.5), row(end, 1)];
    for (const [p, q] of [[a, b], [b, c]]) {
      m.tri(p[0], p[1], q[0]);
      m.tri(p[1], q[1], q[0]);
    }
  }
  return m.build();
}

/** A palm a few pixels high: a trunk and a star of bent blades. */
export function buildPalmSpeck(): BufferGeometry {
  const m = new PlantMesh();
  m.limb([[0, 0, 0], [0.4, 5, 0], [1.1, 9, 0]], 0.36, 0.24, srgb(0x7d6a55), 3);
  const green = srgb(0x556244);
  const [mu, mv] = [(LEAF_UV.bark[0] + LEAF_UV.bark[2]) / 2, (LEAF_UV.bark[1] + LEAF_UV.bark[3]) / 2];
  const n = new Vector3();
  const at = (r: number, y: number, a: number, shade: number): number => {
    const p = new Vector3(1.1 + Math.cos(a) * r, 9 + y, Math.sin(a) * r);
    return m.vertex(p, n.set(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(), green, shade, mu, mv, 0.5);
  };
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996;
    const lift = i % 3 === 0 ? 1.5 : i % 3 === 1 ? 0.7 : -0.2;
    const root = at(0, 0.1, a, 0.6);
    const [l, r] = [at(2.1, lift, a - 0.24, 0.95), at(2.1, lift, a + 0.24, 0.95)];
    const tip = at(3.6, lift - 1.3, a, 1.1);
    m.tri(root, r, l);
    m.tri(l, r, tip);
  }
  return m.build();
}
