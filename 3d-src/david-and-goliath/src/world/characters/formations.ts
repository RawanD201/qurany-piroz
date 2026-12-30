/**
 * Formations as data: given a crowd's size and current positions, each
 * function returns one Plan per agent (an optional teleport plus a queue of
 * actions). Pure and deterministic, so they can be unit-tested.
 *
 * Numbers of figures, arrangements, timings and routes are ARTISTIC
 * RECONSTRUCTION. The Quran gives no numbers; it says only that most drank
 * from the river "all save a few of them" (2:249).
 */
import { createRng } from '../../core/noise';
import type { JalutArmyFormation, JalutState, TalutArmyFormation, TownsFormation } from '../../core/types';
import {
  ARK_TRACK,
  ARMY_ROAD,
  BATTLE,
  CAMP,
  FACE,
  FORD_Z,
  GATHERING,
  JALUT_CAMP,
  LOCATIONS,
  MAIN_STREET,
  PROPHET_DOOR,
  RIVER_HALF,
  ROAD_CAMP_U,
  SETTLEMENT,
  type XZ,
  buildings,
  campfires,
  closestOnPolyline,
  fields,
  pointOnPolyline,
  riverX,
  subPath,
  tents,
  toWorld,
} from '../layout';
import type { Action, Plan } from './Crowd';

export interface Pos {
  x: number;
  z: number;
}

/** Heading that faces from (x, z) towards (tx, tz) (camera yaw convention). */
export function headingTo(x: number, z: number, tx: number, tz: number): number {
  return Math.atan2(-(tx - x), -(tz - z));
}

// ---------------------------------------------------------------------------
// Roles in Talut's army
// ---------------------------------------------------------------------------

export interface TalutRoles {
  n: number;
  few: number;
  /** Rank of each agent in a seeded shuffle; agents with rank < few are "the few". */
  rank: Int32Array;
  /** Agent index for each rank. */
  byRank: Int32Array;
  /** Columns of the company's ranks. */
  cols: number;
  /** Dawud: one of the few, shown ONLY as a light (never as a figure). */
  dawud: number;
  standardBearers: number[];
}

export function talutRoles(n: number, few: number): TalutRoles {
  const f = Math.max(12, Math.min(few, n - 1));
  const rng = createRng(2491);
  const byRank = new Int32Array(n);
  for (let i = 0; i < n; i++) byRank[i] = i;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = byRank[i];
    byRank[i] = byRank[j];
    byRank[j] = t;
  }
  const rank = new Int32Array(n);
  byRank.forEach((agent, r) => (rank[agent] = r));
  const cols = Math.max(10, Math.round(Math.sqrt(f * 4)));
  const dawud = byRank[Math.floor(cols / 2) + 2];
  const standardBearers: number[] = [];
  for (let c = 3; c < cols; c += 6) standardBearers.push(byRank[cols + c]);
  return { n, few: f, rank, byRank, cols, dawud, standardBearers };
}

export const isFew = (r: TalutRoles, i: number): boolean => r.rank[i] < r.few;
/** Of the few, a little over half take "a handful" (2:249); the others do not drink at all. */
export const isScooper = (r: TalutRoles, i: number): boolean => r.rank[i] < Math.round(r.few * 0.55);

/** The company's rank-and-file slot for one of the few, front row at x = lineX, facing east. */
export function companySlot(r: TalutRoles, i: number, lineX: number, z0 = BATTLE.z): XZ {
  const k = r.rank[i];
  const col = k % r.cols;
  const row = Math.floor(k / r.cols);
  const jitter = ((i * 7919) % 100) / 100 - 0.5;
  return [lineX - row * 1.55 + jitter * 0.2, z0 + (col - (r.cols - 1) / 2) * 1.3 + jitter * 0.15];
}

/** Talut's own place for a formation of his army. */
export function talutLeadPlan(f: TalutArmyFormation, instant: boolean): Plan {
  const fx = LOCATIONS.fordWest.x;
  switch (f) {
    case 'camp':
      return { start: { x: CAMP.x, z: CAMP.z - CAMP.d / 2 - 16, heading: FACE.north }, actions: [{ kind: 'show' }], instant: true };
    case 'march': {
      const u = MARCH_HEAD_U + 7;
      const p = pointOnPolyline(ARMY_ROAD, u);
      return { start: { x: p.x, z: p.z, heading: headingTo(0, 0, p.tx, p.tz) }, actions: [{ kind: 'show' }, { kind: 'walk', path: subPath(ARMY_ROAD, u, u + MARCH_DISTANCE, 0, 6), speed: MARCH_SPEED }], instant: false };
    }
    case 'atRiver':
      return {
        start: { x: fx - 3, z: FORD_Z + 1, heading: FACE.west },
        actions: [{ kind: 'show' }, { kind: 'wait', seconds: instant ? 0 : 30 }, { kind: 'face', heading: FACE.east }],
        instant,
      };
    case 'divided':
      return {
        start: { x: fx - 3, z: FORD_Z, heading: FACE.east },
        actions: [{ kind: 'show' }, { kind: 'wait', seconds: 2 }, { kind: 'walk', path: [[fx + 2, FORD_Z], [LOCATIONS.fordEast.x, FORD_Z], [EAST_ASSEMBLY_X + 5, FORD_Z]], speed: 2.05 }, { kind: 'face', heading: FACE.east }],
        instant,
      };
    case 'company':
      return { start: { x: BATTLE.companyX + 4.5, z: BATTLE.z - 3, heading: FACE.east }, actions: [{ kind: 'show' }], instant: true };
    case 'field':
      return lineMove(BATTLE.fieldX + 4.5, BATTLE.z - 3, instant, 1.6, 0.4);
    case 'victory':
      return lineMove(BATTLE.victoryX + 4.5, BATTLE.z - 3, instant, 1.8, 6);
    default:
      return { actions: [{ kind: 'hide' }], instant: true };
  }
}

function lineMove(toX: number, z: number, instant: boolean, speed: number, delay: number): Plan {
  if (instant) return { start: { x: toX, z, heading: FACE.east }, actions: [{ kind: 'show' }], instant: true };
  return { actions: [{ kind: 'show' }, { kind: 'wait', seconds: delay }, { kind: 'walk', path: [[toX, z]], speed }, { kind: 'face', heading: FACE.east }] };
}

// ---------------------------------------------------------------------------
// Talut's army
// ---------------------------------------------------------------------------

const MARCH_HEAD_U = ROAD_CAMP_U + 165;
const MARCH_DISTANCE = 78;
const MARCH_SPEED = 1.35;
const MARCH_WIDTH = 8;
/** x of the front rank of the company on the east bank, after crossing. */
export const EAST_ASSEMBLY_X = LOCATIONS.fordEast.x + 40;
/** Bank segment where the army reaches the water (z range). */
export const BANK_Z = 228;

/** Slot at the water's edge: row 0 at the water, rows further back from it. */
function bankSlot(z: number, row: number): XZ {
  return [riverX(z) - RIVER_HALF - 0.9 - row * 1.25, z];
}

/** The few gathered behind Talut at the western end of the ford, in lanes ready to cross. */
export function fordGatherSlot(r: TalutRoles, i: number): XZ {
  const k = r.rank[i];
  const lanes = 8;
  const lane = k % lanes;
  const row = Math.floor(k / lanes);
  return [LOCATIONS.fordWest.x - 6 - row * 1.4, FORD_Z + (lane - (lanes - 1) / 2) * 1.5];
}

interface BankAssignment {
  slot: XZ;
  approach: XZ;
}

function bankAssignments(r: TalutRoles): BankAssignment[] {
  const rng = createRng(3141);
  const out: BankAssignment[] = new Array(r.n);
  const spacing = 0.85;
  // Places along the water, one behind another in files; the ford stays open for the crossing.
  const files: number[] = [];
  for (let z = -BANK_Z; z < BANK_Z; z += spacing) if (Math.abs(z - FORD_Z) >= 7) files.push(z);
  const go = (i: number, file: number, row: number) => {
    const slot = bankSlot(files[file], row);
    // They come straight down to the water, those of the front rows before the others.
    out[i] = { slot, approach: [slot[0] - 20 - row * 6.5 - rng() * 5, slot[1]] };
  };
  // Those who take a handful are spread along the water's edge. Nobody stands behind them,
  // so that they can leave again.
  const scoopers = Array.from({ length: r.n }, (_, i) => i).filter((i) => isScooper(r, i));
  const open = new Set<number>();
  scoopers.forEach((i, k) => {
    const file = Math.floor(((k + 0.5) * files.length) / scoopers.length);
    open.add(file);
    go(i, file, 0);
  });
  // The others drink beside and behind them.
  const places: Array<[file: number, row: number]> = [];
  for (let row = 0; places.length < r.n - r.few; row++) {
    for (let file = 0; file < files.length; file++) if (!open.has(file)) places.push([file, row]);
  }
  let k = 0;
  for (let i = 0; i < r.n; i++) if (!isFew(r, i)) go(i, ...places[k++]);
  // Those who do not drink stand back from the water.
  const back: XZ[] = [];
  for (let i = 0; i < r.n; i++) {
    if (out[i]) continue;
    let slot: XZ;
    do {
      let z = -BANK_Z + rng() * BANK_Z * 2;
      if (Math.abs(z - FORD_Z) < 9) z += 18;
      slot = bankSlot(z, 7.5 + rng() * 3);
    } while (back.some(([x, z]) => Math.hypot(x - slot[0], z - slot[1]) < 1));
    back.push(slot);
    out[i] = { slot, approach: [slot[0] - 22 - rng() * 14, slot[1]] };
  }
  return out;
}

/** The open strip behind those who drink, along which the few go to the ford. */
const bankLane = (z: number): number => riverX(z) - RIVER_HALF - 8;

let bankCache: { key: string; list: BankAssignment[] } | null = null;
function bank(r: TalutRoles): BankAssignment[] {
  const key = `${r.n}:${r.few}`;
  if (!bankCache || bankCache.key !== key) bankCache = { key, list: bankAssignments(r) };
  return bankCache.list;
}

/** Where each soldier is in the camp (around tents and fires, or on the muster ground). */
function campSpots(n: number): Array<{ p: XZ; h: number; wander: XZ[] | null }> {
  const rng = createRng(5151);
  const ts = tents().filter((t) => t.camp === 0);
  const fires = campfires().filter((f) => f.camp === 0);
  const out: Array<{ p: XZ; h: number; wander: XZ[] | null }> = [];
  for (let i = 0; i < n; i++) {
    const r = rng();
    if (r < 0.35) {
      // Muster ground north of the tents.
      const x = CAMP.x - 58 + rng() * 116;
      const z = CAMP.z - CAMP.d / 2 - 6 - rng() * 22;
      out.push({ p: [x, z], h: FACE.north + (rng() - 0.5) * 1.2, wander: null });
    } else if (r < 0.6) {
      const f = fires[Math.floor(rng() * fires.length)];
      const a = rng() * Math.PI * 2;
      const d = 2.4 + rng() * 2.2;
      const x = f.x + Math.cos(a) * d;
      const z = f.z + Math.sin(a) * d;
      out.push({ p: [x, z], h: headingTo(x, z, f.x, f.z), wander: null });
    } else if (r < 0.85) {
      const t = ts[Math.floor(rng() * ts.length)];
      const side = rng() < 0.5 ? -1 : 1;
      const [x, z] = toWorld(t, side * (t.w / 2 + 0.8 + rng() * 2), (rng() - 0.5) * t.d);
      out.push({ p: [x, z], h: rng() * Math.PI * 2, wander: null });
    } else {
      const a = ts[Math.floor(rng() * ts.length)];
      const b = ts[Math.floor(rng() * ts.length)];
      const pa = toWorld(a, a.w / 2 + 1.5, 0);
      const pb = toWorld(b, -b.w / 2 - 1.5, 0);
      out.push({ p: pa, h: 0, wander: [pa, [(pa[0] + pb[0]) / 2 + 3, (pa[1] + pb[1]) / 2 - 4], pb] });
    }
  }
  return out;
}

export function talutArmyPlans(f: TalutArmyFormation, r: TalutRoles, instant: boolean, current: Pos[]): Plan[] {
  const n = r.n;
  const plans: Plan[] = new Array(n);
  const rng = createRng(7000 + f.length);
  switch (f) {
    case 'hidden':
      for (let i = 0; i < n; i++) plans[i] = { actions: [{ kind: 'hide' }], instant: true };
      return plans;
    case 'camp': {
      const spots = campSpots(n);
      for (let i = 0; i < n; i++) {
        const s = spots[i];
        const actions: Action[] = [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }];
        if (s.wander) actions.push({ kind: 'wander', points: s.wander, speed: 1.1, pause: [3, 9] });
        plans[i] = { start: { x: s.p[0], z: s.p[1], heading: s.h }, actions, instant: true };
      }
      return plans;
    }
    case 'march': {
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / MARCH_WIDTH);
        const col = i % MARCH_WIDTH;
        const u = Math.max(2, MARCH_HEAD_U - row * 1.7 - (col % 2) * 0.45 + (rng() - 0.5) * 0.3);
        const lateral = (col - (MARCH_WIDTH - 1) / 2) * 0.95 + (rng() - 0.5) * 0.18;
        const p = pointOnPolyline(ARMY_ROAD, u);
        plans[i] = {
          start: { x: p.x - p.tz * lateral, z: p.z + p.tx * lateral, heading: headingTo(0, 0, p.tx, p.tz) },
          actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }, { kind: 'walk', path: subPath(ARMY_ROAD, u, u + MARCH_DISTANCE, lateral, 6), speed: MARCH_SPEED }],
        };
      }
      return plans;
    }
    case 'atRiver': {
      const list = bank(r);
      for (let i = 0; i < n; i++) {
        const { slot, approach } = list[i];
        const few = isFew(r, i);
        const scoop = isScooper(r, i);
        const toSlot: Action = { kind: 'walk', path: [slot], speed: 1.3 + rng() * 0.2 };
        const delay: Action = { kind: 'wait', seconds: rng() * 3 };
        let actions: Action[];
        if (!few) {
          actions = [{ kind: 'show' }, delay, toSlot, { kind: 'face', heading: FACE.east }, { kind: 'pose', pose: 'drink', seconds: Infinity }];
        } else {
          const gather = fordGatherSlot(r, i);
          const head: Action[] = scoop
            ? [{ kind: 'show' }, delay, toSlot, { kind: 'face', heading: FACE.east }, { kind: 'pose', pose: 'scoop', seconds: 2.6 }, { kind: 'pose', pose: 'stand', seconds: 1.2 }]
            : [{ kind: 'show' }, delay, toSlot, { kind: 'face', heading: FACE.east }, { kind: 'pose', pose: 'stand', seconds: 6 }];
          // Afterwards the few make their way towards Talut at the ford, behind those who drink.
          const side = Math.sign(slot[1] - FORD_Z) || 1;
          const way: XZ[] = [[bankLane(slot[1]) + rng() * 1.2, slot[1]]];
          for (let z = Math.abs(slot[1] - FORD_Z) - 16; z > 12; z -= 16) way.push([bankLane(FORD_Z + side * z) + rng() * 1.2, FORD_Z + side * z]);
          way.push([gather[0] - 1.2, FORD_Z + side * 8], [gather[0] - 0.7, gather[1]], gather);
          actions = [...head, { kind: 'walk', path: way, speed: 1.5 }, { kind: 'face', heading: FACE.east }];
        }
        if (instant) {
          // Snapshot: everyone at the water's edge, drinking or standing.
          plans[i] = { start: { x: slot[0], z: slot[1], heading: FACE.east }, actions: [{ kind: 'show' }, { kind: 'pose', pose: few ? 'stand' : 'drink', seconds: Infinity }], instant: true };
        } else {
          plans[i] = { start: { x: approach[0], z: approach[1], heading: FACE.east }, actions };
        }
      }
      return plans;
    }
    case 'divided': {
      const list = bank(r);
      for (let i = 0; i < n; i++) {
        if (!isFew(r, i)) {
          // Those who drank remain on the near bank (interpretation; see the river's panel).
          const s = list[i].slot;
          plans[i] = { start: { x: s[0] - 1.2, z: s[1], heading: FACE.east }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'rest', seconds: Infinity }], instant: true };
          continue;
        }
        const g = fordGatherSlot(r, i);
        const k = r.rank[i];
        const lane = g[1];
        const dest = companySlot(r, i, EAST_ASSEMBLY_X, FORD_Z);
        const row = Math.floor(k / 8);
        const path: XZ[] = [
          [LOCATIONS.fordWest.x + 2, lane],
          [LOCATIONS.fordEast.x, lane * 1.1],
          [EAST_ASSEMBLY_X - 18, (lane + dest[1]) / 2],
          dest,
        ];
        if (instant) {
          plans[i] = { start: { x: dest[0], z: dest[1], heading: FACE.east }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }], instant: true };
        } else {
          plans[i] = {
            start: { x: g[0], z: g[1], heading: FACE.east },
            actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }, { kind: 'wait', seconds: 3 + row * 0.68 + rng() * 0.15 }, { kind: 'walk', path, speed: 1.95 + rng() * 0.05 }, { kind: 'face', heading: FACE.east }],
          };
        }
      }
      return plans;
    }
    case 'company':
    case 'field':
    case 'victory': {
      const list = bank(r);
      const fromX = f === 'field' ? BATTLE.companyX : BATTLE.fieldX;
      const toX = f === 'company' ? BATTLE.companyX : f === 'field' ? BATTLE.fieldX : BATTLE.victoryX;
      for (let i = 0; i < n; i++) {
        if (!isFew(r, i)) {
          const s = list[i].slot;
          plans[i] = { start: { x: s[0] - 1.2, z: s[1], heading: FACE.east }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'rest', seconds: Infinity }], instant: true };
          continue;
        }
        const dest = companySlot(r, i, toX);
        if (instant || f === 'company') {
          plans[i] = { start: { x: dest[0], z: dest[1], heading: FACE.east }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }], instant: true };
        } else {
          const cur = current[i];
          const from = cur ?? { x: companySlot(r, i, fromX)[0], z: dest[1] };
          const spread = f === 'victory' ? (rng() - 0.5) * 0.6 : 0;
          // Rank after rank, so that no one treads on those before them.
          const after = Math.floor(r.rank[i] / r.cols) * 0.35 + rng() * 0.3;
          plans[i] = {
            start: { x: from.x, z: from.z, heading: FACE.east },
            actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }, { kind: 'wait', seconds: after + (f === 'victory' ? 4 : 0.4) }, { kind: 'walk', path: [[dest[0], dest[1] + spread]], speed: f === 'victory' ? 1.8 : 1.6 }, { kind: 'face', heading: FACE.east }],
          };
        }
      }
      return plans;
    }
  }
}

// ---------------------------------------------------------------------------
// The people of the settlement
// ---------------------------------------------------------------------------

/** Elders among the townspeople (the first few agents). */
export const ELDERS = 14;

function settlementSpots(n: number): Array<{ p: XZ; h: number; wander: XZ[] | null; work: boolean }> {
  const rng = createRng(8181);
  const bs = buildings();
  const fs = fields();
  const out: Array<{ p: XZ; h: number; wander: XZ[] | null; work: boolean }> = [];
  for (let i = 0; i < n; i++) {
    const r = rng();
    if (r < 0.42) {
      // At a doorway.
      const b = bs[1 + Math.floor(rng() * (bs.length - 1))];
      const [x, z] = toWorld(b, b.door.lx + (rng() - 0.5) * 2, b.blocks[0].d / 2 + 1.2 + rng() * 1.5);
      out.push({ p: [x, z], h: b.rot + Math.PI + (rng() - 0.5) * 2, wander: null, work: false });
    } else if (r < 0.72) {
      // Walking along the main street.
      const a = MAIN_STREET.length * rng();
      const b = Math.min(MAIN_STREET.length, a + 25 + rng() * 50);
      const lateral = (rng() - 0.5) * 2.4;
      out.push({ p: [0, 0], h: 0, wander: subPath(MAIN_STREET, a, b, lateral, 10), work: false });
    } else if (r < 0.84) {
      // In the gathering place.
      const a = rng() * Math.PI * 2;
      const d = rng() * (GATHERING.r - 3);
      const x = GATHERING.x + Math.cos(a) * d;
      const z = GATHERING.z + Math.sin(a) * d;
      out.push({ p: [x, z], h: rng() * Math.PI * 2, wander: null, work: false });
    } else {
      // Working in the fields.
      const f = fs[Math.floor(rng() * fs.length)];
      const [x, z] = toWorld(f, (rng() - 0.5) * f.w * 0.8, (rng() - 0.5) * f.d * 0.8);
      out.push({ p: [x, z], h: rng() * Math.PI * 2, wander: null, work: rng() < 0.6 });
    }
  }
  return out;
}

/** Semicircle rows in the gathering place, facing `focus` from the south. `keep`: places nobody takes. */
function arcSlots(n: number, focus: Pos, r0: number, spread: number, centreDir = 0, keep: (x: number, z: number) => boolean = () => false): XZ[] {
  const out: XZ[] = [];
  let row = 0;
  while (out.length < n && row < 40) {
    const r = r0 + row * 1.15;
    const arc = 2 * spread * r;
    const m = Math.max(1, Math.floor(arc / 0.95));
    for (let j = 0; j < m && out.length < n; j++) {
      const th = centreDir - spread + (2 * spread * (j + 0.5 + (row % 2) * 0.5)) / m;
      const p: XZ = [focus.x + Math.sin(th) * r, focus.z + Math.cos(th) * r];
      if (!keep(...p)) out.push(p);
    }
    row++;
  }
  return out;
}

const ASSEMBLY_FOCUS: Pos = { x: PROPHET_DOOR.x, z: PROPHET_DOOR.z - 0.5 };
const ARK_FOCUS: Pos = LOCATIONS.arkRest;
const KINGSHIP_FOCUS: Pos = { x: GATHERING.x, z: GATHERING.z - 2 };

export function townsPlans(f: TownsFormation, n: number, instant: boolean): Plan[] {
  const plans: Plan[] = new Array(n);
  const rng = createRng(9000 + f.length * 13);
  switch (f) {
    case 'hidden':
      for (let i = 0; i < n; i++) plans[i] = { actions: [{ kind: 'hide' }], instant: true };
      return plans;
    case 'daily': {
      const spots = settlementSpots(n);
      for (let i = 0; i < n; i++) {
        const s = spots[i];
        const actions: Action[] = [{ kind: 'show' }, { kind: 'pose', pose: s.work ? 'scoop' : 'stand', seconds: s.work ? Infinity : 0 }];
        if (s.wander) actions.push({ kind: 'wander', points: s.wander, speed: 1.0 + rng() * 0.35, pause: [1, 6] });
        const p = s.wander ? s.wander[0] : s.p;
        plans[i] = { start: { x: p[0], z: p[1], heading: s.h }, actions, instant: true };
      }
      return plans;
    }
    case 'assembly':
    case 'turnAway': {
      const slots = arcSlots(n, ASSEMBLY_FOCUS, 6.2, 1.15);
      const furthest = Math.max(...slots.map(([x, z]) => Math.hypot(x - ASSEMBLY_FOCUS.x, z - ASSEMBLY_FOCUS.z)));
      for (let i = 0; i < n; i++) {
        const [x, z] = slots[i];
        const h = headingTo(x, z, ASSEMBLY_FOCUS.x, ASSEMBLY_FOCUS.z);
        const actions: Action[] = [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }];
        // "They turned away, all save a few of them" (2:246): most leave, a few remain.
        if (f === 'turnAway' && i % 6 !== 0) {
          const exitZ = GATHERING.z - 2 + (rng() - 0.5) * 3;
          const home = MAIN_STREET.length * (0.1 + rng() * 0.75);
          const hp = pointOnPolyline(MAIN_STREET, home);
          actions.push(
            // Those who stand furthest out go first; the others could not get past them.
            { kind: 'wait', seconds: 1 + (furthest - Math.hypot(x - ASSEMBLY_FOCUS.x, z - ASSEMBLY_FOCUS.z)) * 1.3 + rng() * 3 },
            { kind: 'walk', path: [[GATHERING.x - GATHERING.r + 1, exitZ], [hp.x, hp.z + (rng() - 0.5) * 2.6]], speed: 1.15 + rng() * 0.35 },
            { kind: 'hide' },
          );
        }
        plans[i] = { start: { x, z, heading: h }, actions, instant: f === 'assembly' || instant };
      }
      return plans;
    }
    case 'awaiting':
    case 'gathered': {
      // Around the open place where the ark will be set down.
      // They leave the way open by which it comes, and room for Talut.
      const lead = talutTownPlan('withArk', true).start as Pos;
      const slots = arcSlots(n, ARK_FOCUS, 5.5, 1.5, Math.PI * 0.85, (x, z) => closestOnPolyline(ARK_TRACK, x, z).d < 1.5 || Math.hypot(x - lead.x, z - lead.z) < 1.1);
      for (let i = 0; i < n; i++) {
        const [x, z] = slots[i];
        const gate = LOCATIONS.eastGate;
        const hAwait = headingTo(x, z, gate.x, gate.z);
        const hArk = headingTo(x, z, ARK_FOCUS.x, ARK_FOCUS.z);
        if (f === 'awaiting' || instant) {
          plans[i] = { start: { x, z, heading: f === 'awaiting' ? hAwait : hArk }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }], instant: true };
        } else {
          plans[i] = { actions: [{ kind: 'wait', seconds: rng() * 2.5 }, { kind: 'face', heading: hArk }] };
        }
      }
      return plans;
    }
    case 'kingship': {
      const ring: XZ[] = [];
      for (let row = 0; ring.length < n; row++) {
        const r = 6 + row * 1.2;
        const m = Math.floor((2 * Math.PI * r) / 1.0);
        for (let j = 0; j < m && ring.length < n; j++) {
          const th = (j / m) * Math.PI * 2 + row * 0.3;
          const x = KINGSHIP_FOCUS.x + Math.sin(th) * r;
          const z = KINGSHIP_FOCUS.z + Math.cos(th) * r;
          if (Math.hypot(x - PROPHET_DOOR.x, z - PROPHET_DOOR.z) < 4) continue;
          ring.push([x, z]);
        }
      }
      for (let i = 0; i < n; i++) {
        const [x, z] = ring[i];
        plans[i] = { start: { x, z, heading: headingTo(x, z, KINGSHIP_FOCUS.x, KINGSHIP_FOCUS.z) }, actions: [{ kind: 'show' }, { kind: 'pose', pose: 'stand', seconds: 0 }], instant: true };
      }
      return plans;
    }
  }
}

export { KINGSHIP_FOCUS, ASSEMBLY_FOCUS };

/** Talut comes past the end of the rows, between the people and the prophet's door. */
const TALUT_WAY: XZ[] = [[PROPHET_DOOR.x - 11, PROPHET_DOOR.z + 5.4], [PROPHET_DOOR.x - 7.2, PROPHET_DOOR.z + 0.7], [PROPHET_DOOR.x - 3.5, PROPHET_DOOR.z + 2.4]];

/** Talut in the settlement (chapters 3–4). */
export function talutTownPlan(state: 'arrives' | 'withArk', instant: boolean): Plan {
  if (state === 'arrives') {
    const dest: XZ = [PROPHET_DOOR.x + 3.5, PROPHET_DOOR.z + 2.4];
    if (instant) return { start: { x: dest[0], z: dest[1], heading: FACE.south }, actions: [{ kind: 'show' }], instant: true };
    return {
      start: { x: GATHERING.x - 40, z: GATHERING.z - 3, heading: FACE.east },
      actions: [{ kind: 'show' }, { kind: 'walk', path: [[GATHERING.x - GATHERING.r - 2, GATHERING.z - 3], ...TALUT_WAY, dest], speed: 1.25 }, { kind: 'face', heading: FACE.south }],
    };
  }
  const p: XZ = [LOCATIONS.arkRest.x - 4.5, LOCATIONS.arkRest.z - 3.5];
  return { start: { x: p[0], z: p[1], heading: headingTo(p[0], p[1], LOCATIONS.eastGate.x, LOCATIONS.eastGate.z) }, actions: [{ kind: 'show' }], instant: true };
}

// ---------------------------------------------------------------------------
// Jalut's hosts and Jalut
// ---------------------------------------------------------------------------

export interface JalutLayout {
  n: number;
  cols: number;
  rows: number;
  standardBearers: number[];
}

export function jalutLayout(n: number): JalutLayout {
  const rows = Math.max(6, Math.min(22, Math.round(n / 100)));
  const cols = Math.ceil(n / rows);
  const standardBearers: number[] = [];
  for (let c = 6; c < cols; c += 12) standardBearers.push(cols * 1 + c);
  return { n, cols, rows, standardBearers };
}

export function jalutSlot(l: JalutLayout, i: number): XZ {
  const col = i % l.cols;
  const row = Math.floor(i / l.cols);
  const j = ((i * 4421) % 100) / 100 - 0.5;
  return [BATTLE.jalutLineX + row * 1.5 + j * 0.25, BATTLE.z + (col - (l.cols - 1) / 2) * 1.35 + j * 0.2];
}

function jalutCampSpot(rng: () => number): { p: XZ; h: number } {
  const fires = campfires().filter((f) => f.camp === 1);
  if (rng() < 0.4) {
    const f = fires[Math.floor(rng() * fires.length)];
    const a = rng() * Math.PI * 2;
    const d = 2.4 + rng() * 2.5;
    const x = f.x + Math.cos(a) * d;
    const z = f.z + Math.sin(a) * d;
    return { p: [x, z], h: headingTo(x, z, f.x, f.z) };
  }
  const x = JALUT_CAMP.x - JALUT_CAMP.w / 2 - 6 + rng() * (JALUT_CAMP.w + 12);
  const z = JALUT_CAMP.z - JALUT_CAMP.d / 2 - 6 + rng() * (JALUT_CAMP.d + 12);
  return { p: [x, z], h: rng() * Math.PI * 2 };
}

export function jalutArmyPlans(f: JalutArmyFormation, l: JalutLayout, instant: boolean): Plan[] {
  const n = l.n;
  const plans: Plan[] = new Array(n);
  const rng = createRng(6000 + f.length);
  for (let i = 0; i < n; i++) {
    const [sx, sz] = jalutSlot(l, i);
    switch (f) {
      case 'hidden':
        plans[i] = { actions: [{ kind: 'hide' }], instant: true };
        break;
      case 'camp': {
        const s = jalutCampSpot(rng);
        plans[i] = { start: { x: s.p[0], z: s.p[1], heading: s.h }, actions: [{ kind: 'show' }], instant: true };
        break;
      }
      case 'ranks':
        plans[i] = { start: { x: sx, z: sz, heading: FACE.west }, actions: [{ kind: 'show' }], instant: true };
        break;
      case 'routed': {
        const row = Math.floor(i / l.cols);
        const farX = 1080 + rng() * 140;
        const farZ = sz * 1.3 + (rng() - 0.5) * 120;
        const mid: XZ = [JALUT_CAMP.x - 40 + rng() * 80, sz * 0.8 + (rng() - 0.5) * 60];
        plans[i] = instant
          ? { actions: [{ kind: 'drop' }, { kind: 'hide' }], start: { x: sx, z: sz, heading: FACE.east }, instant: true }
          : {
              actions: [
                // The rear ranks turn first; those before them follow as the way opens.
                { kind: 'wait', seconds: 0.4 + (1 - (row + 1) / l.rows) * 3 + rng() * 0.8 },
                { kind: 'drop' },
                { kind: 'face', heading: FACE.east + (rng() - 0.5) * 0.6 },
                { kind: 'walk', path: [[sx + 25 + rng() * 25, sz + (rng() - 0.5) * 8], mid, [farX, farZ]], speed: 3 + rng() * 1.6 },
                { kind: 'hide' },
              ],
            };
        break;
      }
      case 'gone':
        // The field after the rout: only the dropped standards remain.
        plans[i] = { start: { x: sx, z: sz, heading: FACE.west }, actions: [{ kind: 'drop' }, { kind: 'hide' }], instant: true };
        break;
    }
  }
  return plans;
}

export function jalutPlan(state: JalutState, instant: boolean): Plan {
  switch (state) {
    case 'hidden':
    case 'gone':
      return { actions: [{ kind: 'hide' }], instant: true };
    case 'inCamp':
      return { start: { x: JALUT_CAMP.x - 8, z: JALUT_CAMP.z, heading: FACE.west }, actions: [{ kind: 'show' }], instant: true };
    case 'front':
      return { start: { x: BATTLE.jalutFrontX, z: BATTLE.z, heading: FACE.west }, actions: [{ kind: 'show' }], instant: true };
    case 'advance':
      if (instant) return { start: { x: BATTLE.jalutAdvanceX, z: BATTLE.z, heading: FACE.west }, actions: [{ kind: 'show' }], instant: true };
      return { start: { x: BATTLE.jalutFrontX, z: BATTLE.z, heading: FACE.west }, actions: [{ kind: 'show' }, { kind: 'walk', path: [[BATTLE.jalutAdvanceX, BATTLE.z]], speed: 1.45 }, { kind: 'face', heading: FACE.west }] };
    case 'fallen':
      if (instant) return { start: { x: BATTLE.jalutAdvanceX, z: BATTLE.z, heading: FACE.west }, actions: [{ kind: 'show' }, { kind: 'fall', seconds: 0.1 }], instant: true };
      return { actions: [{ kind: 'fall', seconds: 1.7 }] };
  }
}

/** Where Dawud's light goes to meet Jalut (artistic staging). */
export function dawudAdvancePlan(from: Pos): Plan {
  return {
    start: { x: from.x, z: from.z, heading: FACE.east },
    actions: [{ kind: 'wait', seconds: 1.5 }, { kind: 'walk', path: [[from.x + 10, from.z * 0.5], [BATTLE.dawudMeetX, BATTLE.z]], speed: 2.9 }, { kind: 'face', heading: FACE.east }],
  };
}

/** The settlement's oval (for tests). */
export const SETTLEMENT_OVAL = SETTLEMENT;
