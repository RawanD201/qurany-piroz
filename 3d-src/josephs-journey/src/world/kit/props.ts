/**
 * Small objects, added into GeoBuilders (merged per material by each stage):
 * pottery, baskets and sacks, rugs and cushions, couches and tables, oil lamps
 * and braziers, the shirt, saddlebags, coins, the cup, knives and fruit, grain
 * measures and sheaves, bread and grapes. All are artistic reconstructions.
 * Builders place the object standing on y (ground height) at (x, z), rotated by yaw.
 */
import { BufferAttribute, BufferGeometry, IcosahedronGeometry, TorusGeometry, type Color } from 'three';
import { turned } from './turned';
import type { GeoBuilder} from './geo';
import { tint } from './geo';
import { mulberry32 } from '../../core/math';

const lathePts = (pts: ReadonlyArray<readonly [number, number]>) => pts;

/** A clay jar (storage or water). */
export function jar(b: GeoBuilder, x: number, y: number, z: number, s = 1, color = 0xa8653f): void {
  b.lathe(x, y, z, [[0.001, 0], [0.12 * s, 0.0], [0.2 * s, 0.18 * s], [0.18 * s, 0.42 * s], [0.09 * s, 0.52 * s], [0.1 * s, 0.58 * s], [0.085 * s, 0.6 * s], [0.07 * s, 0.57 * s], [0.06 * s, 0.5 * s], [0.001, 0.46 * s]], 16, color);
}

/** A low wide bowl. */
export function bowl(b: GeoBuilder, x: number, y: number, z: number, r = 0.18, color = 0x9a6a44): void {
  b.lathe(x, y, z, [[0.001, 0], [r * 0.5, 0], [r, r * 0.45], [r * 1.02, r * 0.5], [r * 0.95, r * 0.5], [r * 0.46, r * 0.09], [0.001, r * 0.07]], 18, color);
}

/** A grain sack. */
export function sack(b: GeoBuilder, x: number, y: number, z: number, yaw: number, s = 1, color = 0xb59c72): void {
  const g = new IcosahedronGeometry(0.3 * s, 1);
  g.scale(1, 1.25, 0.85);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.15 * s) p.setY(i, -0.15 * s - (p.getY(i) + 0.15 * s) * 0.3);
  g.computeVertexNormals();
  g.rotateY(yaw);
  g.translate(x, y + 0.33 * s, z);
  b.add(g, color);
  b.cylinder(x, y + 0.72 * s, z, 0.05 * s, 0.09 * s, 0.12 * s, 6, tint(color, 0.85));
}

/** A woven basket (optionally heaped with bread or grain). */
export function basket(b: GeoBuilder, x: number, y: number, z: number, r = 0.28, fill?: number): void {
  b.lathe(x, y, z, [[0.001, 0], [r * 0.75, 0], [r, r * 0.55], [r * 1.05, r * 0.62], [r * 0.98, r * 0.62], [r * 0.7, r * 0.1], [0.001, r * 0.08]], 18, 0x9a7a4a);
  if (fill !== undefined) {
    const g = new IcosahedronGeometry(r * 0.95, 1);
    g.scale(1, 0.35, 1);
    g.translate(x, y + r * 0.6, z);
    b.add(g, fill);
  }
}

/** A flat rug. */
export function rug(b: GeoBuilder, x: number, y: number, z: number, w: number, d: number, yaw: number, color: number, border = 0x3a2a22): void {
  b.box(x, y + 0.012, z, w, 0.02, d, yaw, color);
  b.box(x, y + 0.008, z, w + 0.12, 0.012, d + 0.12, yaw, border);
}

export function cushion(b: GeoBuilder, x: number, y: number, z: number, yaw: number, color: number | Color, s = 1): void {
  const g = new IcosahedronGeometry(0.3 * s, 1);
  g.scale(1.25, 0.32, 0.8);
  g.rotateY(yaw);
  g.translate(x, y + 0.1 * s, z);
  b.add(g, color);
}

/** A cushioned couch (12:31 "a cushioned couch"): a wooden frame with a mattress and bolsters. */
export function couch(b: GeoBuilder, wood: GeoBuilder, x: number, y: number, z: number, len: number, yaw: number, cloth: number): void {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const at = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (const [lx, lz] of [[-len / 2 + 0.1, -0.35], [len / 2 - 0.1, -0.35], [-len / 2 + 0.1, 0.35], [len / 2 - 0.1, 0.35]] as const) {
    const [px, pz] = at(lx, lz);
    wood.cylinder(px, y + 0.17, pz, 0.04, 0.035, 0.34, 6, 0x5a3a24);
  }
  wood.box(x, y + 0.36, z, len, 0.06, 0.82, yaw, 0x6b4a2e);
  b.box(x, y + 0.45, z, len - 0.05, 0.14, 0.78, yaw, cloth);
  for (const lx of [-len / 2 + 0.25, len / 2 - 0.25]) {
    const [px, pz] = at(lx, -0.28);
    cushion(b, px, y + 0.5, pz, yaw, tint(cloth, 0.8), 0.7);
  }
}

/** A low table (round top on three legs). */
export function lowTable(wood: GeoBuilder, x: number, y: number, z: number, r = 0.4, h = 0.42): void {
  wood.cylinder(x, y + h, z, r, r, 0.05, 14, 0x6b4a2e);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    wood.cylinder(x + Math.cos(a) * r * 0.6, y + h / 2, z + Math.sin(a) * r * 0.6, 0.025, 0.025, h, 5, 0x5a3a24);
  }
}

/** Fruit in a bowl (an artistic detail of the banquet). */
export function fruitBowl(b: GeoBuilder, x: number, y: number, z: number, seed: number): void {
  bowl(b, x, y, z, 0.17, 0xb08a5a);
  const rand = mulberry32(seed);
  for (let i = 0; i < 5; i++) {
    const a = rand() * 6.28;
    const r = rand() * 0.09;
    const g = new IcosahedronGeometry(0.045, 1);
    g.translate(x + Math.cos(a) * r, y + 0.08 + rand() * 0.04, z + Math.sin(a) * r);
    b.add(g, [0xd9a03a, 0xc8b040, 0xa3402a, 0xe0b850][i % 4]);
  }
}

/** A knife lying flat (12:31). */
export function knife(b: GeoBuilder, x: number, y: number, z: number, yaw: number): void {
  b.box(x, y + 0.008, z, 0.03, 0.008, 0.16, yaw, 0xb8b8b0);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  b.box(x - 0.12 * s, y + 0.012, z - 0.12 * c, 0.035, 0.02, 0.09, yaw, 0x4a3022);
}

/** An oil lamp (the flame is added separately). Returns the flame position. */
export function oilLamp(b: GeoBuilder, x: number, y: number, z: number, yaw = 0): [number, number, number] {
  const g = new IcosahedronGeometry(0.07, 1);
  g.scale(1.3, 0.45, 0.9);
  g.rotateY(yaw);
  g.translate(x, y + 0.03, z);
  b.add(g, 0xa8653f);
  return [x + Math.sin(yaw) * 0.08, y + 0.09, z + Math.cos(yaw) * 0.08];
}

/** A lamp stand of wood with a lamp on top. Returns the flame position. */
export function lampStand(wood: GeoBuilder, clay: GeoBuilder, x: number, y: number, z: number, h = 1.3): [number, number, number] {
  wood.cylinder(x, y + h / 2, z, 0.03, 0.05, h, 6, 0x5a3a24);
  wood.cylinder(x, y + 0.02, z, 0.16, 0.18, 0.04, 8, 0x5a3a24);
  wood.cylinder(x, y + h, z, 0.1, 0.06, 0.04, 8, 0x5a3a24);
  return oilLamp(clay, x, y + h + 0.02, z);
}

/** A brazier on a stand. Returns the flame position. */
export function brazier(stone: GeoBuilder, x: number, y: number, z: number): [number, number, number] {
  stone.lathe(x, y, z, [[0.001, 0], [0.22, 0], [0.12, 0.08], [0.1, 0.7], [0.3, 0.86], [0.34, 0.96], [0.001, 0.92]], 10, 0x6a5a48);
  return [x, y + 1.05, z];
}

/**
 * A shirt (tunic) as a cloth panel lying on the ground, slightly crumpled.
 * `stain` darkens a patch (12:18 "false blood": only a faint dark stain).
 */
export function shirt(x: number, y: number, z: number, yaw: number, color: number, stain = 0): BufferGeometry {
  const nx = 10;
  const nz = 12;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const base = tint(color);
  const dark = tint(0x3a1e18);
  const rand = mulberry32(Math.floor(x * 13 + z * 7));
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx - 0.5;
      const v = j / nz - 0.5;
      // A T-shaped tunic: sleeves near the top.
      const sleeve = v < -0.18 ? 1 : 0;
      const w = sleeve ? 0.95 : 0.55;
      const lx = u * w;
      const lz = v * 0.95;
      const h = 0.01 + Math.abs(Math.sin(u * 9 + v * 7)) * 0.025 + rand() * 0.008;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      pos.push(x + lx * c + lz * s, y + h, z - lx * s + lz * c);
      const k = stain * Math.max(0, 1 - Math.hypot(u - 0.08, v - 0.05) / 0.28) * 0.75;
      col.push(base.r + (dark.r - base.r) * k, base.g + (dark.g - base.g) * k, base.b + (dark.b - base.b) * k);
    }
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A pair of saddlebags lying on the ground. */
export function saddlebags(b: GeoBuilder, x: number, y: number, z: number, yaw: number, color = 0x7a3e2a): void {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  for (const side of [-1, 1]) {
    const g = new IcosahedronGeometry(0.3, 1);
    g.scale(1.1, 0.7, 0.75);
    g.translate(x + side * 0.36 * c, y + 0.22, z - side * 0.36 * s);
    b.add(g, tint(color, side > 0 ? 1 : 0.85));
  }
  b.box(x, y + 0.42, z, 0.5, 0.05, 0.4, yaw, 0x5a3a24);
}

/** A few silver coins in a small heap. */
export function coins(b: GeoBuilder, x: number, y: number, z: number): void {
  const rand = mulberry32(91);
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28;
    const r = rand() * 0.06;
    b.cylinder(x + Math.cos(a) * r, y + 0.006 + i * 0.004, z + Math.sin(a) * r, 0.018, 0.018, 0.004, 10, 0xc9ccd1, 0, (rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3);
  }
}

/** The king's drinking cup (12:70, 12:72): an artistic shape — a footed goblet. */
export function cupGeometry(): BufferGeometry {
  const g = turned(lathePts([[0.001, 0], [0.05, 0], [0.04, 0.012], [0.012, 0.03], [0.012, 0.08], [0.045, 0.1], [0.06, 0.15], [0.058, 0.155]]), 18);
  g.computeVertexNormals();
  return g;
}

/** A grain measure (a wide wooden vessel). */
export function measureVessel(wood: GeoBuilder, x: number, y: number, z: number, s = 1): void {
  wood.lathe(x, y, z, [[0.001, 0], [0.24 * s, 0], [0.26 * s, 0.3 * s], [0.28 * s, 0.34 * s], [0.25 * s, 0.34 * s], [0.23 * s, 0.05 * s], [0.001, 0.05 * s]], 14, 0x7a5434);
  const g = new IcosahedronGeometry(0.24 * s, 1);
  g.scale(1, 0.3, 1);
  g.translate(x, y + 0.33 * s, z);
  wood.add(g, 0xc9a85e);
}

/** A heap of grain. */
export function grainHeap(b: GeoBuilder, x: number, y: number, z: number, r: number, h: number): void {
  b.lathe(x, y, z, [[0.001, h], [r * 0.3, h * 0.92], [r * 0.7, h * 0.55], [r, 0.04], [r * 1.02, 0], [0.001, 0]], 18, 0xc9a85e);
}

/** A sheaf of grain standing on its butt. */
export function sheaf(b: GeoBuilder, x: number, y: number, z: number, s = 1): void {
  b.cylinder(x, y + 0.45 * s, z, 0.14 * s, 0.11 * s, 0.9 * s, 8, 0xb89a52);
  b.cylinder(x, y + 0.5 * s, z, 0.125 * s, 0.125 * s, 0.06 * s, 8, 0x8a6e3a);
  const g = new IcosahedronGeometry(0.2 * s, 1);
  g.scale(1, 0.8, 1);
  g.translate(x, y + 1.0 * s, z);
  b.add(g, 0xd0b060);
}

/** A cluster of grapes. */
export function grapes(b: GeoBuilder, x: number, y: number, z: number, color = 0x4a2a4a): void {
  const rand = mulberry32(Math.floor(x * 31 + z * 17 + 5));
  for (let i = 0; i < 14; i++) {
    const t = i / 14;
    const g = new IcosahedronGeometry(0.035, 1);
    g.translate(x + (rand() - 0.5) * 0.12 * (1 - t), y - t * 0.22, z + (rand() - 0.5) * 0.12 * (1 - t));
    b.add(g, tint(color, 0.85 + rand() * 0.3));
  }
}

/** A loaf of bread. */
export function loaf(b: GeoBuilder, x: number, y: number, z: number, s = 1): void {
  const g = new IcosahedronGeometry(0.08 * s, 1);
  g.scale(1.3, 0.55, 1.0);
  g.translate(x, y + 0.04 * s, z);
  b.add(g, 0xb0783e);
}

/** A ring (torus) laid flat, e.g. the rim of a well bucket or a collar. */
export function ring(b: GeoBuilder, x: number, y: number, z: number, r: number, tube: number, color: number): void {
  const g = new TorusGeometry(r, tube, 6, 20);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  b.add(g, color);
}
