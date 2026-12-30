/**
 * The layout of the world: terrain, the Sacred House and the dwellings of the
 * valley, the approach route of the army, the place where it halted, its
 * encampment and the scenery. Pure functions and data, no three.js, so it can
 * be unit-tested and shared by rendering, collision and picking.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. Surah Al-Fil (105:1–5) does
 * not describe the landscape, the route or any place. The geography is a
 * compressed, simplified impression of the valleys east of Makkah, where later
 * historical accounts place the event (see the "route", "halt" and "camp"
 * panels); distances are shortened so the whole account can be explored.
 *
 * Coordinates: metres, +y up. The Sacred House is at (0, 0).
 * North is -z, east is +x. Camera yaw 0 looks north (-z); positive yaw turns left.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.65;

/**
 * The Sacred House (reconstruction): a plain cube of stone with a dark
 * covering. Its exact size and form in the sixth century are not known; reports
 * describe it as lower than today. `rot` turns its walls so that its corners
 * point roughly to the cardinal directions, as they do today.
 */
export const KAABA = { x: 0, z: 0, w: 11.6, d: 10.4, h: 8.6, rot: 0.72 } as const;
/** Open ground kept clear around the House. */
export const SANCTUARY_RADIUS = 40;
/** Visitors cannot come closer than this to the walls of the House (respect). */
export const KAABA_MARGIN = 1.6;

export type XZ = [number, number];

// ---------------------------------------------------------------------------
// Polylines (the army's route, the western valley)
// ---------------------------------------------------------------------------

export interface Polyline {
  id: string;
  pts: XZ[];
  /** Cumulative length at each point. */
  cum: number[];
  length: number;
}

function polyline(id: string, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { id, pts, cum, length: cum[cum.length - 1] };
}

export interface PolylineHit {
  /** Distance from the point to the polyline. */
  d: number;
  /** Arc length of the closest point. */
  u: number;
  /** Closest point. */
  x: number;
  z: number;
  /** Unit tangent at the closest point. */
  tx: number;
  tz: number;
}

export function closestOnPolyline(pl: Polyline, x: number, z: number): PolylineHit {
  let best: PolylineHit = { d: Infinity, u: 0, x: 0, z: 0, tx: 1, tz: 0 };
  for (let i = 0; i < pl.pts.length - 1; i++) {
    const [ax, az] = pl.pts[i];
    const [bx, bz] = pl.pts[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / len2, 0, 1);
    const px = ax + dx * t;
    const pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best.d) {
      const len = Math.sqrt(len2);
      best = { d, u: pl.cum[i] + len * t, x: px, z: pz, tx: dx / len, tz: dz / len };
    }
  }
  return best;
}

/** Point and (smoothed) unit tangent at arc length u (clamped). */
export function pointOnPolyline(pl: Polyline, u: number): { x: number; z: number; tx: number; tz: number } {
  const uu = clamp(u, 0, pl.length);
  let i = 0;
  while (i < pl.pts.length - 2 && pl.cum[i + 1] < uu) i++;
  const [ax, az] = pl.pts[i];
  const [bx, bz] = pl.pts[i + 1];
  const seg = pl.cum[i + 1] - pl.cum[i] || 1;
  const t = (uu - pl.cum[i]) / seg;
  let tx = (bx - ax) / seg;
  let tz = (bz - az) / seg;
  // Blend tangents near the corners so formations turn smoothly.
  const blend = 40;
  if (uu - pl.cum[i] < blend && i > 0) {
    const [px, pz] = pl.pts[i - 1];
    const ps = pl.cum[i] - pl.cum[i - 1] || 1;
    const k = 0.5 - 0.5 * ((uu - pl.cum[i]) / blend);
    tx = lerp(tx, (ax - px) / ps, k);
    tz = lerp(tz, (az - pz) / ps, k);
  } else if (pl.cum[i + 1] - uu < blend && i < pl.pts.length - 2) {
    const [nx, nz] = pl.pts[i + 2];
    const ns = pl.cum[i + 2] - pl.cum[i + 1] || 1;
    const k = 0.5 - 0.5 * ((pl.cum[i + 1] - uu) / blend);
    tx = lerp(tx, (nx - bx) / ns, k);
    tz = lerp(tz, (nz - bz) / ns, k);
  }
  const l = Math.hypot(tx, tz) || 1;
  return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: tx / l, tz: tz / l };
}

/**
 * The approach of the army, from the sanctuary eastwards through a gorge, the
 * plain where it halted and on to its encampment. The army moves along it
 * from the east (high u) towards the House (u = 0).
 */
export const ROUTE = polyline('route', [
  [40, -25],
  [180, -95],
  [360, -170],
  [560, -215],
  [800, -240],
  [1050, -250],
  [1300, -245],
  [1550, -225],
  [1850, -190],
  [2150, -160],
  [2450, -140],
  [2750, -120],
  [3100, -110],
]);

/** The valley that opens from the sanctuary towards the west (and, far away, the sea). */
export const WEST_VALLEY = polyline('west', [
  [-30, 20],
  [-250, 120],
  [-600, 260],
  [-1100, 420],
  [-1800, 600],
  [-2600, 800],
  [-4200, 1100],
]);

/** Where the head of the army (the lead elephant) halts in the valley. */
export const HALT_U = 1300;
/** Where the head of the army stands at the encampment. */
export const CAMP_U = 2380;
/** Where a guided march begins (part-way, so it reaches the halt within a chapter). */
export const MARCH_START_U = 2050;

const at = (u: number) => pointOnPolyline(ROUTE, u);
const HALT_P = at(HALT_U);
const CAMP_P = at(CAMP_U + 220);

export const LOCATIONS = {
  kaaba: { x: 0, z: 0 },
  /** The well of Zamzam (reconstruction of its place, east of the House). */
  zamzam: { x: 24, z: 9 },
  /** The plain where the army halted (later accounts: the valley of Muhassir). */
  halt: { x: HALT_P.x + 70, z: HALT_P.z },
  /** The army's encampment (later accounts: al-Mughammis). */
  camp: { x: CAMP_P.x, z: CAMP_P.z - 40 },
  /** A shelf on the mountainside where people of Makkah watch from a distance. */
  shelf: { x: 700, z: -505 },
  /** A peak east of the sanctuary (cf. Abu Qubays; position is a reconstruction). */
  eastPeak: { x: 250, z: 120 },
  /** A peak west of the sanctuary (cf. Qu'ayqi'an; position is a reconstruction). */
  westPeak: { x: -250, z: -215 },
  /** A viewpoint in the gorge between Makkah and the plain. */
  gorge: { x: 470, z: -192 },
  /** Far western view along the valley. */
  westValley: { x: -560, z: 255 },
} as const;

/** Elevation and radius of the flattened shelf where the Makkans watch. */
export const SHELF = { ...LOCATIONS.shelf, y: 46, r: 34 } as const;

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** Half-width of the valley floor along the route (metres). */
export function routeHalfWidth(u: number): number {
  if (u < 120) return lerp(150, 95, smoothstep(0, 120, u));
  if (u < 520) return lerp(95, 88, smoothstep(120, 520, u));
  if (u < 780) return lerp(88, 250, smoothstep(520, 780, u));
  if (u < 1750) return 250 + 25 * Math.sin(u * 0.006);
  if (u < 2150) return lerp(250, 190, smoothstep(1750, 2150, u));
  if (u < 2400) return lerp(190, 340, smoothstep(2150, 2400, u));
  return 340;
}

/** Floor elevation along the route: rises gently from the sanctuary to the east. */
export function routeFloor(u: number): number {
  return 26 * smoothstep(0, 3000, u) + 3 * Math.sin(u * 0.0021);
}

function westHalfWidth(u: number): number {
  return lerp(130, 420, smoothstep(0, 2500, u));
}

/** 0..1: how much of the open basin around the sanctuary is at (x, z). */
function basinOpen(x: number, z: number): number {
  // An irregular basin: wider towards the north-west and south-west.
  const a = Math.atan2(z, x);
  const r = Math.hypot(x, z);
  const edge = 225 + 45 * Math.sin(a * 2 + 0.8) + 28 * Math.sin(a * 5 + 2.1) + 30 * (fbm2(Math.cos(a) * 2, Math.sin(a) * 2, 3, 17) - 0.5);
  return 1 - smoothstep(edge - 40, edge + 110, r);
}

/** Raw mountain relief (metres above the valley floor) where the ground is not open. */
function mountainRelief(x: number, z: number): number {
  const big = ridged2(x / 900 + 3.1, z / 900 - 1.7, 5, 811);
  const mid = ridged2(x / 300, z / 300, 4, 812);
  const crag = ridged2(x / 120 + 7.3, z / 120 - 2.9, 3, 814);
  const fine = fbm2(x / 60, z / 60, 3, 813);
  // Bare granite: broad massifs, sharp ridges and broken, craggy faces.
  let h = 60 + 200 * big + 90 * mid + 38 * crag * crag + 22 * (fine - 0.5);
  // The two named peaks beside the sanctuary (reconstruction of their form).
  const e = LOCATIONS.eastPeak;
  const w = LOCATIONS.westPeak;
  h += 95 * Math.exp(-((x - e.x) ** 2 + (z - e.z) ** 2) / (2 * 120 * 120));
  h += 70 * Math.exp(-((x - w.x) ** 2 + (z - w.z) ** 2) / (2 * 110 * 110));
  // Mountains grow higher away from the valleys; the far horizon is a range of peaks.
  const r = Math.hypot(x - 1200, z + 200);
  h *= 0.85 + 0.6 * smoothstep(1500, 5000, r);
  return h;
}

function openFrom(x: number, z: number, rh: PolylineHit, wh: PolylineHit): number {
  const rw = routeHalfWidth(rh.u);
  // Soft foot slopes; past the far end of the route the valley closes.
  const endFade = 1 - smoothstep(ROUTE.length - 150, ROUTE.length + 300, rh.u + Math.max(0, x - 3100));
  const route = (1 - smoothstep(rw * 0.78, rw + 120, rh.d)) * endFade;
  const ww = westHalfWidth(wh.u);
  const west = 1 - smoothstep(ww * 0.75, ww + 160, wh.d);
  return Math.max(basinOpen(x, z), route, west);
}

/** 0..1: how open (valley floor) the ground is at (x, z); 0 = mountain. */
export function openness(x: number, z: number): number {
  return openFrom(x, z, closestOnPolyline(ROUTE, x, z), closestOnPolyline(WEST_VALLEY, x, z));
}

/** Floor elevation (before mountains are added). */
function floorFrom(x: number, z: number, rh: PolylineHit, wh: PolylineHit): number {
  const fRoute = routeFloor(rh.u);
  const fWest = -0.004 * wh.u - 6 * smoothstep(0, 4000, wh.u);
  const wR = 1 / (1 + rh.d * rh.d * 1e-4);
  const wW = 1 / (1 + wh.d * wh.d * 1e-4);
  let f = (fRoute * wR + fWest * wW) / (wR + wW);
  const r = Math.hypot(x, z);
  // A gentle bowl around the sanctuary.
  f = lerp(0.3 + 0.000012 * r * r, f, smoothstep(60, 320, r));
  // Low undulation of the sand and gravel, flattened around the House.
  const und = (fbm2(x / 110, z / 110, 3, 501) - 0.5) * 2.6 + (fbm2(x / 23, z / 23, 2, 502) - 0.5) * 0.5;
  return f + und * smoothstep(SANCTUARY_RADIUS * 0.6, SANCTUARY_RADIUS + 40, r);
}

/** Analytic terrain height in metres. */
export function terrainHeight(x: number, z: number): number {
  const rh = closestOnPolyline(ROUTE, x, z);
  const wh = closestOnPolyline(WEST_VALLEY, x, z);
  const open = openFrom(x, z, rh, wh);
  const floor = floorFrom(x, z, rh, wh);
  const m = 1 - open;
  let h = m > 0.001 ? floor + m * m * mountainRelief(x, z) : floor;
  // Flattened shelf on the mountainside (a place to watch from).
  const ds = Math.hypot(x - SHELF.x, z - SHELF.z);
  if (ds < SHELF.r + 50) {
    const k = 1 - smoothstep(SHELF.r * 0.6, SHELF.r + 50, ds);
    h = lerp(h, SHELF.y + (fbm2(x / 9, z / 9, 2, 77) - 0.5) * 0.8, k);
  }
  return h;
}

// ---------------------------------------------------------------------------
// Dwellings of the valley (reconstruction)
// ---------------------------------------------------------------------------

export interface House {
  id: number;
  x: number;
  z: number;
  /** Rotation about +y (radians). Local +z faces the street / the House. */
  rot: number;
  w: number;
  d: number;
  /** Wall height of the main block. */
  h: number;
  /** Ground height at the centre. */
  baseY: number;
  /** Optional walled yard in front (local depth, 0 = none). */
  yard: number;
  /** A small upper room on the roof (0 = none, else its width). */
  upper: number;
  tone: number;
}

export function toWorld(b: Pick<House, 'x' | 'z' | 'rot'>, lx: number, lz: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

export function toLocal(b: Pick<House, 'x' | 'z' | 'rot'>, x: number, z: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  const dx = x - b.x;
  const dz = z - b.z;
  return [dx * c - dz * s, dx * s + dz * c];
}

/** Lanes leading north and south out of the sanctuary (kept free of houses). */
export const LANES: readonly Polyline[] = [
  polyline('north', [
    [-6, -SANCTUARY_RADIUS],
    [-30, -150],
    [-20, -300],
  ]),
  polyline('south', [
    [8, SANCTUARY_RADIUS],
    [40, 140],
    [30, 300],
  ]),
];

/** Distance to the nearest lane edge (negative inside a lane): the route, the western valley and the lanes. */
export function laneClearance(x: number, z: number): number {
  let c = Math.min(closestOnPolyline(ROUTE, x, z).d - 9, closestOnPolyline(WEST_VALLEY, x, z).d - 8);
  for (const l of LANES) c = Math.min(c, closestOnPolyline(l, x, z).d - 4.5);
  return c;
}

let houseCache: House[] | null = null;

/**
 * Deterministic dwellings in the basin around the sanctuary: flat-roofed
 * houses of stone and clay, some with walled yards, clear of the open ground
 * around the House, of the lanes and of the slopes.
 */
export function houses(): readonly House[] {
  if (houseCache) return houseCache;
  const rng = createRng(1050);
  const out: House[] = [];
  const target = 190;
  for (let tries = 0; tries < 9000 && out.length < target; tries++) {
    const a = rng() * Math.PI * 2;
    const r = SANCTUARY_RADIUS + 14 + Math.pow(rng(), 0.85) * 230;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (basinOpen(x, z) < 0.97) continue;
    const w = 5 + rng() * 6;
    const d = 4.5 + rng() * 5;
    const yard = rng() < 0.35 ? 4 + rng() * 4 : 0;
    const rad = Math.hypot(w, d + yard) / 2 + 1.2;
    if (laneClearance(x, z) < rad) continue;
    // Not on slopes.
    const h0 = terrainHeight(x - rad, z);
    const h1 = terrainHeight(x + rad, z);
    const h2 = terrainHeight(x, z - rad);
    const h3 = terrainHeight(x, z + rad);
    if (Math.max(h0, h1, h2, h3) - Math.min(h0, h1, h2, h3) > 1.6) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < rad + Math.hypot(o.w, o.d + o.yard) / 2 + 1.4)) continue;
    // Face towards the sanctuary, roughly.
    const rot = Math.atan2(-x, -z) + (rng() - 0.5) * 0.5;
    out.push({
      id: out.length,
      x,
      z,
      rot,
      w,
      d,
      h: 3 + rng() * 1.6 + (rng() < 0.18 ? 2.6 : 0),
      baseY: terrainHeight(x, z),
      yard,
      upper: rng() < 0.22 ? 2.4 + rng() * 1.5 : 0,
      tone: rng(),
    });
  }
  houseCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// The encampment (reconstruction)
// ---------------------------------------------------------------------------

export interface Tent {
  x: number;
  z: number;
  rot: number;
  /** 0 ridge tent of dark cloth, 1 pale round tent, 2 large pavilion. */
  kind: 0 | 1 | 2;
  size: number;
}

let tentCache: Tent[] | null = null;

/** Tents of the encampment, around (not on) the ground where the army stands at the camp. */
export function tents(): readonly Tent[] {
  if (tentCache) return tentCache;
  const rng = createRng(2601);
  const out: Tent[] = [];
  const c = at(CAMP_U + 210);
  for (let tries = 0; tries < 4000 && out.length < 150; tries++) {
    const x = c.x + (rng() - 0.35) * 640;
    const z = c.z + (rng() - 0.5) * 520;
    const hit = closestOnPolyline(ROUTE, x, z);
    if (hit.d > routeHalfWidth(hit.u) * 0.8) continue;
    // Keep the army's standing ground (its formation) clear.
    if (hit.u > CAMP_U - 20 && hit.u < CAMP_U + 210 && hit.d < 70) continue;
    const kind: Tent['kind'] = rng() < 0.06 ? 2 : rng() < 0.6 ? 0 : 1;
    const size = kind === 2 ? 9 + rng() * 3 : 3.2 + rng() * 2;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < (t.size + size) * 0.75 + 2.5)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, kind, size });
  }
  tentCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Scenery placements
// ---------------------------------------------------------------------------

export interface Placement {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

/** Half the width of the army with its standards, and how far along the route it camps, marches, halts and flees. */
const ARMY_HALF = 51;
const ARMY_FROM = HALT_U - 10;
const ARMY_TO = CAMP_U + 230;

/**
 * Whatever would stand in the army's way, or in a tent, stands beside it instead. This only moves
 * what has been chosen already, so that everything else stays where it was. `r` is its half-width.
 */
function outOfTheWay(p: Placement, r: number): Placement {
  let { x, z } = p;
  for (let tries = 0; tries < 60; tries++) {
    const hit = closestOnPolyline(ROUTE, x, z);
    if (hit.u > ARMY_FROM && hit.u < ARMY_TO && hit.d < ARMY_HALF + r) {
      // Straight out from the road; those that stood further off end up further off.
      const side = (x - hit.x) * -hit.tz + (z - hit.z) * hit.tx < 0 ? -1 : 1;
      const d = ARMY_HALF + r + 0.5 + (hit.d / ARMY_HALF) * 16;
      x = hit.x - hit.tz * side * d;
      z = hit.z + hit.tx * side * d;
      continue;
    }
    const t = tents().find((o) => Math.hypot(o.x - x, o.z - z) < o.size * 0.9 + r);
    if (!t) break;
    const l = Math.hypot(x - t.x, z - t.z) || 1;
    x = t.x + ((x - t.x) / l) * (t.size * 0.9 + r + 0.4);
    z = t.z + ((z - t.z) / l) * (t.size * 0.9 + r + 0.4);
  }
  return { ...p, x, z };
}

const nearHouse = (x: number, z: number, m: number) => houses().some((h) => Math.hypot(h.x - x, h.z - z) < Math.hypot(h.w, h.d + h.yard) / 2 + m);

/** Acacia trees, sparse, on the valley floors (never on the open ground around the House). */
export function treePlacements(scale: number): Placement[] {
  const rng = createRng(909);
  const out: Placement[] = [];
  const n = Math.round(150 * scale);
  for (let i = 0; i < n * 12 && out.length < n; i++) {
    const x = -1200 + rng() * 4300;
    const z = -700 + rng() * 1600;
    if (Math.hypot(x, z) < SANCTUARY_RADIUS + 25) continue;
    if (openness(x, z) < 0.92) continue;
    const hit = closestOnPolyline(ROUTE, x, z);
    if (hit.d < 30 && hit.u > 60) continue; // the army's road
    if (nearHouse(x, z, 3)) continue;
    if (tents().some((t) => Math.hypot(t.x - x, t.z - z) < t.size + 4)) continue;
    const p = { x, z, scale: 0.7 + rng() * 0.6, rot: rng() * Math.PI * 2 };
    out.push(outOfTheWay(p, 4.4 * p.scale));
  }
  return out;
}

/** Low desert shrubs on the valley floors and lower slopes. */
export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(31337);
  const out: Placement[] = [];
  const n = Math.round(1300 * scale);
  for (let i = 0; i < n * 6 && out.length < n; i++) {
    const x = -1500 + rng() * 4700;
    const z = -800 + rng() * 1900;
    if (Math.hypot(x, z) < SANCTUARY_RADIUS + 20) continue;
    const o = openness(x, z);
    if (o < 0.55) continue;
    if (closestOnPolyline(ROUTE, x, z).d < 14) continue;
    if (nearHouse(x, z, 1.5)) continue;
    const p = { x, z, scale: 0.45 + rng() * 0.8, rot: rng() * Math.PI * 2 };
    out.push(outOfTheWay(p, 1.1 * p.scale));
  }
  return out;
}

/** Boulders on the slopes and scattered on the valley floor. */
export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(5150);
  const out: Placement[] = [];
  const n = Math.round(900 * scale);
  for (let i = 0; i < n * 6 && out.length < n; i++) {
    const x = -1600 + rng() * 4900;
    const z = -1000 + rng() * 2200;
    if (Math.hypot(x, z) < SANCTUARY_RADIUS + 30) continue;
    const o = openness(x, z);
    if (o > 0.6 && rng() < 0.85) continue;
    if (closestOnPolyline(ROUTE, x, z).d < 20) continue;
    if (Math.hypot(x - SHELF.x, z - SHELF.z) < SHELF.r) continue;
    if (nearHouse(x, z, 2)) continue;
    const p = { x, z, scale: 0.6 + rng() * rng() * 5, rot: rng() * Math.PI * 2 };
    out.push(outOfTheWay(p, 1.8 * p.scale));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Walk limits and picking helpers
// ---------------------------------------------------------------------------

/** The walker stays inside this rectangle (the explorable part of the valleys). */
export const WALK_BOUNDS = { minX: -1400, maxX: 3000, minZ: -1100, maxZ: 1000 } as const;

export type GroundKind = 'sanctuary' | 'makkah' | 'route' | 'halt' | 'camp' | 'mountains' | 'landscape';

/** Rough semantic label of a ground point (used by the picker and footsteps). */
export function groundKind(x: number, z: number): GroundKind {
  const r = Math.hypot(x, z);
  if (r < SANCTUARY_RADIUS + 4) return 'sanctuary';
  const open = openness(x, z);
  if (open < 0.35) return 'mountains';
  if (r < 300 && basinOpen(x, z) > 0.5) return 'makkah';
  const hit = closestOnPolyline(ROUTE, x, z);
  if (hit.d < routeHalfWidth(hit.u) + 40) {
    if (hit.u > CAMP_U - 120) return 'camp';
    if (Math.abs(hit.u - (HALT_U + 110)) < 230) return 'halt';
    return 'route';
  }
  return 'landscape';
}
