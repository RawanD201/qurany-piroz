/** Every place of the oasis that carries a name, with its own number on the map. */
import { era } from '../core/era';
import { gardenAt } from './cover';
import { BAQI, BRIDGE, DRYING_FLOOR, HILLS, SAQIFA, SETTLEMENTS, TRENCH, WADA, WELLS, markets, type Sure, type XZ } from './map/geography';
import { FLOOR, PULPIT, SITE, SUFFA, onSite } from './map/mosque';
import type { Plan } from './map/plan';
import { terrainHeight } from './terrainHeight';
import { buildingTop } from './town/building';
import { FRAME, type Things } from './town/things';

export type PlaceKind = 'place' | 'clan' | 'tower' | 'well' | 'market' | 'valley' | 'lava' | 'mountain';

/** All of them, in the order of their numbers; the last ones came after the Hijrah. */
export const PLACE_IDS = [
  'mirbad', 'abu-ayyub', 'baqi', 'saqifa', 'bridge', 'wada',
  'malik', 'adi', 'mazin', 'dinar', 'zurayq', 'saida', 'muawiya', 'ashhal', 'ratij', 'haritha', 'shaykhayn', 'zafar', 'khudra', 'harith', 'umayya', 'khatma', 'waqif', 'nadir', 'qurayza', 'qaynuqa', 'bayada', 'hubla', 'salim', 'quba', 'unayf', 'asaba', 'salima', 'haram', 'yathrib', 'zubala', 'husayka', 'jurf', 'urayd',
  'fari', 'muzahim', 'dahyan', 'madhad', 'kab',
  'well-ha', 'well-budaa', 'well-bussa', 'well-suqya', 'well-ghars', 'well-aris', 'well-ruma',
  'suq-qaynuqa', 'suq-muzahim', 'suq-safasif', 'suq-zubala',
  'v-buthan', 'v-ranuna', 'v-mudhaynib', 'v-mahzur', 'v-qanat', 'v-aqiq',
  'wabara', 'waqim',
  'sal', 'dhubab', 'rumah', 'uhud', 'jamma', 'ayr',
  'suq-madina', 'khandaq', 'minbar', 'suffa', 'hujurat',
] as const;
export type PlaceId = (typeof PLACE_IDS)[number];
const NEWER: readonly PlaceId[] = ['suq-madina', 'khandaq', 'minbar', 'suffa', 'hujurat'];
/** Parts of the mosque: named only from close by. */
export const WITHIN: readonly PlaceId[] = ['minbar', 'suffa', 'hujurat'];
/** Those of the time that is shown. */
export const placeIds = (): readonly PlaceId[] => (era() === 'after' ? PLACE_IDS : PLACE_IDS.filter((id) => !NEWER.includes(id)));

export interface NamedPlace {
  id: PlaceId;
  /** Its number on the map. */
  n: number;
  kind: PlaceKind;
  /** How sure it is that it lay there. */
  sure: Sure;
  /** Where its dot lies. */
  x: number;
  y: number;
  z: number;
  /** Height at which one looks at the place itself. */
  at: number;
  /** How far it reaches, in metres. */
  r: number;
  /** Nearest and farthest distance at which it can be read. */
  near: number;
  far: number;
  /** Larger: chosen before its neighbours. */
  rank: number;
}

/** Where each valley and lava field is named. */
const STRETCHES: ReadonlyArray<readonly [PlaceId, number, number]> = [
  ['v-buthan', -640, 266],
  ['v-ranuna', 640, 2205],
  ['v-mudhaynib', 1500, 2055],
  ['v-mahzur', 1960, 1490],
  ['v-qanat', 1310, -3224],
  ['v-aqiq', -3441, 300],
  ['wabara', -2400, 480],
  ['waqim', 2250, -420],
];
/** Tower-houses with a name: the quarter they belong to, and which of its towers. */
const TOWERS: ReadonlyArray<readonly [PlaceId, string, number, Sure]> = [
  ['fari', 'malik', 0, 'near'],
  ['muzahim', 'hubla', 0, 'guess'],
  ['dahyan', 'asaba', 0, 'guess'],
  ['madhad', 'haram', 0, 'near'],
  ['kab', 'kab', 0, 'known'],
];

export function namedPlaces(plan: Plan, things: Things): NamedPlace[] {
  const found = new Map<PlaceId, NamedPlace>();
  const put = (id: PlaceId, kind: PlaceKind, [x, z]: XZ, sure: Sure, o: { up: number; at?: number; r?: number; near: number; far: number; rank: number }): void => {
    const g = terrainHeight(x, z);
    found.set(id, { id, n: 0, kind, sure, x, z, y: g + o.up, at: g + (o.at ?? 1.5), r: o.r ?? 0, near: o.near, far: o.far, rank: o.rank });
  };

  if (era() === 'before') put('mirbad', 'place', [DRYING_FLOOR.x, DRYING_FLOOR.z], 'known', { up: 5, near: 24, far: 2600, rank: 5, r: 20 });
  else {
    // Heights are given from the floor of the mosque, which lies level.
    const within = (id: PlaceId, [x, z]: XZ, sure: Sure, up: number, o: { at?: number; r: number; near: number; far: number; rank: number }): void => {
      const lift = FLOOR - terrainHeight(x, z);
      put(id, 'place', [x, z], sure, { ...o, up: up + lift, at: (o.at ?? 1.5) + lift });
    };
    within('mirbad', [SITE.x, SITE.z], 'known', 6.2, { r: 26, near: 42, far: 2600, rank: 5 });
    within('minbar', onSite(PULPIT.x, PULPIT.back - 0.5), 'known', 2.25, { at: 0.9, r: 2, near: 3, far: 60, rank: 1.4 });
    within('suffa', onSite((SUFFA.x0 + SUFFA.x1) / 2, SUFFA.front), 'near', 3.3, { r: 8, near: 5, far: 110, rank: 1.2 });
    within('hujurat', onSite(29, 4.6), 'near', 4.1, { r: 24, near: 7, far: 150, rank: 1.3 });
  }
  put('baqi', 'place', [BAQI.x, BAQI.z], 'known', { up: 7, near: 40, far: 1300, rank: 2.2, r: 110 });
  put('saqifa', 'place', SAQIFA, 'near', { up: 4.6, near: 9, far: 420, rank: 1.3, r: 8 });
  put('bridge', 'place', [BRIDGE.x, BRIDGE.z], 'guess', { up: 4, near: 10, far: 520, rank: 1.3, r: 12 });
  put('wada', 'place', WADA, 'near', { up: 5, near: 14, far: 900, rank: 1.5, r: 20 });
  const home = plan.buildings.find((b) => b.name === 'abu-ayyub');
  if (home) put('abu-ayyub', 'place', [home.x, home.z], 'near', { up: buildingTop(home) - terrainHeight(home.x, home.z) + 1.2, at: 3, near: 9, far: 260, rank: 1.8, r: 5 });

  // The middle of Banu Malik is now the mosque: their name stands over their houses south of it.
  const middle = (s: (typeof SETTLEMENTS)[number]): XZ => (s.id === 'malik' && era() === 'after' ? [-18, 62] : [s.x, s.z]);
  for (const s of SETTLEMENTS) put(s.id as PlaceId, 'clan', middle(s), s.sure, { up: 15, near: s.r * 0.55, far: 2100 + s.r * 5, rank: 1.3 + s.houses / 38, r: s.r });
  for (const [id, quarter, i, sure] of TOWERS) {
    const b = plan.towers.get(quarter)?.[i];
    if (!b) continue;
    const top = buildingTop(b) - terrainHeight(b.x, b.z);
    put(id, 'tower', [b.x, b.z], sure, { up: top + 2, at: top * 0.55, near: 14, far: id === 'kab' ? 900 : 480, rank: 1.2, r: 8 });
  }
  for (const w of WELLS) {
    const site = things.wells.find((s) => Math.hypot(s.x - w.x, s.z - w.z) < 6);
    put(`well-${w.id}` as PlaceId, 'well', [site?.x ?? w.x, site?.z ?? w.z], w.sure, { up: site?.drawn ? FRAME + 1.2 : 2.6, at: 1, near: 9, far: 300, rank: 1.1, r: 3 });
  }
  for (const m of markets()) put(m.id as PlaceId, 'market', [m.x, m.z], m.sure, { up: 5.5, near: 14, far: 620, rank: 1.5, r: 18 });
  for (const [id, x, z] of STRETCHES) put(id, id.startsWith('v-') ? 'valley' : 'lava', [x, z], 'known', { up: 6, near: 30, far: id.startsWith('v-') ? 1500 : 2600, rank: 1.6, r: 60 });
  for (const h of HILLS) {
    const low = h.id === 'dhubab' || h.id === 'rumah';
    put(h.id as PlaceId, 'mountain', [h.x, h.z], 'known', { up: 6, at: -Math.min(16, low ? 3 : 16), near: low ? 24 : 130, far: h.id === 'uhud' || h.far ? 14000 : low ? 1500 : 5200, rank: h.id === 'uhud' ? 4 : low ? 1.4 : 2.6, r: low ? 45 : 200 });
  }
  // Where the trench is named: north of Sal', between Dhubab and the road.
  if (era() === 'after') put('khandaq', 'place', TRENCH[0][7], 'guess', { up: 5, at: 0, near: 14, far: 1500, rank: 2.4, r: 14 });
  return placeIds().map((id, i) => {
    const p = found.get(id);
    if (!p) throw new Error(`No such place: ${id}`);
    p.n = i + 1;
    return p;
  });
}

/** Whether a visitor can be set down beside it: one mountain lies beyond the ground one can walk on. */
export const reachable = (p: NamedPlace): boolean => p.id !== 'ayr';
/** Whether it lies among palms, where one sees little from the ground. */
export const wooded = (x: number, z: number): boolean => gardenAt(x, z) > 0.4;
