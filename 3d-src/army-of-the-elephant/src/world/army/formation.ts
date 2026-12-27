/**
 * The army's formation: blocks of foot soldiers behind a group of elephants,
 * placed along the approach route. Pure data and functions (no three.js).
 *
 * ARTISTIC RECONSTRUCTION: Surah Al-Fil names "the owners of the Elephant"
 * (105:1) and nothing else about the army. Later reports disagree on the
 * number of elephants (one, or several) and give no reliable number of
 * soldiers; the counts and the arrangement here only suggest scale.
 */
import { createRng } from '../../core/noise';
import { ROUTE, pointOnPolyline } from '../layout';

/** Width and depth of every formation block (metres). Soldier spacing adapts to the quality level. */
export const UNIT_W = 13;
export const UNIT_D = 16;
export const UNIT_COLUMNS = 5;
export const UNIT_RANKS = 6;
const COLUMN_GAP = 8;
const RANK_GAP = 9;
/** Distance from the lead elephant to the first rank of blocks. */
const FIRST_RANK_BACK = 46;

export interface UnitSlot {
  id: number;
  /** Lateral offset of the block's centre (metres, + = to the army's left as it faces west). */
  side: number;
  /** Distance of the block's centre behind the head of the army. */
  back: number;
  /** Rank from the front (0 = first). */
  rank: number;
  files: number;
  rows: number;
}

export interface ElephantSlot {
  id: number;
  side: number;
  back: number;
  /** The lead elephant (later reports name it Mahmud). */
  lead: boolean;
  scale: number;
}

export interface Formation {
  units: UnitSlot[];
  elephants: ElephantSlot[];
  /** Soldiers in every block. */
  perUnit: number;
  total: number;
  /** Depth from the head to the rear (metres). */
  depth: number;
}

/** Files and rows for about `n` soldiers in a UNIT_W × UNIT_D block. */
export function blockShape(n: number): { files: number; rows: number } {
  const files = Math.max(3, Math.round(Math.sqrt((n * UNIT_W) / UNIT_D)));
  const rows = Math.max(3, Math.round(n / files));
  return { files, rows };
}

export function formation(soldiersPerUnit: number): Formation {
  const { files, rows } = blockShape(soldiersPerUnit);
  const units: UnitSlot[] = [];
  for (let r = 0; r < UNIT_RANKS; r++) {
    for (let c = 0; c < UNIT_COLUMNS; c++) {
      units.push({
        id: units.length,
        side: (c - (UNIT_COLUMNS - 1) / 2) * (UNIT_W + COLUMN_GAP),
        back: FIRST_RANK_BACK + UNIT_D / 2 + r * (UNIT_D + RANK_GAP),
        rank: r,
        files,
        rows,
      });
    }
  }
  const rng = createRng(77);
  const elephants: ElephantSlot[] = [{ id: 0, side: 0, back: 0, lead: true, scale: 1.06 }];
  for (const back of [15, 29]) {
    for (const side of [-24, -11, 11, 24]) elephants.push({ id: elephants.length, side, back, lead: false, scale: 0.9 + rng() * 0.12 });
  }
  const perUnit = files * rows;
  return {
    units,
    elephants,
    perUnit,
    total: perUnit * units.length,
    depth: FIRST_RANK_BACK + UNIT_RANKS * (UNIT_D + RANK_GAP),
  };
}

export interface Placed {
  x: number;
  z: number;
  /** Heading (radians, yaw: 0 faces -z, positive turns left) — the army faces along the route towards the House. */
  heading: number;
  /** Route arc length of the placed point. */
  u: number;
}

/**
 * Places a member of the formation for a given position of the army's head
 * (arc length along the route). The army faces towards decreasing u.
 */
export function placeOnRoute(headU: number, back: number, side: number, out: Placed = { x: 0, z: 0, heading: 0, u: 0 }): Placed {
  const u = headU + back;
  const p = pointOnPolyline(ROUTE, u);
  // Facing direction: -tangent. Its left-hand normal in the xz plane (yaw convention: forward = (-sin h, -cos h)).
  const fx = -p.tx;
  const fz = -p.tz;
  const lx = fz;
  const lz = -fx;
  out.x = p.x + lx * side;
  out.z = p.z + lz * side;
  out.heading = Math.atan2(-fx, -fz);
  out.u = u;
  return out;
}
