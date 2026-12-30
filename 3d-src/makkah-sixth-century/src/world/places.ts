/**
 * Every place that carries its name: those the traced map numbers, the Kaaba, two mountains
 * beyond the map, and before the Prophet's mission the idols the histories name.
 */
import { idolsStand } from '../core/era';
import { HORNS, PIT, RINGS, STAIRS } from './KaabaRoom';
import { PILLARS, PILLAR_RADIUS } from './kaabaLight';
import { HIJR, KAABA, KAABA_ROOM, ZAMZAM, kaabaToWorld } from './layout';
import { makkahMarks } from './makkahMarks';
import type { MakkahPlaceId } from './makkahPlaces';
import { AROUND, FAR, HUBAL, ISAF, NAILA, PLINTH, WITHIN, footOf, type IdolId } from './idolPlan';
import { sceneAt, terrainHeight } from './terrainHeight';
import type { Building } from './town/building';

/** What is named inside the Kaaba. */
export type InsideId = 'k-pillars' | 'k-pit' | 'k-horns' | 'k-stairs' | 'k-rings';
export type PlaceId = MakkahPlaceId | InsideId | IdolId | 'kaaba' | 'hijr' | 'zamzam' | 'hira' | 'thawr';
export type PlaceKind = 'mountain' | 'pass' | 'valley' | 'house' | 'market' | 'sacred' | 'idol';

/** What a visitor before the door of the Kaaba can do with it. */
export type Door = 'open-door' | 'close-door';

export interface NamedPlace {
  id: PlaceId;
  /** Its number on the map; 0 when it has none. */
  n: number;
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
  /** Within the Kaaba: named only to those who are there too. */
  inside?: true;
}

/** Real mountains beyond the map: latitude and longitude of their tops. */
const BEYOND = [
  ['hira', 21.4573, 39.8589],
  ['thawr', 21.3775, 39.8492],
] as const;

/** The highest point of the scene near a place whose position is only known roughly. */
function summit(x: number, z: number): [number, number] {
  let [bx, bz, best] = [x, z, terrainHeight(x, z)];
  for (const step of [90, 45, 20, 10]) {
    for (let k = 0; k < 6; k++) {
      const [cx, cz] = [bx, bz];
      for (let a = 0; a < 8; a++) {
        const [px, pz] = [cx + Math.cos((a * Math.PI) / 4) * step, cz + Math.sin((a * Math.PI) / 4) * step];
        const h = Math.hypot(px - x, pz - z) < 420 ? terrainHeight(px, pz) : -Infinity;
        if (h > best) [bx, bz, best] = [px, pz, h];
      }
      if (cx === bx && cz === bz) break;
    }
  }
  return [bx, bz];
}

/** `buildings`: the houses of the town as they were built. */
export function namedPlaces(buildings: readonly Building[]): NamedPlace[] {
  const out: NamedPlace[] = makkahMarks(buildings);
  const [hx, hz] = kaabaToWorld(HIJR.center[0], HIJR.center[1] - 3.6);
  out.push(
    { id: 'kaaba', n: 0, kind: 'sacred', x: 0, y: KAABA.height + 1.2, z: 0, at: KAABA.height / 2, near: 20, far: 1600, rank: 6 },
    { id: 'hijr', n: 0, kind: 'sacred', x: hx, y: HIJR.height + 0.4, z: hz, at: 0.8, near: 6, far: 120, rank: 1.2 },
    { id: 'zamzam', n: 0, kind: 'sacred', x: ZAMZAM.x, y: 3.1, z: ZAMZAM.z, at: 1.4, near: 6, far: 130, rank: 1.2 },
  );
  if (idolsStand()) out.push(...idolPlaces());
  for (const [id, lat, lon] of BEYOND) {
    const [x, z] = summit(...sceneAt(lat, lon));
    const top = terrainHeight(x, z);
    out.push({ id, n: 0, kind: 'mountain', x, y: top + 6, z, at: top - 10, near: 200, far: 9000, rank: 3 });
  }
  return out;
}

/** The idols that are named, under the open sky. */
function idolPlaces(): NamedPlace[] {
  const put = (id: IdolId, x: number, z: number, h: number, near: number, far: number, rank: number): NamedPlace => {
    const g = terrainHeight(x, z);
    return { id, n: 0, kind: 'idol', x, y: g + h + 0.35, z, at: g + h * 0.6, near, far, rank };
  };
  // One of the tallest, on the side from which one comes, speaks for all of them.
  const one = AROUND.filter((s) => s !== ISAF && s !== NAILA).reduce((a, b) => (Math.hypot(b.x - 15, b.z - 17) - b.h * 3 < Math.hypot(a.x - 15, a.z - 17) - a.h * 3 ? b : a));
  return [
    put('idols', one.x, one.z, one.h, 3, 190, 1.35),
    put('isaf', (ISAF.x + NAILA.x) / 2, (ISAF.z + NAILA.z) / 2, 1.7, 3, 110, 1.25),
    ...(['nahik', 'mutim', 'khalasa'] as const).map((id) => put(id, FAR[id].x, FAR[id].z, footOf(FAR[id]) - terrainHeight(FAR[id].x, FAR[id].z) + FAR[id].h, 4, 260, 1.45)),
  ];
}

export function kaabaPlaces(): NamedPlace[] {
  const put = (id: InsideId | 'k-hubal' | 'k-gods', lx: number, y: number, lz: number, rank: number): NamedPlace => {
    const [x, z] = kaabaToWorld(lx, lz);
    return { id, n: 0, kind: id === 'k-hubal' || id === 'k-gods' ? 'idol' : 'sacred', x, y, z, at: y, near: 1.1, far: 14, rank, inside: true };
  };
  const { floor } = KAABA_ROOM;
  return [
    put('k-pillars', PILLARS[3][0] + PILLAR_RADIUS, floor + 3.05, PILLARS[3][1], 1.3),
    put('k-pit', PIT.x, floor + 0.62, PIT.z, 1.2),
    put('k-horns', HORNS.x + 0.22, HORNS.y + 0.42, HORNS.z, 1.4),
    put('k-stairs', STAIRS.x - STAIRS.half, floor + 2.5, -2.1, 1),
    put('k-rings', RINGS.x + 0.1, RINGS.y + 0.34, RINGS.z, 1.1),
    ...(idolsStand() ? [put('k-hubal', HUBAL.x, floor + PLINTH.h + HUBAL.h + 0.2, HUBAL.z, 1.6), put('k-gods', WITHIN[4].x, floor + 1.72, WITHIN[4].z, 1.25)] : []),
  ];
}

/** Whether a visitor can be set down beside it: the two far mountains lie beyond the ground one can walk on. */
export const reachable = (p: NamedPlace): boolean => p.id !== 'hira' && p.id !== 'thawr';
