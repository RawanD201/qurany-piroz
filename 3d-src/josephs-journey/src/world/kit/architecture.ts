/**
 * Architectural pieces added into GeoBuilders: walls with door openings and
 * lintels, flat roofs with parapets, columns with bundled-reed ("papyrus")
 * shafts and open capitals, steps, and wooden door leaves. Inspired by the
 * architecture of ancient Egypt as an artistic reconstruction — no specific
 * building is copied.
 */
import { Group, Mesh, type Material } from 'three';
import { GeoBuilder, tint } from './geo';

export interface Opening {
  /** Centre along the wall (m from the wall's start) and width. */
  at: number;
  w: number;
  /** Height of the opening (door 2.3, window...). */
  h: number;
  /** Bottom of the opening (0 for doors). */
  sill?: number;
}

/**
 * A straight wall from (ax, az) to (bx, bz), thickness `th`, height `h`, base
 * at y, with openings (doors/windows) cut as gaps with lintels.
 */
export function wallWithOpenings(b: GeoBuilder, ax: number, az: number, bx: number, bz: number, y: number, h: number, th: number, color: number, openings: readonly Opening[] = []): void {
  const len = Math.hypot(bx - ax, bz - az);
  const dx = (bx - ax) / len;
  const dz = (bz - az) / len;
  // Box local +x runs along the wall.
  const yaw = Math.atan2(-dz, dx);
  const seg = (s0: number, s1: number, y0: number, y1: number) => {
    if (s1 - s0 < 0.01 || y1 - y0 < 0.01) return;
    const m = (s0 + s1) / 2;
    b.box(ax + dx * m, y + (y0 + y1) / 2, az + dz * m, s1 - s0, y1 - y0, th, yaw, color);
  };
  const ops = [...openings].sort((p, q) => p.at - q.at);
  let s = 0;
  for (const o of ops) {
    const o0 = o.at - o.w / 2;
    const o1 = o.at + o.w / 2;
    seg(s, o0, 0, h);
    const sill = o.sill ?? 0;
    seg(o0, o1, 0, sill);
    seg(o0, o1, sill + o.h, h);
    // Lintel stone, slightly proud of the wall.
    const m = (o0 + o1) / 2;
    b.box(ax + dx * m, y + sill + o.h + 0.12, az + dz * m, o.w + 0.5, 0.24, th + 0.08, yaw, tint(color, 0.9));
    s = o1;
  }
  seg(s, len, 0, h);
}

/** Flat roof slab over a rectangle with a low parapet and a cornice. */
export function flatRoof(b: GeoBuilder, x0: number, x1: number, z0: number, z1: number, y: number, color: number, parapet = 0.5): void {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const sx = x1 - x0;
  const sz = z1 - z0;
  b.box(cx, y + 0.12, cz, sx + 0.3, 0.24, sz + 0.3, 0, tint(color, 0.95));
  b.box(cx, y - 0.08, cz, sx + 0.5, 0.16, sz + 0.5, 0, tint(color, 0.85));
  if (parapet > 0) {
    b.box(cx, y + 0.24 + parapet / 2, z0 - 0.1, sx + 0.3, parapet, 0.25, 0, color);
    b.box(cx, y + 0.24 + parapet / 2, z1 + 0.1, sx + 0.3, parapet, 0.25, 0, color);
    b.box(x0 - 0.1, y + 0.24 + parapet / 2, cz, 0.25, parapet, sz + 0.3, 0, color);
    b.box(x1 + 0.1, y + 0.24 + parapet / 2, cz, 0.25, parapet, sz + 0.3, 0, color);
  }
}

/**
 * A column of bundled reeds with an open (bell) capital and an abacus block.
 * `paint` colours the bands under the capital.
 */
export function papyrusColumn(stone: GeoBuilder, x: number, y: number, z: number, h: number, r: number, color: number, paint = 0x2f5a78): void {
  stone.cylinder(x, y + 0.12, z, r * 1.35, r * 1.4, 0.24, 18, tint(color, 0.9));
  const shaftH = h * 0.78;
  // Bundle of eight stems.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    stone.cylinder(x + Math.cos(a) * r * 0.55, y + 0.24 + shaftH / 2, z + Math.sin(a) * r * 0.55, r * 0.42, r * 0.5, shaftH, 8, tint(color, 0.95 + (i % 2) * 0.05));
  }
  // Bands.
  for (let k = 0; k < 3; k++) stone.cylinder(x, y + 0.24 + shaftH - 0.1 - k * 0.14, z, r * 1.08, r * 1.08, 0.08, 18, k === 1 ? paint : tint(0xb8923e));
  // Open capital and abacus.
  stone.lathe(x, y + 0.24 + shaftH, z, [[0.001, 0], [r * 1.0, 0], [r * 1.2, h * 0.06], [r * 1.65, h * 0.15], [r * 1.75, h * 0.18], [0.001, h * 0.18]], 18, tint(color, 1.02));
  stone.box(x, y + 0.24 + shaftH + h * 0.18 + 0.12, z, r * 2.2, 0.24, r * 2.2, 0, tint(color, 0.92));
}

/** A plain square pillar with a simple capital. */
export function pillar(stone: GeoBuilder, x: number, y: number, z: number, h: number, w: number, color: number): void {
  stone.box(x, y + h / 2, z, w, h, w, 0, color);
  stone.box(x, y + h + 0.1, z, w + 0.2, 0.2, w + 0.2, 0, tint(color, 0.9));
  stone.box(x, y + 0.1, z, w + 0.16, 0.2, w + 0.16, 0, tint(color, 0.9));
}

/** Steps rising along local +z up to (x, y, z) (yaw rotates), `n` steps of rise × run. */
export function steps(b: GeoBuilder, x: number, y: number, z: number, width: number, n: number, rise: number, run: number, yaw: number, color: number): void {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  for (let i = 0; i < n; i++) {
    const lz = -(i + 0.5) * run;
    const hgt = rise * (n - i);
    b.box(x + lz * s, y + hgt / 2, z + lz * c, width, hgt, run, yaw, tint(color, 0.95 + (i % 2) * 0.04));
  }
}

/**
 * A wooden door leaf hinged on its left edge: returns a group whose rotation.y
 * opens (0 = closed in the wall plane). Place the group at the hinge point.
 */
export function doorLeaf(width: number, height: number, mat: Material, wallYaw: number): Group {
  const g = new Group();
  const b = new GeoBuilder();
  b.box(width / 2, height / 2, 0, width, height, 0.08, 0, 0x6b4428);
  for (let i = 0; i < 4; i++) b.box(width / 2, 0.3 + i * (height - 0.6) / 3, 0.05, width * 0.96, 0.08, 0.04, 0, 0x5a3820);
  b.box(width * 0.85, height * 0.48, 0.07, 0.05, 0.3, 0.04, 0, 0x2e2018);
  const mesh = new Mesh(b.build()!, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  g.userData.wallYaw = wallYaw;
  return g;
}

