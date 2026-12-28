// What stands and lies in the covered halls: the prayer carpets and the shelves of copies of the
// Quran. Real halls are furnished like this, but where each carpet and shelf lies changes from season
// to season: these places are chosen for the model. (The Zamzam coolers are in journey-places.ts.)

import { COOLER_ROWS } from './journey-places';
import { HALL, type Vec2 } from './layout';
import { MAIN_INNER, MAIN_OUTER, MASA_OUTLINE } from './plan-data';
import { distanceToOutline, pointInPolygon } from './polygon';
import { gateFrames, hallColumns, minarets, once } from './structure';

/** Distance from a point to the segment a–b. */
function toSegment(x: number, z: number, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / Math.max(1e-6, dx * dx + dz * dz)));
  return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
}

/** The ways kept clear through the halls: from the great gates to the Kaaba, and from the Mataf to Safa. */
const walkways = once((): { a: Vec2; b: Vec2; half: number }[] => {
  const ways: { a: Vec2; b: Vec2; half: number }[] = [];
  for (const f of gateFrames()) {
    if (!f.open || f.building !== 'main') continue;
    if (f.gate.width > 8) ways.push({ a: f.center, b: { x: 0, z: 0 }, half: 5 });
    else ways.push({ a: f.center, b: { x: f.center.x - f.outward.x * 11, z: f.center.z - f.outward.z * 11 }, half: 3.4 });
  }
  const toSafa: Vec2[] = [{ x: 45, z: -7 }, { x: 64, z: 0 }, { x: 105, z: 36 }, { x: 122, z: 52 }];
  for (let i = 1; i < toSafa.length; i++) ways.push({ a: toSafa[i - 1], b: toSafa[i], half: 5 });
  return ways;
});

/** Whether a spot is on the open floor of the halls, `margin` metres clear of walls and walkways. */
export function onHallFloor(x: number, z: number, margin = 0): boolean {
  if (!pointInPolygon(x, z, MAIN_OUTER) || pointInPolygon(x, z, MAIN_INNER)) return false;
  if (pointInPolygon(x, z, MASA_OUTLINE)) return false;
  if (distanceToOutline(x, z, MAIN_INNER) < 4 + margin || distanceToOutline(x, z, MAIN_OUTER) < 2.6 + margin) return false;
  if (distanceToOutline(x, z, MASA_OUTLINE) < 4 + margin) return false;
  if (walkways().some((w) => toSegment(x, z, w.a, w.b) < w.half + margin)) return false;
  if (minarets().some((m) => Math.hypot(m.x - x, m.z - z) < 7 + margin)) return false;
  return !COOLER_ROWS.some((r) => Math.hypot(r.x - x, r.z - z) < 5 + margin);
}

export interface CarpetTile {
  /** Angle from +X (anticlockwise, as the tawaf goes) of its two sides, and its two radii from the Kaaba. */
  from: number;
  to: number;
  inner: number;
  outer: number;
}

/** One row of people praying is this deep, metres. */
export const CARPET_ROW = 1.25;

/**
 * The carpets: rows laid in arcs round the Kaaba, so that whoever prays on them faces it, in blocks
 * of nine rows with ways to walk left between them.
 */
export const carpetTiles = once((): CarpetTile[] => {
  const tiles: CarpetTile[] = [];
  const inside = (r: number, a: number) => onHallFloor(Math.cos(a) * r, -Math.sin(a) * r);
  for (let row = 0; row < 116; row++) {
    if (row % 11 >= 9) continue;
    const inner = 100 + row * CARPET_ROW;
    const outer = inner + CARPET_ROW;
    // Blocks keep the same sides in all their rows: their sides are cut at the block's own radius.
    const block = 100 + Math.floor(row / 11) * 11 * CARPET_ROW;
    const count = Math.round((2 * Math.PI * block) / 2.4);
    for (let k = 0; k < count; k++) {
      if (k % 9 >= 8) continue;
      const from = (k / count) * Math.PI * 2;
      const to = ((k + 1) / count) * Math.PI * 2;
      if ([from, to].every((a) => inside(inner, a) && inside(outer, a))) tiles.push({ from, to, inner, outer });
    }
  }
  return tiles;
});

export interface Shelf extends Vec2 {
  /** Rotation about +Y; its books face local +Z. */
  rotationY: number;
}
/** A shelf's half width and half depth, metres. */
export const SHELF = { halfWidth: 0.6, halfDepth: 0.17, height: 1.25 } as const;

/** Shelves of copies of the Quran, each against a column. */
export const shelves = once((): Shelf[] => {
  const list: Shelf[] = [];
  const s = HALL.columnSpacing;
  for (const c of hallColumns()) {
    const i = Math.round((c.x - s / 2) / s);
    const j = Math.round((c.z - s / 2) / s);
    if ((i * 2 + j * 3) % 5 !== 0 || !onHallFloor(c.x, c.z, 1.2)) continue;
    // On the side away from the Kaaba, squared to the column's base.
    const alongX = Math.abs(c.x) > Math.abs(c.z);
    const out = alongX ? { x: Math.sign(c.x), z: 0 } : { x: 0, z: Math.sign(c.z) };
    list.push({ x: c.x + out.x * 0.85, z: c.z + out.z * 0.85, rotationY: Math.atan2(out.x, out.z) });
  }
  return list;
});
