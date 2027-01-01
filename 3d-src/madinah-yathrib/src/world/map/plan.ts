/**
 * What people made of the oasis, worked out from the geography: the lanes of every
 * quarter, its houses, courtyards and tower-houses along them, and the walled palm
 * gardens around. The quarters lie where the maps have them; how the lanes run and where
 * each single house stands is invented, always in the same way.
 *
 * For the time after the Prophet's arrival the same oasis is laid out first and then
 * changed (`later`): what stood before stays where it was.
 */
import { era } from '../../core/era';
import { TAU, mulberry32 } from '../../core/math';
import { FIELD_MARK, bedAt, curve, dig, laneEdge, lavaIn, till, tread, treadPlace } from '../cover';
import { terrainHeight, terrainSlope } from '../terrainHeight';
import { type Building, type Side, makeBuilding, makeTower, toWorld } from '../town/building';
import { BAQI, BRIDGE, DRYING_FLOOR, HILLS, KAB_FORT, MARKETS, NEW_MARKET, NEW_MARKET_HALF, ROADS, SAQIFA, SETTLEMENTS, TRENCH, WELLS, type Settlement, type XZ } from './geography';
import { DOORS, PARTS, ROUND, SITE, onSite } from './mosque';

/** A walled garden of date palms, as nearly every family had one. */
export interface Garden {
  x: number;
  z: number;
  w: number;
  d: number;
  yaw: number;
  /** The side its gate is in: 0 = -z, 1 = +x, 2 = +z, 3 = -x of its own axes. */
  gate: Side;
  /** Where its well is, on its own axes. */
  well: readonly [number, number] | null;
  seed: number;
}

/** An open field of barley, wheat or clover, without a wall. */
export interface Field {
  x: number;
  z: number;
  w: number;
  d: number;
  yaw: number;
  crop: keyof typeof FIELD_MARK;
}

export interface Lane {
  line: XZ[];
  half: number;
  /** A road from quarter to quarter, not a lane within one. */
  road: boolean;
}

export interface Plan {
  lanes: Lane[];
  buildings: Building[];
  /** Tower-houses by quarter, in the order they were built. */
  towers: Map<string, Building[]>;
  gardens: Garden[];
  fields: Field[];
  /** Houses of which only broken walls are left. */
  ruins: Building[];
}

interface Rect {
  x: number;
  z: number;
  hw: number;
  hd: number;
  yaw: number;
}

/** Rectangles that may not overlap. */
class Taken {
  private readonly grid = new Map<number, Rect[]>();

  private *cells(r: Rect, more: number): Generator<number> {
    const l = Math.hypot(r.hw, r.hd) + more;
    for (let i = Math.floor((r.x - l) / 50); i <= Math.floor((r.x + l) / 50); i++) for (let j = Math.floor((r.z - l) / 50); j <= Math.floor((r.z + l) / 50); j++) yield (i + 4096) * 8192 + j + 4096;
  }

  add(r: Rect): void {
    for (const k of this.cells(r, 0)) {
      const at = this.grid.get(k);
      if (at) at.push(r);
      else this.grid.set(k, [r]);
    }
  }

  free(r: Rect, gap: number): boolean {
    for (const k of this.cells(r, gap)) for (const o of this.grid.get(k) ?? []) if (overlap(r, o, gap)) return false;
    return true;
  }
}

function overlap(a: Rect, b: Rect, gap: number): boolean {
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const reach = Math.hypot(a.hw, a.hd) + Math.hypot(b.hw, b.hd) + gap;
  if (dx * dx + dz * dz > reach * reach) return false;
  for (const r of [a, b]) {
    const o = r === a ? b : a;
    const [c, s] = [Math.cos(r.yaw), Math.sin(r.yaw)];
    const [oc, os] = [Math.cos(o.yaw - r.yaw), Math.sin(o.yaw - r.yaw)];
    const along = Math.abs(dx * c - dz * s) - r.hw - Math.abs(oc) * o.hw - Math.abs(os) * o.hd;
    const across = Math.abs(dx * s + dz * c) - r.hd - Math.abs(os) * o.hw - Math.abs(oc) * o.hd;
    if (along > gap || across > gap) return false;
  }
  return true;
}

/** Points along the edge of a rectangle, no more than `step` apart. */
function* rim(r: Rect, step: number): Generator<XZ> {
  for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
    const n = Math.ceil((Math.abs(bx - ax) * r.hw + Math.abs(bz - az) * r.hd) / step);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      yield toWorld({ x: r.x, z: r.z, rot: r.yaw }, (ax + (bx - ax) * t) * r.hw, (az + (bz - az) * t) * r.hd);
    }
  }
}

/** Metres from a point to the trench, as it is drawn on the map. */
function toTrench(x: number, z: number): number {
  let far = Infinity;
  for (const line of TRENCH) {
    for (let i = 0; i < line.length - 1; i++) {
      const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
      const [dx, dz] = [bx - ax, bz - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      far = Math.min(far, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
  }
  return far;
}

function build(): Plan {
  let rng = mulberry32(622);
  const lanes: Lane[] = [];
  const buildings: Building[] = [];
  const towers = new Map<string, Building[]>();
  const gardens: Garden[] = [];
  const taken = new Taken();
  const lane = (p: readonly XZ[], half: number, road: boolean, stray: number): void => {
    // Straight over the bridge.
    const line = curve(p, 14, stray).map(([x, z]): XZ => (Math.abs(z - BRIDGE.z) < 48 && Math.abs(x - BRIDGE.x) < 40 ? [BRIDGE.x, z] : [x, z]));
    lanes.push({ line, half, road });
    tread(line, half);
  };

  // --------------------------------------------------------------- ways
  for (const r of ROADS) lane(r, 1.9, true, 7);
  for (const s of SETTLEMENTS) {
    const near = ROADS.flatMap((r) => r.filter(([x, z]) => Math.hypot(x - s.x, z - s.z) < s.r * 3 && (x !== s.x || z !== s.z)).map(([x, z]) => Math.atan2(z - s.z, x - s.x)));
    const rays = 2 + Math.round(s.r / 55);
    const used = [...near];
    const ends: XZ[] = [];
    for (let i = 0, tries = 0; i < rays && tries < 60; tries++) {
      const a = rng() * TAU;
      if (used.some((u) => Math.abs(Math.atan2(Math.sin(a - u), Math.cos(a - u))) < 0.62)) continue;
      used.push(a);
      i++;
      const bend = (rng() - 0.5) * 0.7;
      const l = s.r * (0.72 + rng() * 0.25);
      const p = (t: number): XZ => [s.x + Math.cos(a + bend * t) * l * t, s.z + Math.sin(a + bend * t) * l * t];
      lane([[s.x, s.z], p(0.35), p(0.7), p(1)], 1.25, false, 3);
      ends.push(p(0.62));
    }
    if (s.r >= 100) {
      // A lane that joins the others on part of a round.
      const from = rng() * TAU;
      const p: XZ[] = [];
      for (let k = 0; k <= 7; k++) {
        const a = from + (k / 7) * TAU * (0.45 + 0.2 * (s.r / 200));
        const r = s.r * (0.52 + 0.1 * Math.sin(k * 1.9 + from));
        p.push([s.x + Math.cos(a) * r, s.z + Math.sin(a) * r]);
      }
      lane(p, 1.15, false, 4);
    }
  }

  // --------------------------------------------------------------- kept free
  taken.add({ x: DRYING_FLOOR.x, z: DRYING_FLOOR.z, hw: DRYING_FLOOR.half[0] + 7, hd: DRYING_FLOOR.half[1] + 7, yaw: DRYING_FLOOR.yaw });
  taken.add({ x: BAQI.x, z: BAQI.z, hw: BAQI.rx * 0.9, hd: BAQI.rz * 0.9, yaw: 0 });
  taken.add({ x: BRIDGE.x, z: BRIDGE.z, hw: 16, hd: 34, yaw: 0 });
  taken.add({ x: SAQIFA[0], z: SAQIFA[1], hw: 11, hd: 9, yaw: 0 });
  for (const w of WELLS) if (!w.garden) taken.add({ x: w.x, z: w.z, hw: 9, hd: 9, yaw: 0 });
  for (const m of MARKETS) taken.add({ x: m.x, z: m.z, hw: 20, hd: 18, yaw: 0 });
  for (const h of HILLS) if (!h.far && h.id !== 'uhud' && h.id !== 'jamma') taken.add({ x: h.x, z: h.z, hw: 45, hd: 38, yaw: 0 });
  for (const s of SETTLEMENTS) if (s.id !== 'malik') taken.add({ x: s.x, z: s.z, hw: 9, hd: 9, yaw: 0 });
  // Anas relates that no house stood between the mosque and Sal' (Sahih al-Bukhari 1014).
  for (let t = 0.14; t < 0.86; t += 0.06) taken.add({ x: -1240 * t, z: -1000 * t, hw: 48, hd: 5, yaw: -0.679 });

  const ground = terrainHeight;
  const sound = (r: Rect, lava: boolean): boolean => {
    if (terrainSlope(r.x, r.z, 7) > 0.17) return false;
    // Close enough together that no lane slips through between two points.
    for (const [x, z] of rim(r, 1.8)) if (laneEdge(x, z) < 0.35 || bedAt(x, z) < 13 || (!lava && lavaIn(x, z) > -4)) return false;
    return true;
  };

  // --------------------------------------------------------------- tower-houses
  const tower = (id: string, x: number, z: number, side: number, h: number): Building | null => {
    const rot = rng() * TAU;
    const r: Rect = { x, z, hw: side / 2, hd: (side * 0.94) / 2, yaw: rot };
    const list = towers.get(id) ?? [];
    towers.set(id, list);
    if (!taken.free(r, 2)) return null;
    const b = makeTower(buildings.length, { x, z, rot, w: side, d: side * 0.94, h, side: Math.floor(rng() * 4) as Side }, ground, rng);
    taken.add(r);
    buildings.push(b);
    list.push(b);
    return b;
  };
  for (const s of SETTLEMENTS) {
    if (typeof s.towers !== 'number') {
      for (const [x, z] of s.towers) tower(s.id, x, z, 11 + rng() * 2.5, 10.5 + rng() * 2.4);
      continue;
    }
    for (let i = 0, tries = 0; i < s.towers && tries < 400; tries++) {
      const a = rng() * TAU;
      const d = (0.16 + rng() * 0.62) * s.r;
      const [x, z] = [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d];
      const size = 9 + rng() * 4;
      if (!sound({ x, z, hw: size / 2 + 1, hd: size / 2 + 1, yaw: 0 }, true)) continue;
      if (tower(s.id, x, z, size, 8.6 + rng() * 3.6)) i++;
    }
  }
  tower('kab', KAB_FORT[0], KAB_FORT[1], 15.5, 9.4);

  // --------------------------------------------------------------- gardens of the named wells
  const plant = (s: { x: number; z: number }, x: number, z: number, w: number, d: number, yaw: number, well: Garden['well'], seed: number): void => {
    // The gate looks toward the houses.
    const [c, q] = [Math.cos(yaw), Math.sin(yaw)];
    const [lx, lz] = [(s.x - x) * c - (s.z - z) * q, (s.x - x) * q + (s.z - z) * c];
    const gate = (Math.abs(lx) / w > Math.abs(lz) / d ? (lx > 0 ? 1 : 3) : lz > 0 ? 2 : 0) as Side;
    gardens.push({ x, z, w, d, yaw, gate, well, seed });
    taken.add({ x, z, hw: w / 2, hd: d / 2, yaw });
  };
  /** Whether no lane or valley runs through the middle of it. */
  const whole = (r: Rect): boolean => {
    let open = laneEdge(r.x, r.z) > 2 && bedAt(r.x, r.z) > 13;
    for (const [px, pz] of rim({ ...r, hw: r.hw / 2, hd: r.hd / 2 }, 9)) open &&= laneEdge(px, pz) > 2 && bedAt(px, pz) > 13 && lavaIn(px, pz) < -4;
    return open;
  };
  for (const wl of WELLS) {
    if (!wl.garden) continue;
    const near = [...SETTLEMENTS].sort((a, b) => Math.hypot(a.x - wl.x, a.z - wl.z) - Math.hypot(b.x - wl.x, b.z - wl.z))[0];
    for (let tries = 0; ; tries++) {
      if (tries > 4000) throw new Error(`No room for the garden of ${wl.id}`);
      const [w, d, yaw] = [70 + rng() * 34 - tries * 0.008, 58 + rng() * 24 - tries * 0.006, rng() * TAU];
      const well: [number, number] = [(rng() < 0.5 ? -1 : 1) * (w / 2 - 9 - rng() * 5), (rng() < 0.5 ? -1 : 1) * (d / 2 - 13 - rng() * 3)];
      const [ox, oz] = toWorld({ x: 0, z: 0, rot: yaw }, ...well);
      const r: Rect = { x: wl.x - ox, z: wl.z - oz, hw: w / 2, hd: d / 2, yaw };
      if (!taken.free(r, 3.4) || !sound(r, false) || !whole(r)) continue;
      plant(near, r.x, r.z, w, d, yaw, well, rng());
      break;
    }
  }

  // --------------------------------------------------------------- houses
  const placeHouse = (s: Settlement, x: number, z: number, dx: number, dz: number, half: number, more: { w?: number; d?: number; storeys?: number; name?: string; pale?: boolean } = {}): Building | null => {
    const compound = more.w === undefined && rng() < 0.42;
    const w = more.w ?? (compound ? 10.5 + rng() * 6 : 5 + rng() * 4.4);
    const d = more.d ?? (compound ? 9.5 + rng() * 5 : 4.6 + rng() * 2.6);
    const off = half + 0.7 + rng() * rng() * 3.2 + d / 2;
    const [cx, cz] = [x + dx * off, z + dz * off];
    const rot = Math.atan2(-dx, -dz) + (rng() - 0.5) * 0.16;
    const r: Rect = { x: cx, z: cz, hw: w / 2, hd: d / 2, yaw: rot };
    if (!taken.free(r, rng() < 0.3 ? 0.35 : 1.5) || !sound(r, true)) return null;
    const b = makeBuilding(buildings.length, { x: cx, z: cz, rot, w, d, side: 2, compound, storeys: more.storeys ?? (rng() < 0.14 ? 2 : 1), roof: 'flat', detail: 'low' }, ground, rng);
    b.pale = more.pale ?? rng() < 0.1;
    b.name = more.name;
    b.quarter = s.id;
    taken.add(r);
    buildings.push(b);
    return b;
  };
  const malik = SETTLEMENTS[0];
  // The house of Abu Ayyub stood south-east of the drying floor and had an upper storey.
  placeHouse(malik, 31, 26, 0.62, 0.78, 0, { w: 8.4, d: 7.2, storeys: 2, name: 'abu-ayyub', pale: true });
  for (const s of SETTLEMENTS) {
    const along: Array<{ x: number; z: number; dx: number; dz: number; half: number; order: number }> = [];
    for (const l of lanes) {
      for (let i = 0; i < l.line.length - 1; i++) {
        const [[ax, az], [bx, bz]] = [l.line[i], l.line[i + 1]];
        const len = Math.hypot(bx - ax, bz - az) || 1;
        for (let t = 0; t < len; t += 5) {
          const [x, z] = [ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len];
          const far = Math.hypot(x - s.x, z - s.z);
          if (far > s.r) continue;
          for (const side of [1, -1]) along.push({ x, z, dx: (-(bz - az) / len) * side, dz: ((bx - ax) / len) * side, half: l.half, order: far * (0.55 + rng() * 0.9) });
        }
      }
    }
    along.sort((a, b) => a.order - b.order);
    let left = s.houses;
    for (let round = 0; round < 3 && left > 0; round++) for (const p of along) if (left > 0 && placeHouse(s, p.x, p.z, p.dx, p.dz, p.half + round * 11)) left--;
  }

  // --------------------------------------------------------------- gardens
  const wet: Partial<Record<string, number>> = { quba: 30, qurayza: 22, nadir: 24, malik: 17, adi: 14, mazin: 14, khudra: 14, bayada: 15, harith: 20, umayya: 16, salim: 15, salima: 15, haritha: 11, ashhal: 11, jurf: 16, urayd: 11, qaynuqa: 9, zubala: 6, ratij: 5, shaykhayn: 4 };
  for (const s of SETTLEMENTS) {
    let left = wet[s.id] ?? 10;
    const turn = rng() * TAU;
    for (let tries = 0; tries < 1700 && left > 0; tries++) {
      const a = rng() * TAU;
      const far = s.r * (0.55 + rng() * 0.3) + tries * 0.28 + rng() * 60;
      const [x, z] = [s.x + Math.cos(a) * far, s.z + Math.sin(a) * far];
      const small = tries > 900 ? 0.6 : tries > 420 ? 0.78 : 1;
      const [w, d] = [(52 + rng() * 58) * small, (44 + rng() * 40) * small];
      const yaw = turn + (rng() - 0.5) * 0.35 + (rng() < 0.5 ? Math.PI / 2 : 0);
      const r: Rect = { x, z, hw: w / 2, hd: d / 2, yaw };
      if (!taken.free(r, 3.4) || !sound(r, false) || lavaIn(x, z) > -10) continue;
      if (!whole(r)) continue;
      const well: Garden['well'] = rng() < 0.42 ? [(rng() < 0.5 ? -1 : 1) * (w / 2 - 9 - rng() * 5), (rng() < 0.5 ? -1 : 1) * (d / 2 - 13 - rng() * 3)] : null;
      plant(s, x, z, w, d, yaw, well, rng());
      left--;
    }
  }

  // --------------------------------------------------------------- open fields
  // They lie farther out than the gardens, in strips side by side that share their banks.
  const fields: Field[] = [];
  for (const s of SETTLEMENTS) {
    let left = Math.round((wet[s.id] ?? 10) * 0.75);
    for (let tries = 0; tries < 700 && left > 0; tries++) {
      const a = rng() * TAU;
      const far = s.r * (0.8 + rng() * 0.4) + 30 + tries * 0.5 + rng() * 120;
      const [x, z] = [s.x + Math.cos(a) * far, s.z + Math.sin(a) * far];
      const yaw = rng() * TAU;
      const [w, d, strips] = [34 + rng() * 40, 14 + rng() * 12, 2 + Math.floor(rng() * 4)];
      let laid = 0;
      for (let k = 0; k < strips; k++) {
        const [fx, fz] = toWorld({ x, z, rot: yaw }, (rng() - 0.5) * 9, (k - (strips - 1) / 2) * (d + 1.8));
        const r: Rect = { x: fx, z: fz, hw: w / 2, hd: d / 2, yaw };
        if (!taken.free(r, 0.6) || !sound(r, false)) continue;
        let open = true;
        for (const [px, pz] of rim({ ...r, hw: w / 3, hd: d / 4 }, 9)) open &&= laneEdge(px, pz) > 2 && bedAt(px, pz) > 13 && lavaIn(px, pz) < -6;
        if (!open) continue;
        const crop = rng() < 0.5 ? 'clover' : 'barley';
        fields.push({ x: fx, z: fz, w, d, yaw, crop });
        taken.add(r);
        laid++;
      }
      if (laid) left--;
    }
  }

  // --------------------------------------------------------------- after the Hijrah
  /** What the years after the Prophet's arrival changed. Everything else stays as it was. */
  const later = (): Building[] => {
    rng = mulberry32(630);
    // The market was laid out on open ground, and the trench dug, where there had been a few fields.
    const market: Rect = { x: NEW_MARKET.x, z: NEW_MARKET.z, hw: NEW_MARKET_HALF[0], hd: NEW_MARKET_HALF[1], yaw: 0 };
    const goes = (r: Rect): boolean => overlap(r, market, 3) || toTrench(r.x, r.z) < Math.hypot(r.hw, r.hd) + 13;
    for (const list of [gardens, fields] as Array<Array<Garden | Field>>) for (let i = list.length - 1; i >= 0; i--) if (goes({ x: list[i].x, z: list[i].z, hw: list[i].w / 2, hd: list[i].d / 2, yaw: list[i].yaw })) list.splice(i, 1);
    taken.add(market);
    // Ways to the market: from the road past the shelter of Banu Sa'ida, and on toward the north.
    lane([[-272, -318], [-345, -330], [-400, -326], [NEW_MARKET.x, NEW_MARKET.z]], 1.9, false, 2);
    lane([[NEW_MARKET.x, NEW_MARKET.z], [-431, -372], [-398, -430], [-389, -494]], 1.6, false, 2);
    // A way around the mosque, where the roads used to meet upon its ground.
    const mosque = PARTS.map(({ x, z, half, yaw }): Rect => ({ x, z, hw: half[0], hd: half[1], yaw }));
    const upon = ([px, pz]: XZ, more: number): boolean => mosque.some((r) => overlap(r, { x: px, z: pz, hw: 0, hd: 0, yaw: 0 }, more));
    const round = curve(ROUND, 5, 0, true);
    round.push(round[0]);
    for (const l of lanes) {
      for (const end of ['first', 'last'] as const) {
        const take = (): XZ | undefined => (end === 'first' ? l.line.shift() : l.line.pop());
        let cut = false;
        while (l.line.length > 2 && upon(l.line[end === 'first' ? 0 : l.line.length - 1], 4.2)) cut = take() !== undefined;
        if (!cut) continue;
        const [px, pz] = l.line[end === 'first' ? 0 : l.line.length - 1];
        const near = round.reduce((a, b) => (Math.hypot(b[0] - px, b[1] - pz) < Math.hypot(a[0] - px, a[1] - pz) ? b : a));
        tread([[px, pz], near], l.half);
        if (end === 'first') l.line.unshift(near);
        else l.line.push(near);
      }
    }
    lanes.push({ line: round, half: 1.5, road: false });
    tread(round, 1.5);
    for (const r of mosque) treadPlace(r.x, r.z, r.hw, r.hd, r.yaw);
    for (const d of DOORS) {
      const [ox, oz] = d.id === 'north' ? [0, -4] : [d.id === 'west' ? -4 : 12, 0];
      tread([onSite(d.x, d.z), onSite(d.x + ox, d.z + oz)], 1.3);
    }
    // Land beside the mosque was bought when it was enlarged (al-Tirmidhi 3703), and Anas saw
    // no house between it and Sal' (Sahih al-Bukhari 1014).
    const view: Rect[] = [];
    for (let t = 0.02; t < 0.15; t += 0.03) view.push({ x: SITE.x - 1240 * t, z: SITE.z - 1000 * t, hw: 26, hd: 5, yaw: -0.679 });
    for (const r of [...mosque.map((m) => ({ ...m, hw: m.hw + 3, hd: m.hd + 3 })), ...view]) taken.add(r);
    const gave = (b: Building): boolean => {
      const r: Rect = { x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, yaw: b.rot };
      return b.kind !== 'tower' && (mosque.some((m) => overlap(m, r, 4.4)) || view.some((v) => overlap(v, r, 0)));
    };
    const gone = new Set(buildings.filter(gave));

    // The emigrants from Makkah built around the mosque, and more people came to live near it.
    const centre: Settlement = { ...malik, r: 190 };
    const along: Array<{ x: number; z: number; dx: number; dz: number; half: number; order: number }> = [];
    for (const l of lanes) {
      for (let i = 0; i < l.line.length - 1; i++) {
        const [[ax, az], [bx, bz]] = [l.line[i], l.line[i + 1]];
        const len = Math.hypot(bx - ax, bz - az) || 1;
        for (let t = 0; t < len; t += 4) {
          const [px, pz] = [ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len];
          const far = Math.hypot(px, pz);
          if (far < centre.r) for (const side of [1, -1]) along.push({ x: px, z: pz, dx: (-(bz - az) / len) * side, dz: ((bx - ax) / len) * side, half: l.half, order: far * (0.4 + rng() * 1.2) });
        }
      }
    }
    along.sort((a, b) => a.order - b.order);
    let left = 46;
    for (let row = 0; row < 3 && left > 0; row++) for (const p of along) if (left > 0 && placeHouse(centre, p.x, p.z, p.dx, p.dz, p.half + row * 10)) left--;

    // Banu al-Nadir tore down some of their houses before they left, and took the timber along (al-Waqidi).
    const ruins: Building[] = [];
    for (let i = buildings.length - 1; i >= 0; i--) if (buildings[i].quarter === 'nadir' && buildings[i].kind !== 'tower' && rng() < 0.42) ruins.push(...buildings.splice(i, 1));
    for (let i = buildings.length - 1; i >= 0; i--) if (gone.has(buildings[i])) buildings.splice(i, 1);
    for (const line of TRENCH) dig(curve(line, 14, 5));
    return ruins;
  };
  const ruins = era() === 'after' ? later() : [];

  for (const g of gardens) till(g.x, g.z, g.w, g.d, g.yaw);
  for (const f of fields) till(f.x, f.z, f.w, f.d, f.yaw, FIELD_MARK[f.crop]);
  return { lanes, buildings, towers, gardens, fields, ruins };
}

let made: Plan | null = null;

/** The plan of the oasis, worked out once. */
export function oasis(): Plan {
  return (made ??= build());
}
