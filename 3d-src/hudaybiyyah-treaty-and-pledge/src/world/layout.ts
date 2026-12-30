/**
 * The layout of the world: terrain, the route from the north, the road
 * towards Makkah, the camp, the tree, the meeting place and every placement.
 * Pure functions and data, no three.js, so it can be unit-tested and shared by
 * rendering, collision and picking.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. The sources say the believers
 * camped "at the farthest end of al-Hudaybiyyah at a pit containing a little
 * water" (Bukhari 2731) and pledged allegiance "beneath the tree" (48:18) — an
 * acacia (samurah) according to Jabir (Muslim 1856). They do not record the
 * camp's layout, the position of the tree or the place where the envoys sat.
 * The terrain is a generic valley of the Hijaz, not a survey of the site.
 *
 * Coordinates: metres, +y up. The camp's centre is at (0, 0).
 * North is -z, east is +x (Makkah lies to the east of al-Hudaybiyyah).
 * Camera yaw 0 looks north (-z); positive yaw turns left.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.65;
/** The player may walk inside this radius of the camp. */
export const WALK_RADIUS = 1700;
/** Radius of the camp (tents and people). */
export const CAMP_RADIUS = 96;

export type XZ = [number, number];

export const LOCATIONS = {
  camp: { x: 0, z: 0 },
  /** Where the light rests in camp scenes (reconstruction; no tent is identified). */
  campCentre: { x: 6, z: -6 },
  /** The pit with little water (Bukhari 2731) — called a well by al-Bara' (Bukhari 4150). */
  well: { x: -50, z: 34 },
  /** The tree of the pledge (48:18). Its true position is unknown (Bukhari 2958, 4163). */
  tree: { x: 172, z: -118 },
  /** Where envoys are received and the terms written (reconstruction). */
  meeting: { x: 136, z: 44 },
  /** Where the sacrificial camels (al-hady) are kept. */
  hady: { x: -96, z: -64 },
  /** The mountain path by which the route descends to the valley (Bukhari 2731: "the Thaniya"). */
  northPass: { x: -470, z: -800 },
  /** Where the road towards Makkah leaves the valley. */
  eastPass: { x: 1300, z: -30 },
  /** A low rise south-west of the camp, overlooking the valley. */
  overlook: { x: -305, z: 330 },
} as const;

// ---------------------------------------------------------------------------
// Polylines (the route, the road and the camp's paths)
// ---------------------------------------------------------------------------

export type PathKind = 'route' | 'road' | 'path';

export interface Polyline {
  id: string;
  kind: PathKind;
  width: number;
  pts: XZ[];
  /** Cumulative length at each point. */
  cum: number[];
  length: number;
}

export function polyline(id: string, kind: PathKind, width: number, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { id, kind, width, pts, cum, length: cum[cum.length - 1] };
}

export interface PolylineHit {
  /** Distance from the point to the polyline. */
  d: number;
  /** Arc length of the closest point. */
  u: number;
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

/** Point and unit tangent at arc length u (clamped). */
export function pointOnPolyline(pl: Polyline, u: number): { x: number; z: number; tx: number; tz: number } {
  const uu = clamp(u, 0, pl.length);
  let i = 0;
  while (i < pl.pts.length - 2 && pl.cum[i + 1] < uu) i++;
  const [ax, az] = pl.pts[i];
  const [bx, bz] = pl.pts[i + 1];
  const seg = pl.cum[i + 1] - pl.cum[i] || 1;
  const t = (uu - pl.cum[i]) / seg;
  return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: (bx - ax) / seg, tz: (bz - az) / seg };
}

/**
 * The route from the north (from Madinah), descending through a pass into the
 * valley and ending at the camp. Its course is reconstruction.
 */
export const ROUTE_NORTH = polyline('routeNorth', 'route', 7, [
  [-1180, -2050],
  [-860, -1380],
  [-590, -990],
  [LOCATIONS.northPass.x, LOCATIONS.northPass.z],
  [-372, -580],
  [-232, -352],
  [-118, -170],
  [-40, -52],
  [-8, -10],
]);
/** Arc length of the pass along the route. */
export const ROUTE_PASS_U = ROUTE_NORTH.cum[3];

/** The road from the meeting place towards Makkah (east). */
export const ROAD_EAST = polyline('roadMakkah', 'road', 6, [
  [LOCATIONS.meeting.x - 6, LOCATIONS.meeting.z + 2],
  [262, 60],
  [480, 56],
  [760, 22],
  [1060, -8],
  [LOCATIONS.eastPass.x, LOCATIONS.eastPass.z],
  [1720, -64],
  [2500, -90],
]);

/** Short paths worn between the camp and the places around it. */
export const CAMP_PATHS: readonly Polyline[] = [
  polyline('toTree', 'path', 2.6, [[10, -12], [60, -46], [118, -84], [LOCATIONS.tree.x - 12, LOCATIONS.tree.z + 8]]),
  polyline('toMeeting', 'path', 3, [[12, 4], [64, 22], [LOCATIONS.meeting.x - 14, LOCATIONS.meeting.z - 2]]),
  polyline('toWell', 'path', 2.4, [[-6, 6], [-28, 20], [LOCATIONS.well.x + 4, LOCATIONS.well.z - 3]]),
  polyline('toHady', 'path', 2.4, [[-8, -6], [-50, -34], [LOCATIONS.hady.x + 10, LOCATIONS.hady.z + 8]]),
];

export const ALL_PATHS: readonly Polyline[] = [ROUTE_NORTH, ROAD_EAST, ...CAMP_PATHS];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** Isolated rocky hills (jabal) standing in and around the valley: [x, z, radius, height]. */
export const HILLS: ReadonlyArray<[number, number, number, number]> = [
  [-560, 300, 170, 64],
  [560, -430, 210, 86],
  [380, 440, 170, 58],
  [-740, -360, 190, 78],
  [920, 340, 230, 92],
  [1060, -360, 200, 84],
  [-200, 640, 220, 70],
  [140, -640, 200, 74],
];

const VALLEY = { x: 250, z: -40, rx: 1150, rz: 560 };

/** 0 on the valley floor, rising towards 1 at the edge of the surrounding hills. */
export function valleyEdge(x: number, z: number): number {
  const dx = (x - VALLEY.x) / VALLEY.rx;
  const dz = (z - VALLEY.z) / VALLEY.rz;
  return Math.sqrt(dx * dx + dz * dz);
}

/**
 * Ground height in metres. A broad gravel-and-sand valley, isolated granite
 * hills, a ring of higher ground cut by the route's pass in the north and the
 * road's pass in the east, and mountains on the horizon (reconstruction).
 */
export function terrainHeight(x: number, z: number): number {
  const rCamp = Math.hypot(x, z);
  // Gentle undulation of the valley floor, calmer where the camp stands.
  const calm = 0.35 + 0.65 * smoothstep(60, 220, rCamp);
  let h = ((fbm2(x / 260, z / 260, 4, 11) - 0.5) * 7 + (fbm2(x / 46, z / 46, 2, 12) - 0.5) * 0.9) * calm;
  // A shallow wadi bed running roughly west–east just south of the camp.
  const wadi = Math.abs(z - 120 - Math.sin(x / 260) * 60);
  h -= 1.6 * (1 - smoothstep(10, 70, wadi)) * smoothstep(-1400, -600, x) * (1 - smoothstep(1500, 2200, x));

  // The ring of hills around the valley, carved by the two passes.
  const e = valleyEdge(x, z);
  let ring = smoothstep(0.78, 1.38, e) * (42 + 160 * ridged2(x / 520, z / 520, 5, 21));
  const dN = closestOnPolyline(ROUTE_NORTH, x, z).d;
  const dE = closestOnPolyline(ROAD_EAST, x, z).d;
  const corridor = Math.max(1 - smoothstep(22, 250, dN), 1 - smoothstep(22, 250, dE));
  ring *= 1 - 0.9 * corridor;
  h += ring;

  // Isolated rocky hills.
  for (const [cx, cz, r, hh] of HILLS) {
    const d = Math.hypot(x - cx, z - cz) / r;
    if (d >= 1.6) continue;
    const shape = Math.exp(-d * d * 2.4) * (0.65 + 0.55 * ridged2((x + cx) / 90, (z + cz) / 90, 4, 41));
    h += hh * shape;
  }

  // Mountains on the horizon.
  const rv = Math.hypot(x - VALLEY.x, z - VALLEY.z);
  h += smoothstep(2300, 5600, rv) * (240 + 420 * ridged2(x / 1500, z / 1500, 4, 31));

  // A slight rise where the tree stands, and a level floor for the meeting place.
  const dt = Math.hypot(x - LOCATIONS.tree.x, z - LOCATIONS.tree.z);
  h += 1.6 * Math.exp(-(dt * dt) / (2 * 26 * 26));
  const dm = Math.hypot(x - LOCATIONS.meeting.x, z - LOCATIONS.meeting.z);
  const flat = 1 - smoothstep(12, 30, dm);
  return lerp(h, terrainHeightBase(LOCATIONS.meeting.x, LOCATIONS.meeting.z), flat * 0.85);
}

/** The undulation alone (used to level small areas). */
function terrainHeightBase(x: number, z: number): number {
  const rCamp = Math.hypot(x, z);
  const calm = 0.35 + 0.65 * smoothstep(60, 220, rCamp);
  return ((fbm2(x / 260, z / 260, 4, 11) - 0.5) * 7 + (fbm2(x / 46, z / 46, 2, 12) - 0.5) * 0.9) * calm;
}

// ---------------------------------------------------------------------------
// Ground kinds (for picking, footsteps and the ground map)
// ---------------------------------------------------------------------------

export type GroundKind = 'camp' | 'well' | 'tree' | 'meeting' | 'hady' | 'routeNorth' | 'roadMakkah' | 'hills' | 'valley';

export function groundKind(x: number, z: number): GroundKind {
  const near = (p: { x: number; z: number }, r: number) => Math.hypot(x - p.x, z - p.z) < r;
  if (near(LOCATIONS.well, 7)) return 'well';
  if (near(LOCATIONS.tree, 26)) return 'tree';
  if (near(LOCATIONS.meeting, 20)) return 'meeting';
  if (near(LOCATIONS.hady, 30)) return 'hady';
  if (Math.hypot(x, z) < CAMP_RADIUS) return 'camp';
  if (closestOnPolyline(ROUTE_NORTH, x, z).d < 14) return 'routeNorth';
  if (closestOnPolyline(ROAD_EAST, x, z).d < 14) return 'roadMakkah';
  if (valleyEdge(x, z) > 0.95 || HILLS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * 0.7)) return 'hills';
  return 'valley';
}

/** True on a worn track (route, road or path). */
export function onTrack(x: number, z: number): boolean {
  for (const p of ALL_PATHS) if (closestOnPolyline(p, x, z).d < p.width * 0.6) return true;
  return false;
}

// ---------------------------------------------------------------------------
// The camp
// ---------------------------------------------------------------------------

export type TentKind = 'hair' | 'cloth';

export interface Tent {
  id: number;
  kind: TentKind;
  x: number;
  z: number;
  /** Rotation about y (radians); the open side faces +z in local space. */
  rot: number;
  w: number;
  d: number;
  h: number;
}

/** Distance from (x, z) to the nearest camp path or route segment inside the camp. */
function pathClearance(x: number, z: number): number {
  let d = Infinity;
  for (const p of [...CAMP_PATHS, ROUTE_NORTH]) d = Math.min(d, closestOnPolyline(p, x, z).d - p.width / 2);
  return d;
}

let tentCache: Tent[] | null = null;

/**
 * Tents in loose clusters (deterministic). The sources do not describe the
 * camp's tents; goat-hair and cloth shelters are a plausible reconstruction.
 * Ordered so that the first n tents are spread over the whole camp.
 */
export function tents(): Tent[] {
  if (tentCache) return tentCache;
  const rng = createRng(4848);
  const out: Tent[] = [];
  const clusters = 13;
  const centres: XZ[] = [];
  for (let i = 0; i < clusters; i++) {
    const a = (i / clusters) * Math.PI * 2 + rng() * 0.35;
    const r = 34 + rng() * 48;
    centres.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  let tries = 0;
  while (out.length < 110 && tries++ < 6000) {
    const c = centres[out.length % clusters];
    const a = rng() * Math.PI * 2;
    const rr = 4 + rng() * 17;
    const x = c[0] + Math.cos(a) * rr;
    const z = c[1] + Math.sin(a) * rr;
    const kind: TentKind = rng() < 0.55 ? 'hair' : 'cloth';
    const w = kind === 'hair' ? 6 + rng() * 2.5 : 3 + rng() * 0.8;
    const d = kind === 'hair' ? 3.6 + rng() * 1 : 2.6 + rng() * 0.5;
    const h = kind === 'hair' ? 1.9 + rng() * 0.3 : 1.75 + rng() * 0.25;
    const ext = Math.hypot(w, d) / 2 + 1.2;
    const rc = Math.hypot(x, z);
    if (rc + ext > CAMP_RADIUS || rc < 14 + ext) continue;
    if (pathClearance(x, z) < ext * 0.75) continue;
    if (Math.hypot(x - LOCATIONS.well.x, z - LOCATIONS.well.z) < 16 + ext) continue;
    if (Math.hypot(x - LOCATIONS.hady.x, z - LOCATIONS.hady.z) < 34 + ext) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < ext + Math.hypot(t.w, t.d) / 2 + 1.6)) continue;
    // Open side roughly towards the cluster centre or away from the wind (west).
    const rot = Math.atan2(c[0] - x, c[1] - z) + (rng() - 0.5) * 0.8;
    out.push({ id: out.length, kind, x, z, rot, w, d, h });
  }
  tentCache = out;
  return out;
}

/** Point in world space from tent-local coordinates. */
export function tentToWorld(t: Tent, lx: number, lz: number): XZ {
  const c = Math.cos(t.rot);
  const s = Math.sin(t.rot);
  return [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
}

/** True if (x, z) is inside a tent's footprint expanded by `margin`. */
export function insideTent(t: Tent, x: number, z: number, margin: number): boolean {
  const c = Math.cos(t.rot);
  const s = Math.sin(t.rot);
  const dx = x - t.x;
  const dz = z - t.z;
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < t.w / 2 + margin && Math.abs(lz) < t.d / 2 + margin;
}

function freeOfTents(x: number, z: number, n: number, margin: number): boolean {
  const list = tents();
  for (let i = 0; i < Math.min(n, list.length); i++) if (insideTent(list[i], x, z, margin)) return false;
  return true;
}

/** Campfire places (evening). */
export function campfires(n: number): XZ[] {
  const rng = createRng(77);
  const out: XZ[] = [];
  let tries = 0;
  while (out.length < 14 && tries++ < 2000) {
    const a = rng() * Math.PI * 2;
    const r = 18 + rng() * 70;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!freeOfTents(x, z, n, 3.5) || pathClearance(x, z) < 2.5) continue;
    if (out.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 16)) continue;
    out.push([x, z]);
  }
  return out;
}

export interface Slot {
  x: number;
  z: number;
  /** Heading to face (radians, three.js rotation.y where 0 faces +z). */
  face: number;
  /** Sitting (true) or standing. */
  sit: boolean;
}

const faceTo = (x: number, z: number, tx: number, tz: number): number => Math.atan2(tx - x, tz - z);

/** Slot lists are deterministic; cache them so formation changes do not recompute them. */
const slotCache = new Map<string, Slot[]>();
function cached(key: string, make: () => Slot[]): Slot[] {
  let v = slotCache.get(key);
  if (!v) slotCache.set(key, (v = make()));
  return v;
}

/** Places for the companions in the camp (between tents, around fires). */
export function campSlots(count: number, tentCount: number, seed = 101): Slot[] {
  return cached(`campSlots:${count}:${tentCount}:${seed}`, () => makeCampSlots(count, tentCount, seed));
}

function makeCampSlots(count: number, tentCount: number, seed = 101): Slot[] {
  const rng = createRng(seed);
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 80) {
    const a = rng() * Math.PI * 2;
    const r = 8 + Math.sqrt(rng()) * (CAMP_RADIUS - 10);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!freeOfTents(x, z, tentCount, 0.9)) continue;
    if (Math.hypot(x - LOCATIONS.campCentre.x, z - LOCATIONS.campCentre.z) < 4) continue;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 1.1)) continue;
    // Small groups face each other; others face the camp's centre.
    const g = rng();
    const tx = g < 0.5 ? x + Math.cos(rng() * 6.28) * 2 : LOCATIONS.campCentre.x;
    const tz = g < 0.5 ? z + Math.sin(rng() * 6.28) * 2 : LOCATIONS.campCentre.z;
    out.push({ x, z, face: faceTo(x, z, tx, tz), sit: rng() < 0.55 });
  }
  return out;
}

/** The way to the tree and back that the gathering leaves open: whether somebody of radius `r` would stand on it. */
export function onPledgeWay(x: number, z: number, r: number): boolean {
  const t = LOCATIONS.tree;
  const l = Math.hypot(t.x, t.z);
  const ahead = (-(x - t.x) * t.x - (z - t.z) * t.z) / l;
  const aside = ((x - t.x) * t.z - (z - t.z) * t.x) / l;
  return ahead > 0 && ahead < 15 && Math.abs(aside) < 1.5 + r;
}

/** Places around the tree for the pledge: a crowd in rings, nearest first. */
export function pledgeSlots(count: number): Slot[] {
  return cached(`pledgeSlots:${count}`, () => makePledgeSlots(count));
}

function makePledgeSlots(count: number): Slot[] {
  const rng = createRng(1856);
  const out: Slot[] = [];
  const t = LOCATIONS.tree;
  let tries = 0;
  while (out.length < count && tries++ < count * 60) {
    // Biased towards the side facing the camp (south-west of the tree).
    const a = Math.atan2(-t.z, -t.x) + (rng() - 0.5) * Math.PI * 1.7;
    // Denser close to the tree, thinning outwards.
    const r = 6.5 + rng() * 42;
    const x = t.x + Math.cos(a) * r;
    const z = t.z + Math.sin(a) * r;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 1.05)) continue;
    out.push({ x, z, face: faceTo(x, z, t.x, t.z), sit: rng() < 0.35 });
  }
  return out.sort((p, q) => Math.hypot(p.x - t.x, p.z - t.z) - Math.hypot(q.x - t.x, q.z - t.z));
}

/** Places for those watching the meeting place from the camp side, at a respectful distance. */
export function meetingWatchSlots(count: number): Slot[] {
  return cached(`meetingWatchSlots:${count}`, () => makeMeetingWatchSlots(count));
}

function makeMeetingWatchSlots(count: number): Slot[] {
  const rng = createRng(2731);
  const m = LOCATIONS.meeting;
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 60) {
    const a = Math.PI + (rng() - 0.5) * 1.5; // west of the meeting place
    const r = 24 + rng() * 22;
    const x = m.x + Math.cos(a) * r;
    const z = m.z + Math.sin(a) * r * 1.3;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 1.1)) continue;
    out.push({ x, z, face: faceTo(x, z, m.x, m.z), sit: rng() < 0.6 });
  }
  return out;
}

/** Places by the sacrificial camels. */
export function hadyGatherSlots(count: number): Slot[] {
  return cached(`hadyGatherSlots:${count}`, () => makeHadyGatherSlots(count));
}

function makeHadyGatherSlots(count: number): Slot[] {
  const rng = createRng(1695);
  const h = LOCATIONS.hady;
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 60) {
    const a = rng() * Math.PI * 2;
    const r = 20 + Math.sqrt(rng()) * 30;
    const x = h.x + Math.cos(a) * r;
    const z = h.z + Math.sin(a) * r;
    if (Math.hypot(x, z) < CAMP_RADIUS - 6 && !freeOfTents(x, z, 200, 1)) continue;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 1.05)) continue;
    out.push({ x, z, face: faceTo(x, z, h.x, h.z), sit: false });
  }
  return out;
}

/** Resting places for riding and baggage camels around the edge of the camp (kneeling). */
export function camelCampSlots(count: number): Slot[] {
  return cached(`camelCampSlots:${count}`, () => makeCamelCampSlots(count));
}

function makeCamelCampSlots(count: number): Slot[] {
  const rng = createRng(5151);
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 80) {
    const a = rng() * Math.PI * 2;
    const r = CAMP_RADIUS + 4 + rng() * 26;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.hypot(x - LOCATIONS.hady.x, z - LOCATIONS.hady.z) < 36) continue;
    if (Math.hypot(x - LOCATIONS.meeting.x, z - LOCATIONS.meeting.z) < 30) continue;
    if (Math.hypot(x - LOCATIONS.well.x, z - LOCATIONS.well.z) < 12) continue;
    if (pathClearance(x, z) < 3) continue;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 3.4)) continue;
    out.push({ x, z, face: rng() * Math.PI * 2, sit: rng() < 0.75 });
  }
  return out;
}

/** Grazing places for the sacrificial camels. */
export function hadySlots(count: number): Slot[] {
  return cached(`hadySlots:${count}`, () => makeHadySlots(count));
}

function makeHadySlots(count: number): Slot[] {
  const rng = createRng(70);
  const h = LOCATIONS.hady;
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 80) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * 17;
    const x = h.x + Math.cos(a) * r;
    const z = h.z + Math.sin(a) * r;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 3.2)) continue;
    out.push({ x, z, face: rng() * Math.PI * 2, sit: rng() < 0.3 });
  }
  return out;
}

/** Where the sacrificial camels are shown to the envoy (Bukhari 2731): on the open ground before the meeting place. */
export function hadyShownSlots(count: number): Slot[] {
  return cached(`hadyShownSlots:${count}`, () => makeHadyShownSlots(count));
}

function makeHadyShownSlots(count: number): Slot[] {
  const rng = createRng(2732);
  const m = LOCATIONS.meeting;
  const out: Slot[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 80) {
    const x = m.x - 52 + rng() * 34;
    const z = m.z - 34 + rng() * 26;
    if (out.some((s) => Math.hypot(s.x - x, s.z - z) < 3.2)) continue;
    out.push({ x, z, face: faceTo(x, z, m.x + 30, m.z), sit: false });
  }
  return out;
}

/** Seats at the meeting place: [delegates' side (east), believers' side (west)]. */
export function meetingSeats(): { guests: Slot[]; hosts: Slot[] } {
  const m = LOCATIONS.meeting;
  const guests: Slot[] = [];
  const hosts: Slot[] = [];
  for (let i = 0; i < 4; i++) {
    const z = m.z - 2.4 + i * 1.6;
    guests.push({ x: m.x + 2.6, z, face: -Math.PI / 2, sit: true });
  }
  // The believers' side: the middle of the mat is left to the light that marks the Prophet ﷺ.
  for (const dz of [-2.2, 2.2, -1.2]) hosts.push({ x: m.x - (dz === -1.2 ? 3.6 : 2.6), z: m.z + dz, face: Math.PI / 2, sit: true });
  return { guests, hosts };
}

// ---------------------------------------------------------------------------
// Vegetation and rocks
// ---------------------------------------------------------------------------

export interface Placement {
  x: number;
  z: number;
  rot: number;
  scale: number;
}

function keepClear(x: number, z: number): boolean {
  if (Math.hypot(x, z) < CAMP_RADIUS + 20) return false;
  if (Math.hypot(x - LOCATIONS.tree.x, z - LOCATIONS.tree.z) < 30) return false;
  if (Math.hypot(x - LOCATIONS.meeting.x, z - LOCATIONS.meeting.z) < 34) return false;
  if (Math.hypot(x - LOCATIONS.hady.x, z - LOCATIONS.hady.z) < 34) return false;
  for (const p of [ROUTE_NORTH, ROAD_EAST]) if (closestOnPolyline(p, x, z).d < 9) return false;
  return true;
}

/** Half the width that a travelling column takes up on the route, with the animals at its sides, and on the road (m). */
const COLUMN_HALF: ReadonlyArray<readonly [Polyline, number]> = [
  [ROUTE_NORTH, 7.8],
  [ROAD_EAST, 5],
];

/** What would grow or lie in the way of a column stands beside it. `r`: its half-width. */
function besideColumn(p: Placement, r: number): Placement {
  let { x, z } = p;
  for (let tries = 0; tries < 4; tries++) {
    let clear = true;
    for (const [route, half] of COLUMN_HALF) {
      const h = closestOnPolyline(route, x, z);
      if (h.d >= half + r) continue;
      clear = false;
      const side = (x - h.x) * -h.tz + (z - h.z) * h.tx < 0 ? -1 : 1;
      x = h.x - h.tz * side * (half + r + 0.2);
      z = h.z + h.tx * side * (half + r + 0.2);
    }
    if (clear) break;
  }
  return { ...p, x, z };
}

/** Acacias (samur and talh) dotted over the valley floor, denser along the wadi. */
export function acaciaPlacements(scale: number): Placement[] {
  const rng = createRng(4848);
  const out: Placement[] = [];
  const n = Math.round(340 * scale);
  let tries = 0;
  while (out.length < n && tries++ < n * 30) {
    const x = -1500 + rng() * 3200;
    const z = -1300 + rng() * 2300;
    if (!keepClear(x, z)) continue;
    const e = valleyEdge(x, z);
    if (e > 1.05) continue;
    const wadi = Math.abs(z - 120 - Math.sin(x / 260) * 60);
    const likely = 0.25 + 0.75 * (1 - smoothstep(20, 160, wadi));
    if (rng() > likely * (1 - smoothstep(0.85, 1.05, e))) continue;
    const p = { x, z, rot: rng() * Math.PI * 2, scale: 0.55 + rng() * 0.6 };
    out.push(besideColumn(p, 5 * p.scale));
  }
  return out;
}

export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(5252);
  const out: Placement[] = [];
  const n = Math.round(1500 * scale);
  let tries = 0;
  while (out.length < n && tries++ < n * 10) {
    const x = -1600 + rng() * 3400;
    const z = -1400 + rng() * 2500;
    if (Math.hypot(x, z) < CAMP_RADIUS + 6) continue;
    if (Math.hypot(x - LOCATIONS.tree.x, z - LOCATIONS.tree.z) < 12) continue;
    if (Math.hypot(x - LOCATIONS.meeting.x, z - LOCATIONS.meeting.z) < 22) continue;
    if (onTrack(x, z)) continue;
    if (valleyEdge(x, z) > 1.2) continue;
    const p = { x, z, rot: rng() * Math.PI * 2, scale: 0.35 + rng() * 0.7 };
    out.push(besideColumn(p, 1.1 * p.scale));
  }
  return out;
}

export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(6363);
  const out: Placement[] = [];
  const n = Math.round(900 * scale);
  let tries = 0;
  while (out.length < n && tries++ < n * 20) {
    const x = -2200 + rng() * 4600;
    const z = -2000 + rng() * 3400;
    if (!keepClear(x, z)) continue;
    const onHill = valleyEdge(x, z) > 0.9 || HILLS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * 1.1);
    if (!onHill && rng() > 0.12) continue;
    const p = { x, z, rot: rng() * Math.PI * 2, scale: onHill ? 1 + rng() * 4.5 : 0.3 + rng() * 0.8 };
    out.push(besideColumn(p, 1.5 * p.scale));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ground map extent (the painted tracks and trampled ground)
// ---------------------------------------------------------------------------

export const GROUND_MAP = { minX: -1300, minZ: -1500, size: 3000 } as const;
