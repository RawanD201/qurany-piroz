/**
 * The ways of a shot's figures. blocking.ts takes them straight from mark to
 * mark; here, once for a shot, those lines are led around what stands on the
 * stage, through its doors and gates, and apart from each other and from the
 * animals. The result is a small table by the shot's time, so a figure stays a
 * pure function of the shot and can be sought to any moment.
 */
import type { ActorKey, FigureState, ShotDef } from '../core/types';
import { clamp01, smoothstep, wrapAngle } from '../core/math';
import { PERSON_SHAPE, type Shape } from '../controls/solid/bodies';
import { cleared, straight, type XZ } from '../controls/solid/detour';
import { Solids } from '../controls/solid/solids';
import { STRIDE, createFigureState, evaluateMember, type StageLayout } from './blocking';

export interface Place {
  /** What stands on the stage. */
  solids: Solids;
  /** Its animals at a moment of the shot. */
  herds(u: number): ReadonlyArray<{ at: Float32Array; shape: Shape; mesh: { visible: boolean } }>;
}

/** Seconds between two entries of the table; less where days pass in seconds. */
const STEP = 0.2;
const STEP_FAST = 0.1;
/** Room kept between two bodies (m). */
const GAP = 0.08;
/** Seconds over which someone moves aside before and after they meet. */
const ASIDE = 1.4;
/** Below this one is not seen and in nobody's way. */
const SEEN = 0.12;
const SWEEPS = 60;
/** What one entry holds: offset, turn, amount of walking (-1: as it was), metres walked. */
const FIELDS = 5;

const planned = new WeakMap<StageLayout, Solids>();

interface Track {
  /** As blocking.ts has them, and as they are led. */
  rawX: Float64Array;
  rawZ: Float64Array;
  x: Float64Array;
  z: Float64Array;
  yaw: Float64Array;
  /** Height above the ground (a dais, the bottom of the well). */
  lift: Float64Array;
  vis: Float64Array;
  r: Float64Array;
  /** Belongs into what stands there: a throne, a couch, the well. */
  seat: Uint8Array;
  still: Uint8Array;
  timelapse: Uint8Array;
  /** How readily they give way. */
  yields: number;
}

export class Ways {
  constructor(
    private readonly layout: StageLayout,
    private readonly duration: number,
    private readonly rows: number,
    private readonly table: Float32Array,
    private readonly ids: ReadonlyMap<string, number>,
  ) {}

  /** The number of an actor's first member. */
  first(id: string): number {
    return this.ids.get(id) ?? 0;
  }

  /** Leads a figure that blocking.ts has just placed. `who`: its number among all of the shot's figures. */
  lead(who: number, time: number, f: FigureState): void {
    const { table, rows } = this;
    const at = clamp01(time / this.duration) * (rows - 1);
    const k = Math.min(rows - 2, Math.floor(at));
    const t = at - k;
    const a = (who * rows + k) * FIELDS;
    const b = a + FIELDS;
    const dx = table[a] + (table[b] - table[a]) * t;
    const dz = table[a + 1] + (table[b + 1] - table[a + 1]) * t;
    if (dx !== 0 || dz !== 0) {
      f.y -= this.layout.ground(f.x, f.z);
      f.x += dx;
      f.z += dz;
      f.y += this.layout.ground(f.x, f.z);
    }
    f.yaw = wrapAngle(f.yaw + table[a + 2] + wrapAngle(table[b + 2] - table[a + 2]) * t);
    if (table[a + 3] >= 0 && table[b + 3] >= 0) {
      f.walk = table[a + 3] + (table[b + 3] - table[a + 3]) * t;
      f.walkPhase = ((table[a + 4] + (table[b + 4] - table[a + 4]) * t) / STRIDE) * Math.PI * 2 + f.seed * 6.28;
    }
  }
}

/** Walks for which no way was found; they go straight. For the tests. */
export const lost: string[] = [];

export function planWays(layout: StageLayout, shot: Pick<ShotDef, 'duration' | 'actors'>, place: Place): Ways {
  const { duration, actors } = shot;
  const fast = Object.values(actors).some((keys) => keys.some((key) => key.timelapse));
  const rows = Math.max(3, Math.ceil(duration / (fast ? STEP_FAST : STEP)) + 1);
  const dt = duration / (rows - 1);
  const ids = new Map<string, number>();
  const tracks: Track[] = [];
  const fig = createFigureState();
  for (const id in actors) {
    const def = layout.cast[id];
    const keys = actors[id];
    if (!def || !keys.length) continue;
    ids.set(id, tracks.length);
    for (let j = 0; j < (def.count ?? 1); j++) {
      const f64 = (): Float64Array => new Float64Array(rows);
      const t: Track = { rawX: f64(), rawZ: f64(), x: f64(), z: f64(), yaw: f64(), lift: f64(), vis: f64(), r: f64(), seat: new Uint8Array(rows), still: new Uint8Array(rows), timelapse: new Uint8Array(rows), yields: def.kind === 'joseph' || def.kind === 'jacob' ? 0.3 : 1 };
      for (let k = 0; k < rows; k++) {
        const u = k / (rows - 1);
        evaluateMember({ layout, duration }, id, def, keys, j, u, fig);
        t.rawX[k] = t.x[k] = fig.x;
        t.rawZ[k] = t.z[k] = fig.z;
        t.yaw[k] = fig.yaw;
        t.lift[k] = fig.y - layout.ground(fig.x, fig.z);
        t.vis[k] = fig.vis;
        t.r[k] = PERSON_SHAPE[0][1] * fig.scale;
        const [a, b] = legAt(keys, u);
        t.seat[k] = layout.marks[a.at]?.seat && layout.marks[b.at]?.seat ? 1 : 0;
        t.timelapse[k] = a.timelapse && a !== b ? 1 : 0;
      }
      for (let k = 0; k < rows; k++) {
        const [a, b] = [Math.max(0, k - 1), Math.min(rows - 1, k + 1)];
        t.still[k] = Math.hypot(t.rawX[b] - t.rawX[a], t.rawZ[b] - t.rawZ[a]) < 0.02 * (b - a) * dt ? 1 : 0;
      }
      tracks.push(t);
    }
  }

  let plan = planned.get(layout);
  if (!plan) planned.set(layout, (plan = new Solids(layout.ground, [...layout.obstacles, ...(layout.ledges ?? [])])));
  /** Whether someone whose feet are `lift` above the ground would touch something. */
  const taken = (x: number, z: number, r: number, lift: number): boolean => place.solids.hitBy(x, z, r, lift) || (lift < 0.3 && plan!.hit(x, z, r));

  tracks.forEach((t, i) => {
    if (!leadAround(t, rows, taken)) lost.push(`${layout.id} ${[...ids].filter(([, first]) => first <= i).pop()![0]} ${i}`);
  });
  keepApart(tracks, rows, dt, place, taken);

  const table = new Float32Array(tracks.length * rows * FIELDS);
  tracks.forEach((t, who) => {
    let walked = 0;
    const turn = new Float64Array(rows);
    for (let k = 0; k < rows; k++) {
      const [a, b] = [Math.max(0, k - 1), Math.min(rows - 1, k + 1)];
      const [vx, vz] = [t.x[b] - t.x[a], t.z[b] - t.z[a]];
      const speed = Math.hypot(vx, vz) / ((b - a) * dt);
      turn[k] = speed > 0.01 ? wrapAngle(Math.atan2(vx, vz) - t.yaw[k]) * smoothstep(0.25, 0.8, speed) : 0;
      if (k) walked += Math.hypot(t.x[k] - t.x[k - 1], t.z[k] - t.z[k - 1]);
      const o = (who * rows + k) * FIELDS;
      table[o] = t.x[k] - t.rawX[k];
      table[o + 1] = t.z[k] - t.rawZ[k];
      table[o + 3] = t.timelapse[k] ? -1 : clamp01(speed / 0.9);
      table[o + 4] = walked;
    }
    for (let k = 0; k < rows; k++) {
      let [s, c] = [0, 0];
      for (let d = -2; d <= 2; d++) {
        const v = turn[Math.max(0, Math.min(rows - 1, k + d))];
        s += Math.sin(v) * (3 - Math.abs(d));
        c += Math.cos(v) * (3 - Math.abs(d));
      }
      table[(who * rows + k) * FIELDS + 2] = Math.atan2(s, c);
    }
  });
  return new Ways(layout, duration, rows, table, ids);
}

/** The two keys someone is between. */
function legAt(keys: readonly ActorKey[], x: number): [ActorKey, ActorKey] {
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].t) i++;
  const [a, b] = [keys[i], keys[Math.min(i + 1, keys.length - 1)]];
  return x <= a.t ? [a, a] : x >= b.t ? [b, b] : [a, b];
}

type Taken = (x: number, z: number, r: number, lift: number) => boolean;

/** The free place nearest to a point. */
function nearest(x: number, z: number, blocked: (x: number, z: number) => boolean, far: number): XZ | null {
  for (let r = 0.05; r <= far; r += 0.08) {
    const n = Math.max(8, Math.ceil(r * 24));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (!blocked(x + Math.sin(a) * r, z + Math.cos(a) * r)) return [x + Math.sin(a) * r, z + Math.cos(a) * r];
    }
  }
  return null;
}

/** Where someone stands in something they step out of it; where they walk through something they go round. */
function leadAround(t: Track, rows: number, taken: Taken): boolean {
  let all = true;
  const out = (k: number): XZ => {
    const { r, lift } = t;
    if (t.seat[k] || !taken(t.rawX[k], t.rawZ[k], r[k], lift[k])) return [t.rawX[k], t.rawZ[k]];
    return nearest(t.rawX[k], t.rawZ[k], (x, z) => taken(x, z, r[k] + 0.04, lift[k]), 4) ?? [t.rawX[k], t.rawZ[k]];
  };
  for (let i = 0; i < rows; ) {
    let j = i;
    while (j + 1 < rows && t.still[j + 1] === t.still[i]) j++;
    if (t.still[i]) {
      const [x, z] = out(i);
      for (let k = i; k <= j; k++) [t.x[k], t.z[k]] = [x, z];
    } else {
      const [from, to] = [Math.max(0, i - 1), Math.min(rows - 1, j + 1)];
      all = walk(t, from, to, i > 0 ? [t.x[from], t.z[from]] : out(from), out(to), taken) && all;
    }
    i = j + 1;
  }
  return all;
}

/** One walk, from entry `i` to entry `j`, between two places that are free. */
function walk(t: Track, i: number, j: number, from: XZ, to: XZ, taken: Taken): boolean {
  const lift = Math.max(t.lift[i], t.lift[j]);
  const r = Math.max(t.r[i], t.r[j]);
  const line: XZ[] = [from];
  for (let k = i + 1; k < j; k++) {
    const [x, z] = line[line.length - 1];
    if (Math.hypot(t.rawX[k] - x, t.rawZ[k] - z) > 0.4) line.push([t.rawX[k], t.rawZ[k]]);
  }
  line.push(to);
  const blocked = (wide: number) => (x: number, z: number): boolean => taken(x, z, wide, lift);
  // Out of a seat, and into one, as before.
  const head: XZ[] = [];
  const tail: XZ[] = [];
  while (line.length > 1 && t.seat[i] && blocked(r)(...line[0])) head.push(line.shift()!);
  while (line.length > 1 && t.seat[j] && blocked(r)(...line[line.length - 1])) tail.unshift(line.pop()!);
  let way: XZ[] | null = line;
  if (line.some((p, k) => k > 0 && !straight(line[k - 1], p, blocked(r), r))) {
    way = null;
    for (const wide of [r + 0.12, r + 0.05, r]) {
      if (blocked(wide)(...line[0]) || blocked(wide)(...line[line.length - 1])) continue;
      way = cleared(line, blocked(wide), wide, { cell: 0.25, pad: 4 }) ?? cleared(line, blocked(wide), wide, { cell: 0.4, pad: 12 });
      if (way) break;
    }
  }
  if (!way) return false;
  way = [...head, ...way, ...tail];
  // As fast, at each part of the way, as they were on the straight one.
  const gone = new Float64Array(j - i + 1);
  for (let k = i + 1; k <= j; k++) gone[k - i] = gone[k - i - 1] + Math.hypot(t.rawX[k] - t.rawX[k - 1], t.rawZ[k] - t.rawZ[k - 1]);
  const lengths = [0];
  for (let k = 1; k < way.length; k++) lengths.push(lengths[k - 1] + Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]));
  const long = lengths[lengths.length - 1];
  let s = 1;
  for (let k = i; k <= j; k++) {
    const d = (gone[k - i] / Math.max(1e-6, gone[j - i])) * long;
    while (s < way.length - 1 && lengths[s] < d) s++;
    const e = clamp01((d - lengths[s - 1]) / Math.max(1e-6, lengths[s] - lengths[s - 1]));
    t.x[k] = way[s - 1][0] + (way[s][0] - way[s - 1][0]) * e;
    t.z[k] = way[s - 1][1] + (way[s][1] - way[s - 1][1]) * e;
  }
  return true;
}

/** Moves people aside where they would walk or stand in each other or in an animal. */
function keepApart(tracks: Track[], rows: number, dt: number, place: Place, taken: Taken): void {
  const beasts: Array<Array<{ x: number; z: number; r: number }>> = [];
  for (let k = 0; k < rows; k++) {
    const here: Array<{ x: number; z: number; r: number }> = [];
    for (const h of place.herds(k / (rows - 1))) {
      for (let i = 0; i < h.at.length; i += 6) {
        if (h.at[i + 5] < 0.2) continue;
        for (const [ahead, r] of h.shape) here.push({ x: h.at[i] + Math.sin(h.at[i + 3]) * ahead * h.at[i + 4], z: h.at[i + 2] + Math.cos(h.at[i + 3]) * ahead * h.at[i + 4], r: r * h.at[i + 4] });
      }
    }
    beasts.push(here);
  }
  const reach = Math.ceil(ASIDE / dt);
  const ease = (d: number): number => (d >= reach ? 0 : 0.5 + 0.5 * Math.cos((d / reach) * Math.PI));
  /** Moves someone by (x, z) from entry a to entry b, and gently before and after. */
  const shift = (t: Track, a: number, b: number, x: number, z: number): void => {
    for (let k = Math.max(0, a - reach); k <= Math.min(rows - 1, b + reach); k++) {
      if (t.seat[k]) continue;
      const w = ease(k < a ? a - k : k > b ? k - b : 0);
      t.x[k] += x * w;
      t.z[k] += z * w;
    }
  };
  const readiness = (t: Track, k: number): number => (t.seat[k] ? 0 : t.yields * (t.still[k] ? 0.4 : 1));
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    let worst = 0;
    for (let i = 0; i < tracks.length; i++) {
      const a = tracks[i];
      for (let j = i + 1; j < tracks.length; j++) {
        const b = tracks[j];
        const met = (k: number): number => (a.vis[k] < SEEN || b.vis[k] < SEEN || Math.abs(a.lift[k] - b.lift[k]) > 1.2 ? 0 : a.r[k] + b.r[k] + GAP - Math.hypot(a.x[k] - b.x[k], a.z[k] - b.z[k]));
        for (let k = 0; k < rows; k++) {
          if (met(k) <= 0.01) continue;
          let [end, close] = [k, k];
          while (end + 1 < rows && met(end + 1) > 0.01) if (met(++end) > met(close)) close = end;
          worst = Math.max(worst, met(close));
          // Sideways where they pass, straight apart where they stand or go together.
          const [dx, dz] = [a.x[close] - b.x[close], a.z[close] - b.z[close]];
          const [k0, k1] = [Math.max(0, close - 1), Math.min(rows - 1, close + 1)];
          const [vx, vz] = [a.x[k1] - b.x[k1] - (a.x[k0] - b.x[k0]), a.z[k1] - b.z[k1] - (a.z[k0] - b.z[k0])];
          const v = Math.hypot(vx, vz) / ((k1 - k0) * dt);
          let [nx, nz] = [dx, dz];
          if (v > 0.35) {
            const side = Math.sign(dx * vz - dz * vx) || ((i + j) % 2 ? 1 : -1);
            [nx, nz] = [vz * side, -vx * side];
          }
          let l = Math.hypot(nx, nz);
          if (l < 1e-4) [nx, nz, l] = [Math.sin(i * 2.4 + j), Math.cos(i * 2.4 + j), 1];
          [nx, nz] = [nx / l, nz / l];
          let need = 0;
          for (let q = k; q <= end; q++) {
            const along = (a.x[q] - b.x[q]) * nx + (a.z[q] - b.z[q]) * nz;
            const across = (a.x[q] - b.x[q]) * nz - (a.z[q] - b.z[q]) * nx;
            const room = a.r[q] + b.r[q] + GAP;
            need = Math.max(need, Math.sqrt(Math.max(0, room * room - across * across)) - along);
          }
          need = Math.min(need, 0.5);
          const [wa, wb] = [readiness(a, close), readiness(b, close)];
          if (wa + wb > 0) {
            shift(a, k, end, (nx * need * wa) / (wa + wb), (nz * need * wa) / (wa + wb));
            shift(b, k, end, (-nx * need * wb) / (wa + wb), (-nz * need * wb) / (wa + wb));
          }
          k = end;
        }
      }
      // Animals keep to their way.
      for (let k = 0; k < rows; k++) {
        if (a.vis[k] < SEEN || a.seat[k]) continue;
        for (const o of beasts[k]) {
          const [dx, dz] = [a.x[k] - o.x, a.z[k] - o.z];
          const d = Math.hypot(dx, dz);
          const deep = a.r[k] + o.r + GAP - d;
          if (deep <= 0.01) continue;
          worst = Math.max(worst, deep);
          const l = d || 1;
          shift(a, k, k, (d ? dx / l : 1) * Math.min(deep, 0.3) * 0.6, (dz / l) * Math.min(deep, 0.3) * 0.6);
        }
      }
      worst = Math.max(worst, offWalls(a, rows, taken));
    }
    if (worst < 0.05) break;
  }
  // The walls have the last word.
  for (const t of tracks) for (let i = 0; i < 12 && offWalls(t, rows, taken) > 0; i++);
}

/** Moves someone out of the walls they were moved into, or would cut a corner of; how far at most. */
function offWalls(t: Track, rows: number, taken: Taken): number {
  let most = 0;
  for (let e = 0; e < rows * 2 - 1; e++) {
    const k = e >> 1;
    const n = k + (e & 1);
    if (t.vis[k] < SEEN || t.seat[k] || t.seat[n]) continue;
    if (e & 1 && t.still[k]) continue;
    const [px, pz] = [(t.x[k] + t.x[n]) / 2, (t.z[k] + t.z[n]) / 2];
    if (!taken(px, pz, t.r[k] - 0.02, t.lift[k])) continue;
    const p = nearest(px, pz, (x, z) => taken(x, z, t.r[k] + 0.02, t.lift[k]), 1.6);
    if (!p) continue;
    const [x, z] = [p[0] - px, p[1] - pz];
    most = Math.max(most, Math.hypot(x, z));
    for (let q = Math.max(0, k - 3); q <= Math.min(rows - 1, n + 3); q++) {
      if (t.seat[q]) continue;
      const w = 1 - (q < k ? k - q : q > n ? q - n : 0) / 4;
      t.x[q] += x * w;
      t.z[q] += z * w;
    }
  }
  return most;
}
