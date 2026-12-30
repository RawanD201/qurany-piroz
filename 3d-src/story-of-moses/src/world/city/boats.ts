/** River boats: a planked cargo boat with a square linen sail, and a skiff of bundled reeds. ARTISTIC. */
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, jar, paint, pole, sack } from '../../build/kit';
import type { Obstacle } from '../../controls/solid/solids';

const hex = (h: number): Color => new Color().setHex(h);
const PLANK = hex(0x8a6844);
const DARK = hex(0x5b422c);
const REED = hex(0xa58c52);
const ROPE = hex(0x9a8560);
const LINEN = hex(0xd6cab0);

export interface BoatShape {
  length: number;
  beam: number;
  /** Depth of the hull amidships, height of the ends above the water, and how much lies under water. */
  depth: number;
  rise: number;
  draft: number;
}

export const CARGO: BoatShape = { length: 15, beam: 4.4, depth: 1.5, rise: 2.5, draft: 0.62 };
export const SKIFF: BoatShape = { length: 5.6, beam: 1.15, depth: 0.42, rise: 0.95, draft: 0.13 };

/** Height of the rim along the boat (t: −1 stern .. 1 bow). */
const rim = (s: BoatShape, t: number): number => s.depth - s.draft + (s.rise - s.depth + s.draft) * Math.abs(t) ** 2.6;
const width = (s: BoatShape, t: number): number => (s.beam / 2) * Math.max(0.02, 1 - Math.abs(t) ** 2.4);
const keel = (s: BoatShape, t: number): number => -s.draft + (s.rise * 0.86 + s.draft) * Math.abs(t) ** 3.4;

function hull(s: BoatShape, color: Color, detail: number): BufferGeometry {
  const nu = Math.round(26 * detail);
  const nv = Math.round(12 * detail);
  const pos: number[] = [];
  const idx: number[] = [];
  const thick = s === SKIFF ? 0.1 : 0.07;
  // Outside from rim to rim, then the inside back again.
  for (const inner of [0, 1]) {
    for (let i = 0; i <= nu; i++) {
      const t = -1 + (2 * i) / nu;
      const w = width(s, t) - inner * Math.min(thick, width(s, t) * 0.5);
      const top = rim(s, t);
      const low = keel(s, t) + inner * thick;
      for (let j = 0; j <= nv; j++) {
        const a = (j / nv) * Math.PI;
        pos.push(-Math.cos(a) * w, top - (top - low) * Math.sin(a) ** 0.75, (t * s.length) / 2);
      }
    }
  }
  const row = nv + 1;
  const half = (nu + 1) * row;
  for (const inner of [0, 1]) {
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const a = inner * half + i * row + j;
        if (inner) idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
        else idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
      }
    }
  }
  for (const j of [0, nv]) {
    for (let i = 0; i < nu; i++) {
      const [a, b] = [i * row + j, (i + 1) * row + j];
      if (j) idx.push(a, a + half, b, b, a + half, b + half);
      else idx.push(a, b, a + half, b, b + half, a + half);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return paint(g, color);
}

function sail(y0: number, y1: number, half: number, z: number, belly: number, detail: number): BufferGeometry {
  const nu = Math.round(16 * detail);
  const nv = Math.round(12 * detail);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const [u, v] = [(i / nu) * 2 - 1, j / nv];
      const w = half * (1 - 0.08 * v);
      const full = (1 - u * u) * Math.sin(Math.PI * (0.12 + v * 0.8));
      pos.push(u * w, y0 + (y1 - y0) * v - 0.12 * (1 - u * u) * (1 - v), z + belly * full);
      if (i < nu && j < nv) {
        const a = j * (nu + 1) + i;
        idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return paint(g, LINEN);
}

function join(list: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(list);
  for (const x of list) x.dispose();
  if (!g) throw new Error('boat geometry merge failed');
  return g;
}

/** The dark of the hull mirrored in the water about it, and the thin line of foam where the two meet. Lies at y = 0. */
export function waterline(s: BoatShape): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const n = 72;
  const bands: readonly (readonly [number, number, number])[] = [[-0.1, 0.6, 0.34], [0.05, 0.6, 0.26], [0.2, 0.03, 0.6], [0.7, 0.035, 0.36], [1.9, 0.05, 0]];
  for (let i = 0; i <= n; i++) {
    // Up along one side and down along the other.
    const u = (i / n) * 2;
    const side = u < 1 ? 1 : -1;
    const t = Math.sin(((u < 1 ? u : 2 - u) - 0.5) * Math.PI) * 0.79;
    const w = i % (n / 2) === 0 ? 0 : width(s, t) * 0.93;
    const lean = Math.sign(t) * Math.abs(t / 0.79) ** 5;
    const across = Math.sqrt(1 - lean * lean);
    for (const [out, grey, alpha] of bands) {
      pos.push(side * (w + across * out), 0, (t * s.length) / 2 + lean * out);
      // The foam comes and goes along the hull.
      col.push(grey * 0.92, grey, grey * 1.02, grey > 0.5 ? alpha * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.83) * Math.cos(i * 0.31))) : alpha);
    }
  }
  const m = bands.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) {
    const k = i * m + j;
    idx.push(k, k + 1, k + m, k + 1, k + m + 1, k + m);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  return g;
}

/** Forward is +z, the water lies at y = 0. */
export function cargoBoat(sailing: boolean, detail: number): { wood: BufferGeometry; cloth: BufferGeometry } {
  const s = CARGO;
  const wood: BufferGeometry[] = [hull(s, PLANK, detail)];
  const cloth: BufferGeometry[] = [];
  const deck = s.depth - s.draft - 0.42;
  for (let i = 0; i < 19; i++) {
    const t = -0.72 + (i / 18) * 1.44;
    wood.push(box(width(s, t) * 1.86, 0.05, 0.54, 0, deck + Math.max(0, rim(s, t) - rim(s, 0)) * 0.7, (t * s.length) / 2, 0, PLANK.clone().multiplyScalar(0.78 + ((i * 37) % 10) * 0.035)));
  }
  // Wales along the rim.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const [a, b] = [-0.96 + i * 0.096, -0.96 + (i + 1) * 0.096];
      wood.push(pole([side * width(s, a), rim(s, a), (a * s.length) / 2], [side * width(s, b), rim(s, b), (b * s.length) / 2], 0.075, 0.075, DARK, 6));
    }
  }
  const mz = 1.1;
  wood.push(pole([0, 0, mz], [0, 9.6, mz - 0.1], 0.15, 0.085, DARK, 9));
  for (const [x, z] of [[1.9, -1.6], [-1.9, -1.6], [0, 6.9], [0, -6.8]]) wood.push(pole([x, rim(s, (z * 2) / s.length), z], [0, 9.3, mz - 0.1], 0.02, 0.02, ROPE, 4));
  if (sailing) {
    wood.push(pole([-4.1, 9.0, mz + 0.18], [4.1, 9.0, mz + 0.18], 0.09, 0.07, DARK, 7), pole([-4.3, 2.35, mz + 0.18], [4.3, 2.35, mz + 0.18], 0.08, 0.07, DARK, 7));
    cloth.push(sail(2.4, 8.95, 4.15, mz + 0.25, 1.15, detail));
  } else {
    // Yard lowered and the sail rolled along it.
    wood.push(pole([-4.1, 2.6, mz + 0.2], [4.1, 2.75, mz + 0.2], 0.09, 0.07, DARK, 7));
    cloth.push(paint(new CylinderGeometry(0.23, 0.2, 7.8, 9, 10).rotateZ(Math.PI / 2).translate(0, 2.92, mz + 0.22), LINEN.clone().multiplyScalar(0.86)));
  }
  // A cabin of matting, the cargo, and two steering oars.
  cloth.push(box(2.3, 1.45, 2.8, 0, deck + 0.05, -3.4, 0, REED));
  wood.push(box(2.5, 0.1, 3.0, 0, deck + 1.5, -3.4, 0, DARK));
  for (let i = 0; i < 6; i++) wood.push(i % 2 ? sack(-1 + (i % 3) * 0.95, deck + 0.05, 3.2 + Math.floor(i / 3) * 0.9, 1, LINEN.clone().multiplyScalar(0.75)) : jar(i, -1 + (i % 3) * 0.95, deck + 0.05, 3.2 + Math.floor(i / 3) * 0.9, 0.95, i, hex(0xa8764e), 10));
  for (const side of [-1, 1]) {
    wood.push(pole([side * 1.1, 2.7, -5.6], [side * 1.75, -0.5, -7.7], 0.055, 0.05, DARK, 6));
    wood.push(box(0.06, 0.9, 0.42, side * 1.71, -0.85, -7.52, 0, DARK));
  }
  return { wood: join(wood), cloth: join(cloth) };
}

/** What one cannot walk or look through on a cargo boat: its sides, the mast, the yard, the cabin and the cargo; the deck between them is free. */
export function boatRoom(sailing: boolean): Obstacle[] {
  const s = CARGO;
  const deck = s.depth - s.draft - 0.42;
  const out: Obstacle[] = [{ kind: 'box', x: 0, z: 0, halfX: s.beam / 2 - 0.5, halfZ: s.length * 0.36, yaw: 0, from: -s.draft, top: deck }];
  for (let i = 0; i < 16; i++) {
    const t = -0.94 + (i / 15) * 1.88;
    for (const side of [-1, 1]) out.push({ kind: 'box', x: side * (width(s, t) - 0.06), z: (t * s.length) / 2, halfX: 0.12, halfZ: s.length / 32 + 0.1, yaw: 0, from: keel(s, t), top: rim(s, t) + 0.08 });
  }
  out.push({ kind: 'circle', x: 0, z: 1.08, r: 0.15, from: deck, top: 9.6 });
  out.push(sailing ? { kind: 'box', x: 0, z: 1.8, halfX: 4.3, halfZ: 0.7, yaw: 0, from: 2.2, top: 9.1 } : { kind: 'box', x: 0, z: 1.31, halfX: 4.1, halfZ: 0.24, yaw: 0, from: 2.45, top: 3.16 });
  out.push({ kind: 'box', x: 0, z: -3.4, halfX: 1.25, halfZ: 1.5, yaw: 0, from: deck, top: deck + 1.6 });
  out.push({ kind: 'box', x: -0.05, z: 3.65, halfX: 1.3, halfZ: 0.8, yaw: 0, from: deck, top: deck + 0.8 });
  return out;
}

export function reedSkiff(detail: number): BufferGeometry {
  const s = SKIFF;
  const list = [hull(s, REED, detail)];
  // Bands of rope around the bundles.
  for (let i = -3; i <= 3; i++) {
    const t = i * 0.24;
    const w = width(s, t) + 0.015;
    list.push(pole([-w, rim(s, t) + 0.015, (t * s.length) / 2], [w, rim(s, t) + 0.015, (t * s.length) / 2], 0.025, 0.025, ROPE, 5));
  }
  return join(list);
}
