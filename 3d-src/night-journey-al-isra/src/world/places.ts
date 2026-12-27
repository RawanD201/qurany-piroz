/**
 * Everything on the way that can carry its name: the towns of the time, the seas
 * and the lands around them, and the places of Makkah.
 */
import type { ObjectId } from '../core/types';
import { YATHRIB, placeAt } from './geography';
import { JERUSALEM, KAABA } from './layout';
import { makkahMarks, topOf } from './makkahMarks';
import type { MakkahPlaceId } from './makkahPlaces';
import { TOWN_SITES, type TownId } from './townSites';
import { SEA_LEVEL, terrainHeight } from './terrainHeight';
import type { Building } from './town/building';
import { QUBA } from './town/townPlans';

/** Seas, mountains and lands, at latitude and longitude. `far`: how far away the name can still be read, in metres. */
const LANDS = [
  { id: 'red-sea', lat: 24.6, lon: 36.9, kind: 'sea', far: 4200 },
  { id: 'gulf-of-ayla', lat: 28.95, lon: 34.75, kind: 'sea', far: 3000 },
  { id: 'dead-sea', lat: 31.45, lon: 35.48, kind: 'sea', far: 2600 },
  { id: 'mediterranean', lat: 32.0, lon: 33.9, kind: 'sea', far: 4200 },
  { id: 'uhud', lat: 24.51, lon: 39.614, kind: 'mountain', far: 1500 },
  { id: 'quba', lat: 24.4392, lon: 39.6172, kind: 'town', far: 1100 },
  { id: 'sarawat', lat: 21.05, lon: 40.25, kind: 'mountain', far: 3000 },
  { id: 'harrat-rahat', lat: 23.4, lon: 40.0, kind: 'lava', far: 2200 },
  { id: 'harrat-khaybar', lat: 25.65, lon: 39.95, kind: 'lava', far: 2200 },
  { id: 'nafud', lat: 28.6, lon: 40.6, kind: 'desert', far: 3200 },
  { id: 'hisma', lat: 29.1, lon: 35.75, kind: 'desert', far: 2200 },
  { id: 'mount-sinai', lat: 28.5394, lon: 33.9753, kind: 'mountain', far: 3400 },
  { id: 'gulf-of-qulzum', lat: 28.9, lon: 32.95, kind: 'sea', far: 3000 },
  { id: 'galilee', lat: 32.82, lon: 35.59, kind: 'sea', far: 2400 },
  { id: 'jordan', lat: 32.2, lon: 35.56, kind: 'sea', far: 1900 },
  { id: 'hermon', lat: 33.416, lon: 35.857, kind: 'mountain', far: 3400 },
  { id: 'radwa', lat: 24.6, lon: 38.25, kind: 'mountain', far: 2400 },
  { id: 'lawz', lat: 28.654, lon: 35.305, kind: 'mountain', far: 2600 },
  { id: 'tiran', lat: 27.95, lon: 34.55, kind: 'mountain', far: 1900 },
] as const;

/** Waters that do not lie at the level of the sea. */
const INLAND: readonly string[] = ['dead-sea', 'galilee', 'jordan'];

export type LandId = (typeof LANDS)[number]['id'];
/** Places with a panel in i18n/<lang>/places.ts. */
export type WayPlaceId = TownId | LandId;
export type PlaceRef = { of: 'way'; id: WayPlaceId } | { of: 'makkah'; id: MakkahPlaceId } | { of: 'object'; id: ObjectId };
export type PlaceKind = 'town' | 'sea' | 'mountain' | 'lava' | 'desert' | 'pass' | 'valley' | 'house' | 'market' | 'sacred';

export interface NamedPlace {
  ref: PlaceRef;
  kind: PlaceKind;
  /** Where its dot lies. */
  x: number;
  y: number;
  z: number;
  /** Height at which one looks at the place itself. */
  at: number;
  /** Nearest and farthest distance at which it can be read. */
  near: number;
  far: number;
  /** Larger: chosen before its neighbours. */
  rank: number;
}

const RANK: Partial<Record<TownId, number>> = { yathrib: 3, taif: 2, khaybar: 2, tayma: 2, bosra: 2, gaza: 1.6, ayla: 2, hijr: 2, dumat: 1.6, tabuk: 1.6, petra: 1.4, bethlehem: 1.6, hebron: 1.5 };

export function wayPlaces(): NamedPlace[] {
  const out: NamedPlace[] = TOWN_SITES.map((t) => ({
    ref: { of: 'way', id: t.id },
    kind: 'town',
    x: t.x,
    y: terrainHeight(t.x, t.z) + 13,
    z: t.z,
    at: terrainHeight(t.x, t.z) + 8,
    near: t.r * 0.9,
    far: 1500 + (RANK[t.id] ?? 1) * 550,
    rank: RANK[t.id] ?? 1,
  }));
  for (const l of LANDS) {
    let [x, z] = l.id === 'quba' ? [QUBA.x, QUBA.z] : l.id === 'uhud' ? [YATHRIB.x + 60, YATHRIB.z - 640] : placeAt(l.lat, l.lon);
    if (l.kind === 'mountain') [x, z] = topOf(x, z);
    const ground = l.kind === 'sea' && !INLAND.includes(l.id) ? SEA_LEVEL : terrainHeight(x, z);
    const [lift, look] = l.kind === 'mountain' ? [6, -12] : l.kind === 'sea' ? [3, 0] : l.kind === 'town' ? [10, 5] : [8, 4];
    out.push({ ref: { of: 'way', id: l.id }, kind: l.kind, x, y: ground + lift, z, at: ground + look, near: l.kind === 'town' ? 60 : 160, far: l.far, rank: l.id === 'uhud' || l.id === 'red-sea' ? 2.4 : 1.3 });
  }
  out.push({ ref: { of: 'object', id: 'jerusalem' }, kind: 'town', x: JERUSALEM.x - 260, y: terrainHeight(JERUSALEM.x - 260, JERUSALEM.z + 60) + 30, z: JERUSALEM.z + 60, at: terrainHeight(JERUSALEM.x - 260, JERUSALEM.z + 60) + 10, near: 700, far: 4200, rank: 4 });
  return out;
}

/** `buildings`: the houses of Makkah as they were built. */
export function makkahNames(buildings: readonly Building[]): NamedPlace[] {
  const out: NamedPlace[] = makkahMarks(buildings).map(({ id, n: _, ...mark }) => ({ ref: { of: 'makkah', id }, ...mark }));
  out.push({ ref: { of: 'object', id: 'kaaba' }, kind: 'sacred', x: 0, y: KAABA.height + 1.2, z: 0, at: KAABA.height / 2, near: 55, far: 1200, rank: 5 });
  return out;
}
