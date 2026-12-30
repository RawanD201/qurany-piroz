/**
 * The landscape: an ARTISTIC reconstruction. The Quran does not name or
 * describe the place, the mountain or the city (it says only "the city",
 * 18:19), so everything here is imagined: a valley with a city, a long slope
 * to a rock terrace on the mountainside, and the cave in the cliff behind it,
 * its mouth facing north over the valley.
 *
 * Coordinates: metres, +y up, north = -z, east = +x. The cave's mouth is at
 * the origin (x = 0, z = 0) on a terrace at TERRACE_Y.
 */
import { clamp01, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';
import { TERRACE_Y } from './cave/caveShape';

export { TERRACE_Y };
export const EYE_HEIGHT = 1.62;
export const VALLEY_Y = 18;
/** The city in the valley (artistic). */
export const CITY = { x: 70, z: -1080, radius: 215 } as const;
/** The city's street grid is turned by this angle (radians). */
export const CITY_ROT = 0.21;
export const BLOCK = 27;
/** The free-walking area. */
export const WALK_BOUNDS = { minX: -900, maxX: 900, minZ: -1650, maxZ: 420 } as const;

export const LOCATIONS = {
  mouth: { x: 0, z: -0.8 },
  terrace: { x: 2, z: -11 },
  oldTree: { x: -11.5, z: -12.5 },
  pathTop: { x: 2, z: -16 },
  pathMid: { x: -26, z: -262 },
  pathFoot: { x: 4, z: -560 },
  cityGate: { x: 54, z: -868 },
  ridge: { x: -36, z: 70 },
  valley: { x: -210, z: -760 },
  overlook: { x: 30, z: -150 },
} as const;

// ---------------------------------------------------------------------------
// Polylines
// ---------------------------------------------------------------------------

export interface Polyline {
  pts: Array<[number, number]>;
  /** Cumulative length at each point. */
  cum: number[];
  length: number;
}

export function makePolyline(pts: Array<[number, number]>): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, length: cum[cum.length - 1] };
}

/** Centripetal-free Catmull-Rom resampling of control points into a dense polyline. */
function smoothPath(ctrl: Array<[number, number]>, step: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const p = (i: number) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const [x0, z0] = p(i - 1);
    const [x1, z1] = p(i);
    const [x2, z2] = p(i + 1);
    const [x3, z3] = p(i + 2);
    const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([cr(x0, x1, x2, x3), cr(z0, z1, z2, z3)]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}

export function pointOnPolyline(pl: Polyline, u: number): { x: number; z: number; dirX: number; dirZ: number } {
  const s = Math.max(0, Math.min(pl.length, u));
  let i = 1;
  while (i < pl.cum.length - 1 && pl.cum[i] < s) i++;
  const a = pl.pts[i - 1];
  const b = pl.pts[i];
  const seg = pl.cum[i] - pl.cum[i - 1] || 1;
  const t = (s - pl.cum[i - 1]) / seg;
  const dx = (b[0] - a[0]) / seg;
  const dz = (b[1] - a[1]) / seg;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dirX: dx, dirZ: dz };
}

export function closestOnPolyline(pl: Polyline, x: number, z: number): { d: number; u: number; x: number; z: number } {
  let best = { d: Infinity, u: 0, x: 0, z: 0 };
  const pts = pl.pts;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0];
    const az = pts[i - 1][1];
    const bx = pts[i][0];
    const bz = pts[i][1];
    const vx = bx - ax;
    const vz = bz - az;
    const l2 = vx * vx + vz * vz || 1;
    let t = ((x - ax) * vx + (z - az) * vz) / l2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + vx * t;
    const pz = az + vz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, u: pl.cum[i - 1] + Math.sqrt(l2) * t, x: px, z: pz };
  }
  return best;
}

/**
 * The mountain path from the cave terrace down to the city gate (artistic).
 * u = 0 at the terrace, u = length at the city gate.
 */
export const MOUNTAIN_PATH: Polyline = makePolyline(
  smoothPath(
    [
      [2, -15],
      [-10, -28],
      [-26, -50],
      [-12, -76],
      [18, -100],
      [36, -128],
      [12, -160],
      [-24, -190],
      [-46, -224],
      [-26, -262],
      [10, -298],
      [38, -340],
      [30, -398],
      [8, -458],
      [2, -530],
      [14, -620],
      [34, -720],
      [48, -800],
      [54, -868],
    ],
    3,
  ),
);
const PATH_MIN = { x: -60, z: -880 };
const PATH_MAX = { x: 70, z: 0 };

/** Route of the young men in the guided account: the city gate -> terrace -> just inside the cave. */
export function routePoint(u: number): { x: number; z: number; dirX: number; dirZ: number; inside: boolean } {
  // u in 0..1: 0..0.94 along the path (reversed: from the city up to the terrace), then into the mouth.
  const L = MOUNTAIN_PATH.length;
  if (u <= 0.94) {
    const p = pointOnPolyline(MOUNTAIN_PATH, L * (1 - u / 0.94));
    return { x: p.x, z: p.z, dirX: -p.dirX, dirZ: -p.dirZ, inside: false };
  }
  const t = (u - 0.94) / 0.06;
  const x = lerp(2, 0.6, t);
  const z = lerp(-15, 4.5, t);
  return { x, z, dirX: -0.07, dirZ: 1, inside: z > -0.5 };
}

/** The place on the route so many metres further on (or back) than `u`: a step in `u` is shorter on its last stretch, into the cave. A little beyond its end (1) one is deep in the passage. */
export function alongRoute(u: number, metres: number): number {
  const L = MOUNTAIN_PATH.length;
  const rest = Math.hypot(1.4, 19.5);
  const m = Math.max(0, Math.min(L + rest + 5, (u <= 0.94 ? (u / 0.94) * L : L + ((u - 0.94) / 0.06) * rest) + metres));
  return m <= L ? (m / L) * 0.94 : 0.94 + ((m - L) / rest) * 0.06;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** North-south profile of the land at a given (shifted) z. */
function profile(z: number): number {
  let h = VALLEY_Y;
  h += 25 * smoothstep(-1000, -500, z);
  h += 97 * smoothstep(-520, -20, z);
  // The mountain range rising behind the terrace.
  h += 90 * smoothstep(-20, 160, z) + 120 * smoothstep(100, 600, z) + 420 * smoothstep(400, 2600, z);
  // Hills and mountains on the far side of the valley.
  h += 170 * smoothstep(-1450, -2500, z) + 650 * smoothstep(-2400, -6500, z);
  // The valley opens out to the east and west far away.
  return h;
}

/** Line of the cliff face around the cave (curving forward on both sides: a shallow bay). */
export function faceZ(x: number): number {
  const ax = Math.abs(x);
  const wobble = (fbm2(x / 9 + 3.1, 1.7, 3, 61) - 0.5) * 3.2 * smoothstep(4, 14, ax);
  return -0.0045 * x * x + wobble;
}

function cliffProfile(zz: number): number {
  return TERRACE_Y + 23 * smoothstep(-1.4, 2.6, zz) + 27 * smoothstep(2, 30, zz) + 34 * smoothstep(24, 120, zz);
}

/** Terrain without the cut of the mountain path. */
function preHeight(x: number, z: number): number {
  const ax = Math.abs(x);
  const nearCave = 1 - smoothstep(90, 260, ax);
  const zOff = (70 * Math.sin(x / 310 + 0.6) + 40 * Math.sin(x / 133 + 2.1) + 22 * Math.sin(x / 61)) * (1 - nearCave);
  const zz = z + zOff;
  let h = profile(zz);
  // Far hills to the east and west.
  h += 260 * smoothstep(1800, 5200, ax);
  // Ruggedness grows with height: ridged crests on the mountains, softer swells below.
  const high = smoothstep(140, 520, h);
  h += (ridged2(x / 640 + 7.3, z / 640 + 2.9, 5, 11) - 0.35) * 360 * high;
  h += (fbm2(x / 230, z / 230, 4, 12) - 0.5) * 46 * smoothstep(40, 260, h);
  h += (fbm2(x / 320 + 4, z / 320 + 9, 3, 14) - 0.5) * 9;
  h += (fbm2(x / 42, z / 42, 3, 13) - 0.5) * 4.5 * smoothstep(30, 120, h);

  // The cliff and the terrace around the cave.
  const mX = 1 - smoothstep(58, 118, ax);
  const mZ = smoothstep(-75, -32, z) * (1 - smoothstep(150, 270, z));
  const blend = mX * mZ;
  if (blend > 0) {
    const zf = z - faceZ(x);
    let c = cliffProfile(zf);
    // Rock ledges and buttresses on the face and above it.
    c += (fbm2(x / 14, z / 14, 3, 21) - 0.5) * 7 * smoothstep(1, 14, zf);
    c += (ridged2(x / 60, z / 60, 3, 22) - 0.4) * 16 * smoothstep(20, 80, zf);
    h = lerp(h, c, blend);
    // The terrace: level ground in front of the mouth.
    const er = Math.hypot(x / 25, (z + 11) / 14);
    const terrace = (1 - smoothstep(0.62, 1.0, er)) * (1 - smoothstep(-3.4, -1.4, zf));
    if (terrace > 0) h = lerp(h, TERRACE_Y + (fbm2(x / 5, z / 5, 2, 23) - 0.5) * 0.18, terrace);
  }

  // The city stands on level ground in the valley.
  const cd = Math.hypot(x - CITY.x, z - CITY.z);
  const city = 1 - smoothstep(CITY.radius - 30, CITY.radius + 70, cd);
  if (city > 0) h = lerp(h, VALLEY_Y + 1.2 + (fbm2(x / 90, z / 90, 2, 24) - 0.5) * 1.4, city);
  return h;
}

/** Standing ground (the cave interior is not part of this; see Collision). */
export function terrainHeight(x: number, z: number): number {
  const h = preHeight(x, z);
  if (x < PATH_MIN.x || x > PATH_MAX.x || z < PATH_MIN.z || z > PATH_MAX.z) return h;
  const c = closestOnPolyline(MOUNTAIN_PATH, x, z);
  if (c.d > 5) return h;
  // The path is cut level across the slope (the height of its centre line).
  const k = 1 - smoothstep(1.4, 4.6, c.d);
  const centre = preHeight(c.x, c.z) - 0.12;
  return lerp(h, centre, k);
}

// ---------------------------------------------------------------------------
// Ground classification (for picking and footsteps)
// ---------------------------------------------------------------------------

export type GroundKind = 'terrace' | 'path' | 'city' | 'valley' | 'mountain' | 'cave';

export function pathDistance(x: number, z: number): number {
  if (x < PATH_MIN.x - 10 || x > PATH_MAX.x + 10 || z < PATH_MIN.z - 10 || z > PATH_MAX.z + 10) return Infinity;
  return closestOnPolyline(MOUNTAIN_PATH, x, z).d;
}

export function groundKind(x: number, z: number): GroundKind {
  if (Math.hypot(x / 25, (z + 11) / 14) < 1 && z < 0) return 'terrace';
  if (pathDistance(x, z) < 2.6) return 'path';
  if (Math.hypot(x - CITY.x, z - CITY.z) < CITY.radius) return 'city';
  const h = terrainHeight(x, z);
  if (h < 60 && z < -500) return 'valley';
  return 'mountain';
}

// ---------------------------------------------------------------------------
// The city (artistic): it grows and changes over the centuries.
// ---------------------------------------------------------------------------

export type BuildingKind = 'house' | 'hall' | 'tower' | 'wall' | 'colonnade';

export interface Building {
  id: number;
  kind: BuildingKind;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rot: number;
  /** 0 = the old town, 1 = later growth, 2 = latest. Changes materials and roofs. */
  style: 0 | 1 | 2;
  roof: 'flat' | 'gable';
  /** Years (of the stay) when it was built and when it was gone. */
  born: number;
  gone: number;
}

/** City-local block coordinates -> world. */
export function cityToWorld(bx: number, bz: number): [number, number] {
  const c = Math.cos(CITY_ROT);
  const s = Math.sin(CITY_ROT);
  return [CITY.x + bx * c - bz * s, CITY.z + bx * s + bz * c];
}

/** Ring walls of the city: the old wall and, later, a wider one. */
export const WALLS = [
  { radius: 128, born: -400, gone: 205, height: 6 },
  { radius: 205, born: 150, gone: 9999, height: 7 },
] as const;

let cityCache: Building[] | null = null;

export function cityBuildings(): Building[] {
  if (cityCache) return cityCache;
  const rng = createRng(1809);
  const out: Building[] = [];
  let id = 0;
  const add = (b: Omit<Building, 'id'>) => out.push({ ...b, id: id++ });
  const span = Math.ceil(CITY.radius / BLOCK) + 1;
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      const bx = i * BLOCK;
      const bz = j * BLOCK;
      const r = Math.hypot(bx, bz);
      if (r > 198) continue;
      // Leave open squares: a market near the centre and one in the later town.
      if ((i === 0 && j === 0) || (i === 3 && j === -2)) continue;
      // Road from the south gate towards the centre.
      if (Math.abs(i) === 0 && j > 0) continue;
      const oldTown = r < 112;
      // The old town exists from the start; the later quarters grow outward.
      const bornBase = oldTown ? -400 + rng() * 300 : 30 + ((r - 112) / 86) * 150 + rng() * 40;
      if (oldTown && i === 1 && j === -1) {
        // A large hall in the old town (a generic civic building).
        const [x, z] = cityToWorld(bx, bz);
        add({ kind: 'hall', x, z, w: 20, d: 14, h: 9, rot: CITY_ROT, style: 0, roof: 'gable', born: -380, gone: 9999 });
        continue;
      }
      // Four lots per block.
      for (let q = 0; q < 4; q++) {
        if (rng() < (oldTown ? 0.08 : 0.18)) continue;
        const lx = bx + (q % 2 === 0 ? -6 : 6) + (rng() - 0.5) * 1.5;
        const lz = bz + (q < 2 ? -6 : 6) + (rng() - 0.5) * 1.5;
        const [x, z] = cityToWorld(lx, lz);
        const w = 6 + rng() * 3.5;
        const d = 6 + rng() * 3.5;
        const style: 0 | 1 = oldTown ? 0 : 1;
        const born = bornBase + rng() * 25;
        // Some old houses are replaced in later centuries by houses of the later style.
        let gone = 9999;
        if (oldTown && rng() < 0.45) gone = 70 + rng() * 200;
        add({
          kind: 'house',
          x,
          z,
          w,
          d,
          h: (oldTown ? 3.4 : 4.2) + rng() * (oldTown ? 2 : 3),
          rot: CITY_ROT + (rng() - 0.5) * 0.04,
          style,
          roof: oldTown ? 'flat' : rng() < 0.7 ? 'gable' : 'flat',
          born,
          gone,
        });
        if (gone < 9999) {
          const late = gone > 200;
          add({
            kind: 'house',
            x,
            z,
            w: w * (late ? 1.15 : 1.05),
            d: d * (late ? 1.15 : 1.05),
            h: 4.5 + rng() * (late ? 4.5 : 3),
            rot: CITY_ROT,
            style: late ? 2 : 1,
            roof: rng() < 0.75 ? 'gable' : 'flat',
            born: gone + 2 + rng() * 10,
            gone: 9999,
          });
        }
      }
    }
  }
  // Later public buildings: a colonnaded hall by the new square and towers on the new wall.
  {
    const [x, z] = cityToWorld(3 * BLOCK, -2 * BLOCK - 14);
    add({ kind: 'colonnade', x, z, w: 26, d: 10, h: 7, rot: CITY_ROT, style: 2, roof: 'gable', born: 228, gone: 9999 });
  }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.3;
    const x = CITY.x + Math.cos(a) * WALLS[1].radius;
    const z = CITY.z + Math.sin(a) * WALLS[1].radius;
    add({ kind: 'tower', x, z, w: 6, d: 6, h: 11, rot: a, style: 1, roof: 'flat', born: 152 + rng() * 30, gone: 9999 });
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.5;
    const x = CITY.x + Math.cos(a) * WALLS[0].radius;
    const z = CITY.z + Math.sin(a) * WALLS[0].radius;
    add({ kind: 'tower', x, z, w: 5, d: 5, h: 8.5, rot: a, style: 0, roof: 'flat', born: -390, gone: 200 + rng() * 40 });
  }
  cityCache = out;
  return out;
}

/** Wall segments (as thin boxes) of both rings, with gaps for gates. */
export function wallSegments(): Building[] {
  const out: Building[] = [];
  let id = 10000;
  WALLS.forEach((w, wi) => {
    const n = wi === 0 ? 40 : 64;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2;
      const a1 = ((k + 1) / n) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      // Gates: south (towards the mountain path), north, east and west.
      const gate = [Math.PI / 2, -Math.PI / 2, 0, Math.PI].some((g) => Math.abs(Math.atan2(Math.sin(am - g), Math.cos(am - g))) < (wi === 0 ? 0.06 : 0.04));
      if (gate) continue;
      const x = CITY.x + Math.cos(am) * w.radius;
      const z = CITY.z + Math.sin(am) * w.radius;
      const len = 2 * w.radius * Math.sin((a1 - a0) / 2) + 0.6;
      out.push({ id: id++, kind: 'wall', x, z, w: len, d: 2.2, h: w.height, rot: am + Math.PI / 2, style: wi === 0 ? 0 : 1, roof: 'flat', born: w.born, gone: w.gone });
    }
  });
  return out;
}

/** Is the building standing in a given year? */
export function standing(b: Pick<Building, 'born' | 'gone'>, year: number): boolean {
  return year >= b.born + 1 && year < b.gone;
}

// ---------------------------------------------------------------------------
// Fields around the city (they spread over the centuries)
// ---------------------------------------------------------------------------

export interface Field {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
  born: number;
  crop: number;
}

let fieldCache: Field[] | null = null;

export function fields(): Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(77);
  const out: Field[] = [];
  for (let k = 0; k < 220; k++) {
    const a = rng() * Math.PI * 2;
    const r = 235 + rng() * 380;
    const x = CITY.x + Math.cos(a) * r * 1.35;
    const z = CITY.z + Math.sin(a) * r * 0.85;
    if (z > -560 || z < -1560) continue;
    if (pathDistance(x, z) < 12) continue;
    const near = r < 360;
    out.push({
      x,
      z,
      w: 26 + rng() * 34,
      d: 18 + rng() * 26,
      rot: CITY_ROT + (rng() - 0.5) * 0.3,
      born: near ? -300 + rng() * 260 : 20 + rng() * 260,
      crop: rng(),
    });
  }
  fieldCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Vegetation: every plant has a life, so the landscape renews itself.
// ---------------------------------------------------------------------------

export type TreeKind = 'pine' | 'cypress' | 'oak' | 'olive';

export interface PlantLife {
  x: number;
  z: number;
  rot: number;
  /** Full-grown size multiplier. */
  scale: number;
  /** Year it sprouted (or was planted) and year it died. */
  born: number;
  died: number;
}

export interface TreePlacement extends PlantLife {
  kind: TreeKind;
}

/** Keeps plants off the path, the terrace, the cliff and the city. */
function plantAllowed(x: number, z: number, slopeLimit: number): boolean {
  if (Math.hypot(x / 30, (z + 8) / 22) < 1) return false; // terrace and cave front
  if (z > -6 && z < 40 && Math.abs(x) < 62) return false; // the cliff
  if (pathDistance(x, z) < 4.5) return false;
  if (Math.hypot(x - CITY.x, z - CITY.z) < CITY.radius + 12) return false;
  const h = terrainHeight(x, z);
  const s = Math.hypot(terrainHeight(x + 2, z) - terrainHeight(x - 2, z), terrainHeight(x, z + 2) - terrainHeight(x, z - 2)) / 4;
  return s < slopeLimit && h < 560;
}

/** A chain of lives at one site: a plant grows, dies, and another sprouts nearby. */
function lifeChain(rng: () => number, x: number, z: number, scale: number, firstBorn: number, lifeMin: number, lifeMax: number, into: PlantLife[]): void {
  let born = firstBorn;
  let px = x;
  let pz = z;
  for (let g = 0; g < 6 && born < 330; g++) {
    const died = born + lifeMin + rng() * (lifeMax - lifeMin);
    into.push({ x: px, z: pz, rot: rng() * Math.PI * 2, scale: scale * (0.8 + rng() * 0.4), born, died });
    born = died + 2 + rng() * 25;
    px += (rng() - 0.5) * 5;
    pz += (rng() - 0.5) * 5;
  }
}

const treeCache = new Map<number, TreePlacement[]>();

export function treePlacements(scale: number): TreePlacement[] {
  const cached = treeCache.get(scale);
  if (cached) return cached;
  const rng = createRng(2601);
  const out: TreePlacement[] = [];
  const tries = Math.round(3200 * scale);
  for (let i = 0; i < tries; i++) {
    // Denser near the cave and the path, sparser far away.
    const near = rng() < 0.45;
    const x = near ? (rng() - 0.5) * 700 : (rng() - 0.5) * 2600;
    const z = near ? -rng() * 900 + 60 : -rng() * 2200 + 400;
    if (!plantAllowed(x, z, 0.75)) continue;
    const h = terrainHeight(x, z);
    const dens = fbm2(x / 160, z / 160, 3, 31);
    if (dens < 0.42) continue;
    // The valley floor is farmland: only a few trees stand there.
    if (h < 45 && rng() < 0.8) continue;
    const kindRoll = rng();
    const kind: TreeKind = h > 230 ? (kindRoll < 0.8 ? 'pine' : 'cypress') : kindRoll < 0.38 ? 'oak' : kindRoll < 0.72 ? 'pine' : kindRoll < 0.86 ? 'cypress' : 'olive';
    const lives: PlantLife[] = [];
    const life = kind === 'olive' ? [250, 600] : kind === 'oak' ? [110, 320] : kind === 'pine' ? [90, 260] : [140, 380];
    lifeChain(rng, x, z, 0.75 + rng() * 0.55, -life[0] * rng() * 1.2, life[0], life[1], lives);
    for (const l of lives) out.push({ ...l, kind });
  }
  // Olive groves planted on the lower slopes near the city over the centuries.
  for (let g = 0; g < 9; g++) {
    const gx = CITY.x + (rng() - 0.5) * 700;
    const gz = -600 - rng() * 220;
    const planted = 20 + rng() * 230;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        const x = gx + (c - 3.5) * 9 + (rng() - 0.5) * 2;
        const z = gz + (r - 2.5) * 9 + (rng() - 0.5) * 2;
        if (!plantAllowed(x, z, 0.5)) continue;
        if (rng() < 0.12 * scale) continue;
        out.push({ kind: 'olive', x, z, rot: rng() * Math.PI * 2, scale: 0.75 + rng() * 0.2, born: planted + rng() * 6, died: planted + 400 + rng() * 300 });
      }
    }
  }
  // The old tree on the terrace (symbolic of the generations): it falls, and a young tree grows in its place.
  out.push({ kind: 'oak', x: LOCATIONS.oldTree.x, z: LOCATIONS.oldTree.z, rot: 1.1, scale: 1.25, born: -260, died: 142 });
  out.push({ kind: 'oak', x: LOCATIONS.oldTree.x + 2.4, z: LOCATIONS.oldTree.z - 1.6, rot: 2.3, scale: 1.05, born: 151, died: 9999 });
  treeCache.set(scale, out);
  return out;
}

export interface ShrubPlacement extends PlantLife {
  /** Shrubs that slowly grow over the terrace and partly screen the mouth. */
  overgrowth: boolean;
}

const shrubCache = new Map<number, ShrubPlacement[]>();

export function shrubPlacements(scale: number): ShrubPlacement[] {
  const cached = shrubCache.get(scale);
  if (cached) return cached;
  const rng = createRng(911);
  const out: ShrubPlacement[] = [];
  const tries = Math.round(4800 * scale);
  for (let i = 0; i < tries; i++) {
    const near = rng() < 0.55;
    const x = near ? (rng() - 0.5) * 420 : (rng() - 0.5) * 2200;
    const z = near ? -rng() * 700 + 40 : -rng() * 2000 + 300;
    if (!plantAllowed(x, z, 0.9)) continue;
    if (fbm2(x / 90 + 5, z / 90 + 2, 3, 41) < 0.4) continue;
    const lives: PlantLife[] = [];
    lifeChain(rng, x, z, 0.6 + rng() * 0.8, -80 * rng(), 50, 170, lives);
    for (const l of lives) out.push({ ...l, overgrowth: false });
  }
  // Overgrowth around the terrace and the mouth (it never closes the way in).
  const spots: Array<[number, number, number]> = [
    [-6.5, -3.2, 40],
    [-9, -6, 22],
    [5.5, -2.6, 65],
    [8.5, -5.5, 30],
    [12, -8, 18],
    [-14, -9, 55],
    [3.8, -1.6, 120],
    [-4.2, -1.8, 95],
    [15, -14, 10],
    [-17, -16, 35],
  ];
  for (const [x, z, born] of spots) {
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 1.3 + rng() * 0.7, born, died: 9999, overgrowth: true });
  }
  shrubCache.set(scale, out);
  return out;
}

export interface RockPlacement {
  x: number;
  z: number;
  rot: number;
  scale: number;
  tilt: number;
}

const rockCache = new Map<number, RockPlacement[]>();

/** Boulders and rock outcrops (they do not change). */
export function rockPlacements(scale: number): RockPlacement[] {
  const cached = rockCache.get(scale);
  if (cached) return cached;
  const rng = createRng(5150);
  const out: RockPlacement[] = [];
  // Fallen blocks along the foot of the cliff, framing the mouth (on level ground, clear of the way in).
  for (let k = 0; k < 22; k++) {
    const scale = 0.9 + rng() * 1.6;
    const x = (rng() < 0.5 ? -1 : 1) * (4 + 1.45 * scale + rng() * 46);
    const z = faceZ(x) - 1.2 - scale * 0.8 - rng() * 3;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale, tilt: (rng() - 0.5) * 0.3 });
  }
  const tries = Math.round(1700 * scale);
  for (let i = 0; i < tries; i++) {
    const x = (rng() - 0.5) * 1600;
    const z = -rng() * 1700 + 380;
    if (Math.hypot(x / 26, (z + 9) / 16) < 1) continue;
    if (pathDistance(x, z) < 3.5) continue;
    if (Math.hypot(x - CITY.x, z - CITY.z) < CITY.radius + 30) continue;
    const h = terrainHeight(x, z);
    if (h > 600) continue;
    const s = clamp01(Math.hypot(terrainHeight(x + 2, z) - terrainHeight(x - 2, z), terrainHeight(x, z + 2) - terrainHeight(x, z - 2)) / 4);
    if (rng() > 0.25 + s) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.35 + rng() * rng() * 2.4, tilt: (rng() - 0.5) * 0.6 });
  }
  rockCache.set(scale, out);
  return out;
}

/** Plant growth factor at an age (years): a slow rise to full size, then a quick fall when it dies. */
export function plantSize(life: Pick<PlantLife, 'born' | 'died'>, year: number, maturity: number): number {
  const age = year - life.born;
  if (age < 0) return 0;
  const grow = 0.06 + 0.94 * Math.pow(smoothstep(0, maturity, age), 0.8);
  const fade = 1 - smoothstep(life.died, life.died + 3, year);
  return grow * fade;
}
