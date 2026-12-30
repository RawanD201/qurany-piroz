/**
 * The world's layout: pure data and functions, shared by rendering, collision,
 * picking and the narrative. No three.js dependency (unit-tested).
 *
 * Coordinates are metres, +y up, north is -z and east is +x. The two places are
 * built far apart in one scene; each has a local origin:
 *   - the Queen's palace in Sheba at world x = SHEBA_X,
 *   - Solomon's court at world x = COURT_X.
 * The camera cuts between them; they are never seen together.
 *
 * Everything here — plans, sizes, heights and materials — is an artistic
 * reconstruction. The Quran names Sheba (27:22) and describes a "mighty throne"
 * (27:23) and "a hall, made smooth, of glass" (27:44), but no architecture.
 */
import { clamp, clamp01, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';
import type { LocationId, SurfaceKind } from '../core/types';

export const SHEBA_X = -5000;
export const COURT_X = 5000;
export const EYE_HEIGHT = 1.62;
/** Free walking is limited to this radius around each place's origin. */
export const WALK_RADIUS: Record<LocationId, number> = { sheba: 430, court: 400 };

export const originX = (loc: LocationId): number => (loc === 'sheba' ? SHEBA_X : COURT_X);
export const locationAt = (x: number): LocationId => (x < 0 ? 'sheba' : 'court');
/** Local x for a world x. */
export const localX = (x: number): number => x - originX(locationAt(x));
/** World x of a local x in a place. */
export const sx = (lx: number): number => lx + SHEBA_X;
export const cx = (lx: number): number => lx + COURT_X;

const inRect = (x: number, z: number, x0: number, x1: number, z0: number, z1: number): boolean => x >= x0 && x <= x1 && z >= z0 && z <= z1;

/** Distance from (x, z) to an axis-aligned rectangle (0 inside). */
function rectDistance(x: number, z: number, x0: number, x1: number, z0: number, z1: number): number {
  const dx = Math.max(x0 - x, 0, x - x1);
  const dz = Math.max(z0 - z, 0, z - z1);
  return Math.hypot(dx, dz);
}

// ===========================================================================
// Sheba: the Queen's palace, its city and gardens (local coordinates)
// ===========================================================================

export const SHEBA = {
  /** Stone podium of the palace. */
  podium: { x0: -40, x1: 40, z0: -56, z1: 40, top: 3 },
  /** Grand stair on the south side of the podium. */
  stair: { x0: -13, x1: 13, z0: 40, z1: 52 },
  /** The audience hall (interior). */
  hall: { x0: -19, x1: 19, z0: -47, z1: 9, wall: 1.2, height: 13, door: 7 },
  /** Raised dais at the north end of the hall. */
  dais: { x0: -7, x1: 7, z0: -46.8, z1: -38, top: 4.2 },
  daisSteps: { x0: -4, x1: 4, z0: -38, z1: -36.2 },
  /** The throne's position on the dais; it faces south (+z). */
  throne: { x: 0, z: -43, y: 4.2 },
  /** Sun terrace (east side of the podium, raised). */
  terrace: { x0: 24, x1: 38, z0: -36, z1: 6, top: 4.2 },
  terraceSteps: { x0: 27, x1: 34, z0: 6, z1: 10 },
  altar: { x: 31, z: -15 },
  stele: { x: 37, z: -15 },
  /** Monolithic pillars of the gateway (z) and their x positions. */
  propylonZ: 34,
  propylonX: [-21, -15, -9, -3, 3, 9, 15, 21],
  /** Interior pillars of the hall (two rows). */
  pillarX: [-9, 9],
  pillarZ: [-40, -31, -22, -13, -4],
  /** Benches of the council (x = bench centre), from z0 to z1. */
  benchX: [-6.4, 6.4],
  bench: { z0: -34, z1: -14, depth: 0.7, height: 0.5 },
  burners: [
    { x: -6, z: -37 },
    { x: 6, z: -37 },
    { x: -5, z: 6 },
    { x: 5, z: 6 },
  ],
  /** Where the letter rests in free exploration. */
  letterStand: { x: -5.6, z: -35.2 },
  /** Gardens south of the palace, divided by the processional way. */
  gardens: { x0: -180, x1: 180, z0: 62, z1: 320, way: 6 },
  channelX: [-160, -120, -80, -40, 40, 80, 120, 160],
  channelZ: [100, 150, 200, 250, 300],
} as const;

/** Rugged highlands around a broad, irrigated valley (artistic). */
export function shebaTerrain(lx: number, lz: number): number {
  const r = Math.hypot(lx, lz * 0.85);
  // The valley opens further to the south (fields) than to the north.
  const southOpen = smoothstep(-200, 600, lz);
  const start = 650 + 550 * southOpen;
  const mountain = smoothstep(start, start + 1300, r);
  const ridge = ridged2(lx * 0.0011 + 3.1, lz * 0.0011 - 1.7, 5, 7);
  let h = mountain * (120 + 520 * ridge);
  // Gentle undulation of the valley floor, flattened around the palace and gardens.
  const undulate = (fbm2(lx * 0.006, lz * 0.006, 4, 3) - 0.5) * 4;
  const flat = Math.max(
    1 - smoothstep(110, 240, Math.hypot(lx, lz + 10)),
    1 - smoothstep(0, 90, rectDistance(lx, lz, -200, 200, 40, 340)),
  );
  h += undulate * (1 - flat);
  return h;
}

/** Height of built floors (podium, stairs, terrace, dais) or null where there is none. */
export function shebaFloor(lx: number, lz: number): number | null {
  const s = SHEBA;
  if (inRect(lx, lz, s.daisSteps.x0, s.daisSteps.x1, s.daisSteps.z0, s.daisSteps.z1)) {
    const t = (lz - s.daisSteps.z0) / (s.daisSteps.z1 - s.daisSteps.z0);
    return s.dais.top + (s.podium.top - s.dais.top) * t;
  }
  if (inRect(lx, lz, s.dais.x0, s.dais.x1, s.dais.z0, s.dais.z1)) return s.dais.top;
  if (inRect(lx, lz, s.terraceSteps.x0, s.terraceSteps.x1, s.terraceSteps.z0, s.terraceSteps.z1)) {
    const t = (lz - s.terraceSteps.z0) / (s.terraceSteps.z1 - s.terraceSteps.z0);
    return s.terrace.top + (s.podium.top - s.terrace.top) * t;
  }
  if (inRect(lx, lz, s.terrace.x0, s.terrace.x1, s.terrace.z0, s.terrace.z1)) return s.terrace.top;
  if (inRect(lx, lz, s.podium.x0, s.podium.x1, s.podium.z0, s.podium.z1)) return s.podium.top;
  if (inRect(lx, lz, s.stair.x0, s.stair.x1, s.stair.z0, s.stair.z1)) {
    const t = (lz - s.stair.z0) / (s.stair.z1 - s.stair.z0);
    return s.podium.top * (1 - t);
  }
  return null;
}

/** A tall stone house of the city around the palace (artistic, inspired by South Arabian tower houses). */
export interface TowerHouse {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rot: number;
  /** Height of the stone base; plastered storeys above. */
  stone: number;
}

let towerCache: TowerHouse[] | null = null;

/** Deterministic tower houses around the palace, clear of the podium, gardens and the way. */
export function towerHouses(): TowerHouse[] {
  if (towerCache) return towerCache;
  const rng = createRng(2722);
  const out: TowerHouse[] = [];
  let tries = 0;
  while (out.length < 46 && tries < 4000) {
    tries++;
    const a = rng() * Math.PI * 2;
    const r = 95 + Math.pow(rng(), 0.8) * 230;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 20;
    // Keep the podium surroundings, the gardens and the processional way free.
    if (rectDistance(x, z, SHEBA.podium.x0, SHEBA.podium.x1, SHEBA.podium.z0, SHEBA.podium.z1 + 14) < 34) continue;
    if (rectDistance(x, z, SHEBA.gardens.x0, SHEBA.gardens.x1, SHEBA.gardens.z0 - 12, SHEBA.gardens.z1) < 14) continue;
    const w = 9 + rng() * 5;
    const d = 9 + rng() * 5;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < (Math.max(o.w, o.d) + Math.max(w, d)) * 0.5 + 7)) continue;
    const h = 13 + rng() * 13 + (r < 150 ? 4 : 0);
    out.push({ x, z, w, d, h, rot: (rng() - 0.5) * 0.3, stone: 5 + rng() * 3 });
  }
  towerCache = out;
  return out;
}

export interface GardenTree {
  x: number;
  z: number;
  kind: 'palm' | 'fruit' | 'cypress' | 'olive' | 'shrub';
  scale: number;
}

let shebaTreeCache: GardenTree[] | null = null;

/** Palms along the way and channels, fruit trees in the beds (artistic; 34:15 speaks of two gardens). */
export function shebaTrees(): GardenTree[] {
  if (shebaTreeCache) return shebaTreeCache;
  const rng = createRng(3415);
  const g = SHEBA.gardens;
  const out: GardenTree[] = [];
  // Palms flanking the processional way.
  for (let z = g.z0 + 6; z <= g.z1; z += 12) {
    out.push({ x: -10, z, kind: 'palm', scale: 0.9 + rng() * 0.25 });
    out.push({ x: 10, z: z + 6, kind: 'palm', scale: 0.9 + rng() * 0.25 });
  }
  // Beds between channels: alternate palm groves and fruit orchards on each side.
  const xs = [-180, ...SHEBA.channelX.filter((x) => x < 0), -g.way - 4, g.way + 4, ...SHEBA.channelX.filter((x) => x > 0), 180];
  const zs = [g.z0, ...SHEBA.channelZ, g.z1];
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    if (x0 < 0 && x1 > 0) continue; // the way
    for (let j = 0; j < zs.length - 1; j++) {
      const z0 = zs[j];
      const z1 = zs[j + 1];
      const groveKind: GardenTree['kind'] = (i + j) % 3 === 0 ? 'palm' : 'fruit';
      const step = groveKind === 'palm' ? 11 : 8;
      for (let x = x0 + 5; x < x1 - 3; x += step) {
        for (let z = z0 + 5; z < z1 - 3; z += step) {
          const jx = (rng() - 0.5) * 2.4;
          const jz = (rng() - 0.5) * 2.4;
          if (rng() < 0.12) continue;
          out.push({ x: x + jx, z: z + jz, kind: groveKind, scale: 0.8 + rng() * 0.45 });
        }
      }
    }
  }
  // Shrubs along the podium and around the stair.
  for (let x = -36; x <= 36; x += 4) {
    if (Math.abs(x) < 15) continue;
    out.push({ x, z: 43 + rng() * 1.5, kind: 'shrub', scale: 0.8 + rng() * 0.5 });
  }
  // Scattered palms in the city and the valley.
  for (let k = 0; k < 140; k++) {
    const a = rng() * Math.PI * 2;
    const r = 70 + rng() * 360;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (rectDistance(x, z, SHEBA.podium.x0, SHEBA.podium.x1, SHEBA.podium.z0, SHEBA.podium.z1 + 14) < 12) continue;
    if (inRect(x, z, g.x0 - 2, g.x1 + 2, g.z0 - 4, g.z1 + 2)) continue;
    if (towerHouses().some((t) => Math.hypot(t.x - x, t.z - z) < Math.max(t.w, t.d) * 0.75 + 3)) continue;
    out.push({ x, z, kind: rng() < 0.75 ? 'palm' : 'shrub', scale: 0.8 + rng() * 0.5 });
  }
  shebaTreeCache = out;
  return out;
}

// ===========================================================================
// Solomon's court (local coordinates)
// ===========================================================================

export const COURT = {
  /** Paved hilltop platform enclosed by a wall. */
  platform: { x0: -136, x1: 88, z0: -100, z1: 96 },
  wall: { thickness: 1.6, height: 7.5 },
  gate: { halfWidth: 6, towerSize: 9, towerHeight: 13 },
  /** The audience hall (interior), floor raised above the courtyard. */
  hall: { x0: -28, x1: 28, z0: -86, z1: -12, wall: 1.4, height: 14, floor: 0.9, door: 7 },
  /** Portico in front of the hall and its steps. */
  portico: { x0: -28, x1: 28, z0: -10.6, z1: -3 },
  porticoSteps: { x0: -26, x1: 26, z0: -3, z1: 0 },
  porticoColumnsX: [-25, -15, -5, 5, 15, 25],
  porticoColumnZ: -5,
  hallColumnX: [-12, 12],
  hallColumnZ: [-78, -68, -58, -48, -38, -28, -18],
  dais: { x0: -8, x1: 8, z0: -85.4, z1: -74, top: 2.4 },
  daisSteps: { x0: -4, x1: 4, z0: -74, z1: -71.5 },
  /** Solomon's seat on the dais (shown with the figure of light). */
  seat: { x: 0, z: -80.5 },
  /** Where the Queen's throne is "set in his presence" (27:40). Faces south. */
  throne: { x: 10, z: -66, y: 0.9 },
  /** Colonnades (porticoes) on the east and west of the courtyard. */
  colonnadeZ: { z0: 0, z1: 88 },
  colonnadeColumnsZ: [4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84],
  eastColonnade: { columnX: 46, wallX: 55 },
  westColonnade: { columnX: -46, wallX: -55, opening: { z0: 32, z1: 44 } },
  /** Covered passage from the west colonnade to the hall of glass. */
  passage: { x0: -70.5, x1: -55, z0: 31, z1: 45 },
  /** The hall of glass (as-sarh, 27:44): interior and glass floor. */
  glassHall: { x0: -131, x1: -71, z0: 9, z1: 69, wall: 1.5, height: 15, door: { z0: 33, z1: 43 } },
  glass: { x0: -124, x1: -78, z0: 16, z1: 62 },
  /** Road from the gate down the hill to the south. */
  road: [
    [0, 96],
    [0, 130],
    [26, 190],
    [62, 270],
    [74, 380],
  ] as Array<[number, number]>,
} as const;

/** Rolling limestone hills; the court stands on a levelled hilltop (artistic). */
export function courtTerrain(lx: number, lz: number): number {
  const p = COURT.platform;
  const d = rectDistance(lx, lz, p.x0, p.x1, p.z0, p.z1);
  // Under the paved platform the ground is hidden; keep it well below the paving (and the glass floor's basin).
  if (d === 0 && lx > p.x0 + 3 && lx < p.x1 - 3 && lz > p.z0 + 3 && lz < p.z1 - 3) return -2.5;
  // Falls away from the platform, then rises again to distant hills.
  let h = -smoothstep(0, 260, d) * 46;
  const r = Math.hypot(lx + 20, lz);
  const hills = smoothstep(500, 1600, r) * (70 + 160 * fbm2(lx * 0.0016 + 5.2, lz * 0.0016 - 2.4, 5, 11));
  h += hills;
  h += (fbm2(lx * 0.01, lz * 0.01, 4, 21) - 0.5) * 5 * smoothstep(6, 60, d);
  // Terraces on the slopes: soft steps every few metres.
  const terr = smoothstep(30, 90, d) * (1 - smoothstep(320, 520, d));
  if (terr > 0) {
    const step = 3.2;
    const q = h / step;
    const f = q - Math.floor(q);
    const stepped = (Math.floor(q) + smoothstep(0.35, 0.65, f)) * step;
    h += (stepped - h) * terr * 0.7;
  }
  // The road is cut into a gentle, even grade.
  const rd = roadDistance(lx, lz);
  if (rd.dist < 9) {
    const grade = -smoothstep(96, 420, rd.z) * 40;
    h += (grade - h) * (1 - smoothstep(4, 9, rd.dist));
  }
  return h;
}

function roadDistance(lx: number, lz: number): { dist: number; z: number } {
  let best = Infinity;
  let bz = lz;
  const road = COURT.road;
  for (let i = 0; i < road.length - 1; i++) {
    const [ax, az] = road[i];
    const [bx, bz2] = road[i + 1];
    const vx = bx - ax;
    const vz = bz2 - az;
    const t = clamp(((lx - ax) * vx + (lz - az) * vz) / (vx * vx + vz * vz), 0, 1);
    const px = ax + vx * t;
    const pz = az + vz * t;
    const dd = Math.hypot(lx - px, lz - pz);
    if (dd < best) {
      best = dd;
      bz = pz;
    }
  }
  return { dist: best, z: bz };
}

export function courtFloor(lx: number, lz: number): number | null {
  const c = COURT;
  const f = c.hall.floor;
  if (inRect(lx, lz, c.daisSteps.x0, c.daisSteps.x1, c.daisSteps.z0, c.daisSteps.z1)) {
    const t = (lz - c.daisSteps.z0) / (c.daisSteps.z1 - c.daisSteps.z0);
    return c.dais.top + (f - c.dais.top) * t;
  }
  if (inRect(lx, lz, c.dais.x0, c.dais.x1, c.dais.z0, c.dais.z1)) return c.dais.top;
  if (inRect(lx, lz, c.hall.x0 - c.hall.wall, c.hall.x1 + c.hall.wall, c.hall.z0 - c.hall.wall, c.portico.z1)) return f;
  if (inRect(lx, lz, c.porticoSteps.x0, c.porticoSteps.x1, c.porticoSteps.z0, c.porticoSteps.z1)) {
    const t = (lz - c.porticoSteps.z0) / (c.porticoSteps.z1 - c.porticoSteps.z0);
    return f * (1 - t);
  }
  if (inRect(lx, lz, c.platform.x0, c.platform.x1, c.platform.z0, c.platform.z1)) return 0;
  return null;
}

/** How high grass, flower beds, kerbs and the paved way lie on the floor of the courtyard. */
export function courtCover(lx: number, lz: number): number {
  const x = Math.abs(lx);
  if (x <= 4 && lz >= -1) return 0.04;
  if (x >= 8 && x <= 30 && lz >= 2 && lz <= 6) return 0.2;
  for (const [z0, z1] of [[8, 44], [52, 88]]) {
    if (x < 6 || x > 44 || lz < z0 || lz > z1) continue;
    return x < 6.3 || x > 43.7 || lz < z0 + 0.3 || lz > z1 - 0.3 ? 0.3 : 0.16;
  }
  return 0;
}

let courtTreeCache: GardenTree[] | null = null;

/** Cypress rows along the axis, olive groves in the quarters, palms and shrubs (artistic). */
export function courtTrees(): GardenTree[] {
  if (courtTreeCache) return courtTreeCache;
  const rng = createRng(2740);
  const out: GardenTree[] = [];
  for (let z = 12; z <= 86; z += 8) {
    out.push({ x: -9, z, kind: 'cypress', scale: 0.9 + rng() * 0.2 });
    out.push({ x: 9, z, kind: 'cypress', scale: 0.9 + rng() * 0.2 });
  }
  for (const side of [-1, 1]) {
    for (let x = 18; x <= 40; x += 9) {
      for (let z = 14; z <= 84; z += 9) {
        if (rng() < 0.1) continue;
        out.push({ x: side * x + (rng() - 0.5) * 1.5, z: z + (rng() - 0.5) * 1.5, kind: 'olive', scale: 0.85 + rng() * 0.3 });
      }
    }
    for (let z = 2; z <= 6; z += 4) out.push({ x: side * 34, z, kind: 'shrub', scale: 1 });
  }
  // Palms near the hall and the gate.
  for (const [x, z] of [
    [-34, -2],
    [34, -2],
    [-20, 90],
    [20, 90],
  ] as Array<[number, number]>) {
    out.push({ x, z, kind: 'palm', scale: 1.05 });
  }
  // Olive trees and cypresses scattered on the slopes outside the walls.
  for (let k = 0; k < 220; k++) {
    const a = rng() * Math.PI * 2;
    const r = 130 + rng() * 300;
    const x = Math.cos(a) * r - 20;
    const z = Math.sin(a) * r;
    if (rectDistance(x, z, COURT.platform.x0, COURT.platform.x1, COURT.platform.z0, COURT.platform.z1) < 10) continue;
    if (roadDistance(x, z).dist < 8) continue;
    out.push({ x, z, kind: rng() < 0.7 ? 'olive' : 'cypress', scale: 0.7 + rng() * 0.5 });
  }
  courtTreeCache = out;
  return out;
}

// ===========================================================================
// World-space ground and surfaces
// ===========================================================================

/** Natural terrain height (no built floors). */
export function terrainHeight(x: number, z: number): number {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  return loc === 'sheba' ? shebaTerrain(lx, z) : courtTerrain(lx, z);
}

/** Walkable surface height: built floors where present, otherwise the terrain. */
export function walkHeight(x: number, z: number, terrain: (x: number, z: number) => number = terrainHeight): number {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  const floor = loc === 'sheba' ? shebaFloor(lx, z) : courtFloor(lx, z);
  const t = terrain(x, z);
  return floor === null ? t : Math.max(floor, t);
}

export function surfaceAt(x: number, z: number): SurfaceKind {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  if (loc === 'court') {
    const g = COURT.glass;
    if (inRect(lx, z, g.x0, g.x1, g.z0, g.z1)) return 'glass';
    if (courtFloor(lx, z) !== null) {
      const inGarden = Math.abs(lx) > 6 && Math.abs(lx) < 44 && z > 6 && z < 88;
      return inGarden ? 'grass' : 'stone';
    }
    return roadDistance(lx, z).dist < 4 ? 'stone' : 'earth';
  }
  if (shebaFloor(lx, z) !== null) return 'stone';
  const g = SHEBA.gardens;
  if (inRect(lx, z, -g.way, g.way, g.z0 - 10, g.z1)) return 'stone';
  if (inRect(lx, z, g.x0, g.x1, g.z0, g.z1)) return 'grass';
  return 'earth';
}

/** True inside a roofed hall (for sound). */
export function indoorAt(x: number, z: number): number {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  if (loc === 'sheba') {
    const h = SHEBA.hall;
    return inRect(lx, z, h.x0, h.x1, h.z0, h.z1) ? 1 : 0;
  }
  const h = COURT.hall;
  if (inRect(lx, z, h.x0, h.x1, h.z0, h.z1)) return 1;
  const gh = COURT.glassHall;
  if (inRect(lx, z, gh.x0, gh.x1, gh.z0, gh.z1)) return 0.4;
  return 0;
}

/** 0..1 nearness to gardens and trees (for birdsong). */
export function gardenAt(x: number, z: number): number {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  if (loc === 'sheba') {
    const g = SHEBA.gardens;
    return clamp01(1 - rectDistance(lx, z, g.x0, g.x1, g.z0, g.z1) / 120);
  }
  return clamp01(1 - rectDistance(lx, z, -44, 44, 6, 88) / 90);
}

// ===========================================================================
// Story positions (world coordinates)
// ===========================================================================

export interface P3 {
  x: number;
  y: number;
  z: number;
}

const p = (x: number, y: number, z: number): P3 => ({ x, y, z });

export const PLACES = {
  // Sheba
  shebaThroneSeat: p(sx(0), SHEBA.dais.top, SHEBA.throne.z),
  shebaReading: p(sx(0), SHEBA.podium.top, -35.9),
  shebaLetterFloor: p(sx(0), SHEBA.podium.top, -35.1),
  shebaLetterStand: p(sx(SHEBA.letterStand.x), SHEBA.podium.top, SHEBA.letterStand.z),
  shebaHoopoeLedge: p(sx(-9), 16.45, -22),
  shebaHoopoeGarden: p(sx(14), 0, 70),
  shebaThrone: p(sx(SHEBA.throne.x), SHEBA.throne.y, SHEBA.throne.z),
  // Court
  courtThrone: p(cx(COURT.throne.x), COURT.throne.y, COURT.throne.z),
  solomonSeat: p(cx(COURT.seat.x), COURT.dais.top, COURT.seat.z),
  solomonPortico: p(cx(0), COURT.hall.floor, -6.5),
  solomonGlass: p(cx(-127.5), 0, 39),
  hoopoeReportPerch: p(cx(0), 0, 4.5),
  hoopoeCourtGarden: p(cx(-14), 0, 30),
  queenBeforeThrone: p(cx(5.5), COURT.hall.floor, -61.5),
  queenThreshold: p(cx(-75.4), 0, 38),
  queenStatement: p(cx(-95), 0, 38),
  chestsSpot: p(cx(0), 0, 9),
} as const;

/** The hoopoe's flight into Solomon's court (from the south), ending at the report perch. */
export const HOOPOE_ARRIVE_PATH: P3[] = [p(cx(36), 26, 150), p(cx(14), 18, 90), p(cx(3), 7, 26), p(cx(0), 1.6, 8), PLACES.hoopoeReportPerch];

/** Into the Queen's hall through the doorway, over the throne room, up to a high ledge. */
export const HOOPOE_DELIVER_PATH: P3[] = [
  p(sx(-14), 22, 90),
  p(sx(-6), 18.5, 60),
  // Over the lintels of the gateway.
  p(sx(-2.5), 16.5, 36),
  p(sx(0), 9.5, 14),
  p(sx(0), 8.5, -10),
  p(sx(0), 8, -33),
  p(sx(-4), 12, -31),
  p(sx(-7.4), 16.9, -25.4),
  PLACES.shebaHoopoeLedge,
];
/** Where the letter is let fall: above the floor before the dais (27:28 "throw it down unto them"). */
export const HOOPOE_DROP: P3 = p(sx(0), 8, -33);

/** The Queen's procession from the gate of Solomon's court to the hall. */
export const PROCESSION_PATH: Array<[number, number]> = [
  [cx(0), 104],
  [cx(0), 60],
  [cx(0), 12],
  [cx(0), -2],
  [cx(0), -30],
  [cx(2), -52],
  [PLACES.queenBeforeThrone.x, PLACES.queenBeforeThrone.z],
];

/** The envoys' route from the road to the courtyard. */
export const ENVOY_PATH: Array<[number, number]> = [
  [cx(62), 270],
  [cx(26), 190],
  [cx(0), 130],
  [cx(0), 96],
  [cx(0), 40],
  [cx(0), 16],
];

/** Point at distance `u` (metres) along a polyline; clamps to its ends. Also returns the direction. */
export function alongPath(path: Array<[number, number]>, u: number): { x: number; z: number; dx: number; dz: number } {
  let rest = Math.max(0, u);
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i];
    const [bx, bz] = path[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (rest <= len || i === path.length - 2) {
      const t = len > 0 ? clamp(rest / len, 0, 1) : 0;
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / (len || 1), dz: (bz - az) / (len || 1) };
    }
    rest -= len;
  }
  const [x, z] = path[path.length - 1];
  return { x, z, dx: 0, dz: 1 };
}

/** Like alongPath, but straight on before the start of the path and past its end. */
export function beyondPath(path: Array<[number, number]>, u: number): { x: number; z: number; dx: number; dz: number } {
  const p = alongPath(path, u);
  const over = u < 0 ? u : Math.max(0, u - pathLength(path));
  return { ...p, x: p.x + p.dx * over, z: p.z + p.dz * over };
}

export function pathLength(path: Array<[number, number]>): number {
  let l = 0;
  for (let i = 0; i < path.length - 1; i++) l += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  return l;
}

/** Yaw that makes an object modelled facing +z face the direction (dx, dz). */
export const facingYaw = (dx: number, dz: number): number => Math.atan2(dx, dz);
