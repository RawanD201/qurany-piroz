/**
 * Plans of the towns along the way (../townSites.ts): where their houses, walls,
 * forts, churches, tombs and gardens stand. Only their places, their character and
 * what is written of them are known; the plans are an ARTISTIC RECONSTRUCTION.
 */
import { mulberry32 } from '../../core/math';
import { SimplexNoise2D } from '../../core/noise';
import type { QualityLevel } from '../../core/types';
import type { PlantKind } from '../../plants/Flora';
import { YATHRIB } from '../geography';
import { terrainHeight, terrainSlope, yathribLava } from '../terrainHeight';
import { TOWN_SITES, type TownSite } from '../townSites';
import { makeBuilding, type Building, type Side } from './building';

const TAU = Math.PI * 2;
const patchy = new SimplexNoise2D(622);

/** The scattered settlements of Yathrib: middle (m from the centre), radius, houses. Places approximate. */
const HAMLETS: ReadonlyArray<readonly [dx: number, dz: number, r: number, n: number]> = [
  [6, 4, 44, 34], // Banu an-Najjar, where the Prophet's mosque was built after the emigration
  [-34, -92, 34, 20],
  [-88, 66, 34, 22],
  [-52, 168, 34, 22],
  [-168, 150, 36, 20],
  [-248, -150, 38, 20],
  [172, -268, 40, 22],
  [204, -76, 38, 22],
  [188, 66, 34, 20],
  [96, 262, 38, 24],
  [212, 238, 40, 26],
  [-6, 352, 50, 40], // Quba
  [70, -188, 28, 14],
  [132, 372, 30, 16],
];
/** Quba, the first village a traveller from Makkah reaches. */
export const QUBA = { x: YATHRIB.x - 6, z: YATHRIB.z + 352 } as const;

/** A walled estate or tower-house: square, of stone below and mud above. */
export interface Fort {
  x: number;
  z: number;
  yaw: number;
  /** Side and height. */
  size: number;
  high: number;
  /** A ring wall with corner towers instead of one tower. */
  ring: boolean;
}

export interface TownPlan {
  site: TownSite;
  buildings: Building[];
  forts: Fort[];
  /** Corners of the town wall, closed; gates are left in the middle of some sides. */
  wall: Array<[number, number]>;
  churches: Array<{ x: number; z: number; yaw: number; half: number }>;
}

class Room {
  private readonly cells = new Map<string, Array<[number, number, number]>>();

  take(x: number, z: number, r: number): void {
    const k = `${Math.floor(x / 20)},${Math.floor(z / 20)}`;
    const l = this.cells.get(k);
    if (l) l.push([x, z, r]);
    else this.cells.set(k, [[x, z, r]]);
  }

  free(x: number, z: number, r: number): boolean {
    const n = r > 20 ? 3 : 2;
    const [i0, j0] = [Math.floor(x / 20), Math.floor(z / 20)];
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) for (const [a, b, q] of this.cells.get(`${i},${j}`) ?? []) if (Math.hypot(a - x, b - z) < q + r) return false;
    return true;
  }
}

/** An uneven ring of corners around a town. */
function ring(t: TownSite, reach: number, n: number, rng: () => number): Array<[number, number]> {
  const turn = rng() * TAU;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + ((i + (rng() - 0.5) * 0.35) / n) * TAU;
    const r = t.r * reach * (0.88 + rng() * 0.2);
    return [t.x + Math.cos(a) * r, t.z + Math.sin(a) * r];
  });
}

function planOf(t: TownSite, level: QualityLevel, density: number): TownPlan {
  const rng = mulberry32(3000 + Math.round(t.lat * 100));
  const room = new Room();
  const plan: TownPlan = { site: t, buildings: [], forts: [], wall: [], churches: [] };
  const wet = (x: number, z: number): boolean => t.port === true && terrainHeight(x, z) < terrainHeight(t.x, t.z) - 5;
  const house = (x: number, z: number, rot: number, w: number, d: number, opts: { compound?: boolean; storeys?: number; roof?: Building['roof']; kind?: Building['kind'] } = {}): boolean => {
    const r = Math.hypot(w, d) * 0.5;
    if (!room.free(x, z, r * 0.92) || terrainSlope(x, z, 4) > 0.4 || wet(x, z)) return false;
    room.take(x, z, r * 0.92);
    const near = t.id === 'yathrib' && level !== 'low';
    const b = makeBuilding(plan.buildings.length, { x, z, rot, w, d, side: Math.floor(rng() * 4) as Side, compound: opts.compound ?? false, storeys: opts.storeys ?? 1, roof: opts.roof ?? 'flat', detail: near ? 'medium' : 'low' }, terrainHeight, rng);
    if (opts.kind) b.kind = opts.kind;
    plan.buildings.push(b);
    return true;
  };
  const count = Math.round(t.houses * (0.45 + 0.55 * density));

  if (t.manner === 'oasis' || t.manner === 'hamlet') {
    const spots = t.id === 'yathrib'
      ? HAMLETS.map(([dx, dz, r, n]) => [t.x + dx, t.z + dz, r, Math.round(n * (0.5 + 0.5 * density))] as const)
      : Array.from({ length: t.manner === 'hamlet' ? 1 : Math.max(2, Math.round(t.houses / 16)) }, (_, i) => {
          const n = t.manner === 'hamlet' ? 1 : Math.max(2, Math.round(t.houses / 16));
          const a = i * 2.39996 + t.lon;
          const far = n === 1 ? 0 : t.r * 0.72 * Math.sqrt((i + 0.4) / n);
          return [t.x + Math.cos(a) * far, t.z + Math.sin(a) * far, n === 1 ? t.r * 0.75 : 26 + 6 * rng(), Math.ceil(count / n)] as const;
        });
    spots.forEach(([cx, cz, r, n]) => {
      const yaw = rng() * Math.PI;
      // The tower-houses (atam) were strongholds; each clan had its own.
      if (t.manner === 'oasis') {
        for (let i = 0; i < (t.id === 'yathrib' ? 2 : 1); i++) {
          const [a, far] = [rng() * TAU, r * (0.25 + 0.4 * rng())];
          const [x, z] = [cx + Math.cos(a) * far, cz + Math.sin(a) * far];
          if (terrainSlope(x, z, 4) > 0.4 || !room.free(x, z, 7)) continue;
          room.take(x, z, 7);
          plan.forts.push({ x, z, yaw: yaw + (rng() - 0.5) * 0.3, size: 7.6 + rng() * 2.6, high: 9 + rng() * 3.4, ring: false });
        }
      }
      let left = n;
      for (let tries = 0; tries < n * 14 && left > 0; tries++) {
        const [a, far] = [rng() * TAU, Math.sqrt(rng()) * r];
        const [x, z] = [cx + Math.cos(a) * far, cz + Math.sin(a) * far];
        const big = rng() < 0.42;
        const tent = t.manner === 'hamlet' && rng() < 0.45;
        const [w, d] = big ? [11 + rng() * 5, 10 + rng() * 4] : [5.5 + rng() * 3.5, 4.8 + rng() * 2.6];
        if (house(x, z, yaw + (rng() - 0.5) * 0.4 + (rng() < 0.5 ? Math.PI / 2 : 0), w, d, { compound: big && !tent, storeys: !big && rng() < 0.22 ? 2 : 1, kind: tent ? 'tent' : undefined })) left--;
      }
    });
    if (t.fort) {
      const high = t.id === 'khaybar' || t.id === 'dumat';
      for (const [i, s] of (t.id === 'khaybar' ? [1, 0.75, 0.6] : [1]).entries()) {
        // On the edge of the lava at Khaybar, and on a rise beside the oasis elsewhere.
        const a = 2.4 + i * 1.7 + t.lon;
        const [x, z] = [t.x + Math.cos(a) * t.r * 0.86, t.z + Math.sin(a) * t.r * 0.86];
        room.take(x, z, t.fort * s * 1.5);
        plan.forts.push({ x, z, yaw: a * 0.5, size: t.fort * 2 * s, high: high ? 9 : 7.5, ring: true });
      }
    }
    if (t.wall) plan.wall = ring(t, 1.16, 13, rng);
  }

  if (t.manner === 'town' || t.manner === 'roman') {
    const yaw = t.x * 0.013 + 0.2;
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    const at = (u: number, v: number): [number, number] => [t.x + u * c + v * s, t.z - u * s + v * c];
    for (let i = 0; i < (t.churches ?? 0); i++) {
      const [x, z] = i === 0 ? at(t.r * 0.22, t.r * 0.18) : at(-t.r * 0.42, -t.r * 0.36);
      const half = t.r > 90 ? 13 : 10;
      room.take(x, z, half * 1.5);
      // Churches look east.
      plan.churches.push({ x, z, yaw: 0, half });
    }
    if (t.fort) {
      // The legion's camp at Adhruh: its walls still stand around the town.
      const f = t.fort * 1.1;
      plan.wall = [[-f, -f * 0.8], [f, -f * 0.8], [f, f * 0.8], [-f, f * 0.8]].map(([u, v]) => at(u, v));
    } else if (t.wall) plan.wall = ring(t, t.manner === 'town' ? 0.94 : 1.03, 11, rng);
    const reach = t.r * (t.wall || t.fort ? 0.86 : 1);
    let left = count;
    for (let tries = 0; tries < count * 22 && left > 0; tries++) {
      const [a, far] = [rng() * TAU, Math.pow(rng(), 0.62) * reach];
      let [u, v] = [Math.cos(a) * far, Math.sin(a) * far];
      if (t.fort && (Math.abs(u) > t.fort - 5 || Math.abs(v) > t.fort * 0.8 - 5)) continue;
      // Two streets cross in the middle; the houses line up along lanes.
      if (Math.abs(u) < 5 || Math.abs(v) < 5) continue;
      u = Math.sign(u) * (Math.round((Math.abs(u) - 5) / 13.5) * 13.5 + 11.4) + (rng() - 0.5) * 1.6;
      v += (rng() - 0.5) * 2;
      const [x, z] = at(u, v);
      const [w, d] = [7 + rng() * 5, 6.4 + rng() * 5];
      const what = rng();
      if (house(x, z, yaw + (rng() - 0.5) * 0.09, w, d, t.manner === 'roman'
        ? { storeys: rng() < 0.35 ? 2 : 1, roof: what < 0.16 ? 'dome' : what < 0.32 ? 'gable' : 'flat', compound: w > 10.6 && d > 9.6 }
        : { storeys: rng() < 0.4 ? 2 : 1, compound: w > 10 && d > 9.2 })) left--;
    }
  }

  if (t.manner === 'monastery') {
    const h = 24;
    plan.wall = [[-h, -h * 0.9], [h, -h * 0.9], [h, h * 0.9], [-h, h * 0.9]].map(([u, v]) => [t.x + u, t.z + v]);
    plan.churches.push({ x: t.x + 1, z: t.z + 6, yaw: 0, half: 10 });
    room.take(t.x + 1, t.z + 6, 15);
    for (let i = 0; i < 26; i++) house(t.x + (rng() - 0.5) * 36, t.z + (rng() - 0.5) * 32, 0, 6 + rng() * 3, 5 + rng() * 2, { storeys: rng() < 0.4 ? 2 : 1 });
  }
  return plan;
}

export function townPlans(level: QualityLevel, density: number): TownPlan[] {
  return TOWN_SITES.map((t) => planOf(t, level, density));
}

/** Date groves, orchards and garden trees of the towns. */
export function townPlants(much: number, busy: (x: number, z: number, r: number) => boolean, put: (kind: PlantKind, x: number, z: number, scale: number) => void): void {
  for (const t of TOWN_SITES) {
    const rng = mulberry32(7100 + Math.round(t.lon * 100));
    const yathrib = t.id === 'yathrib';
    const want = Math.round(t.palms * much);
    let left = want;
    for (let tries = 0; tries < want * 12 && left > 0; tries++) {
      const [a, far] = [rng() * TAU, Math.sqrt(rng()) * t.r * (yathrib ? 1.2 : 1.35)];
      const [x, z] = [t.x + Math.cos(a) * far * (yathrib ? 0.88 : 1), t.z + Math.sin(a) * far * (yathrib ? 1.12 : 1)];
      // Groves have edges; between them lie fields and open ground.
      const grove = 0.5 + 0.5 * patchy.fbm(x / 74, z / 74, 2);
      if (grove < 0.45 + rng() * 0.14 || busy(x, z, 1.3) || terrainSlope(x, z, 3) > 0.35) continue;
      if (t.port && terrainHeight(x, z) < terrainHeight(t.x, t.z) - 4) continue;
      if (yathrib && yathribLava(x, z) > 0.2) continue;
      left--;
      put('palm', x, z, 0.72 + rng() * 0.45);
    }
    // Vines and fruit trees at Ta'if; olives and figs in Syria.
    const syria = t.manner === 'roman' && t.lat > 31;
    const orchard = Math.round((t.id === 'taif' ? 420 : syria ? 60 + t.houses * 0.7 : t.manner === 'monastery' ? 26 : 0) * much);
    for (let i = 0; i < orchard * 3 && i < 2600; i++) {
      if (i / 3 > orchard) break;
      const [a, far] = [rng() * TAU, t.r * (1.02 + Math.pow(rng(), 1.3) * 0.95)];
      const [x, z] = [t.x + Math.cos(a) * far, t.z + Math.sin(a) * far];
      const grove = 0.5 + 0.5 * patchy.fbm(x / 60 + 9, z / 60, 2);
      if (grove < 0.42 || rng() < 0.35 || busy(x, z, 1.6) || terrainSlope(x, z, 3) > 0.45) continue;
      if (t.port && terrainHeight(x, z) < terrainHeight(t.x, t.z) - 4) continue;
      put('olive', x, z, t.id === 'taif' ? 0.55 + rng() * 0.4 : 0.75 + rng() * 0.6);
    }
    if (t.manner === 'monastery') for (let i = 0; i < 9; i++) put('cypress', t.x - 40 - rng() * 14, t.z - 18 + i * 4.4, 0.7 + rng() * 0.4);
    const scrub = Math.round(t.r * 0.5 * much);
    for (let i = 0; i < scrub; i++) {
      const [a, far] = [rng() * TAU, t.r * (0.5 + rng() * 1.2)];
      const [x, z] = [t.x + Math.cos(a) * far, t.z + Math.sin(a) * far];
      if (busy(x, z, 1) || terrainSlope(x, z, 3) > 0.6 || (t.port && terrainHeight(x, z) < terrainHeight(t.x, t.z) - 4)) continue;
      put(rng() < 0.7 ? 'shrub' : 'rock', x, z, 0.5 + rng() * 0.7);
    }
  }
}
