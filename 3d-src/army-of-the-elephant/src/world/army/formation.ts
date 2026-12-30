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

// ---------------------------------------------------------------------------
// The moment a block is struck: about half of its men turn and run back
// ---------------------------------------------------------------------------

/** How fast they run (m/s), and how long somebody takes to step out of his file into the lane beside it (s). */
export const FLEE_SPEED = 2.6;
export const LANE_SECONDS = 0.45;
/** They stop before they reach the block behind them, metres behind the middle of their own. */
const FLEE_TO = UNIT_D / 2 + 7;

export interface Soldier {
  /** Place in the block: metres to the left of its middle, and behind it. */
  side: number;
  back: number;
  seed: number;
}

export interface Flight {
  /** Seconds after the block is struck at which he starts to run. */
  start: number;
  /** For how long he runs (s); 0: he stays where he is. */
  seconds: number;
  /** Metres to the left into the lane between two files. */
  lane: number;
  /** When he falls. */
  fall: number;
}

const fract = (v: number): number => v - Math.floor(v);

/** Where everyone of a block stands, file by file; each a little out of line. */
export function blockSoldiers(u: Pick<UnitSlot, 'files' | 'rows'>, seeds: () => number): Soldier[] {
  const out: Soldier[] = [];
  for (let r = 0; r < u.rows; r++) {
    for (let f = 0; f < u.files; f++) {
      const seed = Math.fround(seeds());
      out.push({
        side: (f - (u.files - 1) / 2) * (UNIT_W / u.files) + (fract(seed * 91.7) - 0.5) * 0.3,
        back: (r - (u.rows - 1) / 2) * (UNIT_D / u.rows) + (fract(seed * 53.3) - 0.5) * 0.4,
        seed,
      });
    }
  }
  return out;
}

/**
 * Who runs, when and how far. Every file has the lane on its left to itself, the rearmost man
 * starts first and gets furthest, so nobody runs through anybody. `men` as from blockSoldiers.
 */
export function flights(u: Pick<UnitSlot, 'files' | 'rows'>, men: readonly Soldier[]): Flight[] {
  const out: Flight[] = men.map(({ seed }) => {
    const seconds = fract(seed * 13.7) < 0.55 ? 1 + fract(seed * 29.1) * 3.5 : 0;
    return { start: 0.2 + fract(seed * 3.7) * 2, seconds, lane: 0, fall: 0 };
  });
  const pitch = UNIT_W / u.files;
  for (let f = 0; f < u.files; f++) {
    const middle = (f - (u.files - 1) / 2 + 0.5) * pitch;
    // From the rear to the front.
    const run: number[] = [];
    for (let r = u.rows - 1; r >= 0; r--) if (out[r * u.files + f].seconds > 0) run.push(r * u.files + f);
    const starts = run.map((i) => out[i].start).sort((a, b) => a - b);
    let end = FLEE_TO + 1.1;
    run.forEach((i, k) => {
      const reach = Math.min(FLEE_SPEED * out[i].seconds, end - 1.1 - men[i].back);
      // Too little room to run: he stays.
      const seconds = reach < 1 ? 0 : reach / FLEE_SPEED;
      out[i] = { start: starts[k], seconds, lane: seconds ? middle - men[i].side : 0, fall: 0 };
      if (seconds) end = men[i].back + reach;
    });
  }
  out.forEach((o, i) => (o.fall = o.start + o.seconds + fract(men[i].seed * 17.3) * 1.2));
  return out;
}

/** Where he is, `since` seconds after his block was struck (the shader in soldiers.ts does the same). */
export function soldierAt(m: Soldier, f: Flight, since: number): { side: number; back: number; fallen: boolean } {
  const run = Math.min(Math.max(since - f.start, 0), f.seconds);
  const k = Math.min(1, run / LANE_SECONDS);
  return { side: m.side + f.lane * k * k * (3 - 2 * k), back: m.back + run * FLEE_SPEED, fallen: since > f.fall };
}
