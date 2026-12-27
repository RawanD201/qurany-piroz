/**
 * Where the dot of each name of Makkah lies: on the roof of the house itself, on the top
 * of the mountain, and just over people's heads in a valley, a pass or a market. Seen
 * from the air, a dot that floats higher seems to belong to whatever stands behind it.
 */
import { MAKKAH_PLACES, type MakkahPlace, type MakkahPlaceId, type MakkahPlaceKind } from './makkahPlaces';
import { terrainHeight } from './terrainHeight';
import { toWorld, type Building } from './town/building';

export interface MakkahMark {
  id: MakkahPlaceId;
  n: number;
  kind: MakkahPlaceKind;
  /** The dot. */
  x: number;
  y: number;
  z: number;
  /** Height at which one looks at the place itself. */
  at: number;
  /** Nearest and farthest distance at which the name can be read. */
  near: number;
  far: number;
  /** Larger: chosen before its neighbours. */
  rank: number;
}

const SEEN: Record<MakkahPlaceKind, [near: number, far: number, rank: number]> = {
  mountain: [40, 1500, 1.6],
  pass: [14, 1100, 1.1],
  valley: [14, 900, 1.1],
  house: [5, 230, 1],
  market: [8, 420, 1.35],
  sacred: [12, 700, 1.4],
};

/** Outcrops at a man's scale, not mountains. */
const ROCKS: ReadonlySet<string> = new Set(['safa', 'marwa', 'shayba']);

/** The highest or lowest ground within `r` metres. */
function within(x: number, z: number, r: number, sign: 1 | -1): [number, number] {
  let [bx, bz, best] = [x, z, terrainHeight(x, z) * sign];
  for (let i = -r; i <= r; i += 4) {
    for (let j = -r; j <= r; j += 4) {
      const h = Math.hypot(i, j) > r ? -Infinity : terrainHeight(x + i, z + j) * sign;
      if (h > best) [bx, bz, best] = [x + i, z + j, h];
    }
  }
  return [bx, bz];
}

/** The map writes a mountain's name on its side: its own nearest top. */
export function topOf(x: number, z: number): [number, number] {
  let top: [number, number] = [x, z];
  for (const r of [40, 60, 80, 112]) {
    top = within(x, z, r, 1);
    if (Math.hypot(top[0] - x, top[1] - z) < r * 0.88) break;
  }
  return top;
}

function markOf(p: MakkahPlace, houses: ReadonlyMap<string, Building>): Pick<MakkahMark, 'x' | 'y' | 'z' | 'at'> {
  let { x, z } = p;
  if (p.kind === 'house') {
    const b = houses.get(p.id);
    if (!b) throw new Error(`the house "${p.id}" was not built`);
    // The highest roof, not the open yard beside it.
    const room = b.rooms.reduce((a, r) => (r.h > a.h + 0.05 || (r.h > a.h - 0.05 && r.w * r.d > a.w * a.d) ? r : a));
    [x, z] = toWorld(b, room.lx, room.lz);
    return { x, z, y: b.baseY + room.h + 0.9, at: b.baseY + Math.min(3, room.h) };
  }
  if (p.kind === 'mountain') {
    // Safa is the low rock at the foot of Abu Qubays, not the slope above it.
    const rock = ROCKS.has(p.id);
    if (p.id !== 'safa') [x, z] = rock ? within(x, z, 14, 1) : topOf(x, z);
    const h = terrainHeight(x, z);
    return { x, z, y: h + (rock ? 1.4 : 3), at: h - (rock ? 1.5 : 5) };
  }
  if (p.kind === 'pass' || p.kind === 'valley') [x, z] = within(x, z, 12, -1);
  const h = terrainHeight(x, z);
  return { x, z, y: h + 3, at: h + 2.8 };
}

/** `buildings`: the houses as they were built (their heights differ a little with the quality). */
export function makkahMarks(buildings: readonly Building[]): MakkahMark[] {
  const houses = new Map(buildings.flatMap((b) => (b.name ? [[b.name, b] as const] : [])));
  return MAKKAH_PLACES.map((p) => {
    const [near, far, rank] = ROCKS.has(p.id) ? [9, 700, 1.5] : SEEN[p.kind];
    return { id: p.id, n: p.n, kind: p.kind, ...markOf(p, houses), near, far, rank };
  });
}
