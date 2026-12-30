/**
 * The layout of the world: terrain, streets, the town's houses, Qarun's
 * dwelling (its walls, courts, hall, storerooms and garden), the procession
 * route, fields and key places. Pure functions and data, no three.js, so it
 * can be unit-tested and shared by rendering, collision and picking.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. The Quran (28:76–82) speaks
 * of Qarun's treasures, his going forth "in his pomp" and the earth swallowing
 * "him and his dwelling-place"; it does not describe the town, the dwelling,
 * its architecture, its size or its location.
 *
 * Coordinates: metres, +y up. The town's centre (its square) is at (0, 0).
 * North is -z, east is +x. Camera yaw 0 looks north (-z); positive yaw turns left.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.65;
/** Approximate ground height of the town's platform. */
export const PLATEAU_Y = 4;
/** Radius of the town's enclosure wall. */
export const WALL_RADIUS = 186;
/** Radius inside which houses are placed. */
export const TOWN_RADIUS = 172;
/** Radius of the central square. */
export const SQUARE_RADIUS = 20;
/** Player may walk inside this radius. */
export const WALK_RADIUS = 1500;

export type XZ = [number, number];

/**
 * Qarun's dwelling: a walled estate on a raised terrace at the east of the
 * town. Its size and plan are invented; the Quran gives no description.
 * Local frame = world axes (no rotation); x runs west (-) to east (+).
 */
export const ESTATE = {
  x: 118,
  z: 0,
  /** Half-width (x) and half-depth (z) of the outer wall. */
  hw: 44,
  hd: 36,
  /** Floor level of the terrace. */
  y: PLATEAU_Y + 1.3,
  wallH: 6.2,
  wallT: 1.4,
  /** Half-width of the gateway in the west wall. */
  gateHalf: 4,
} as const;

/** Local estate coordinates -> world. */
export const estateWorld = (lx: number, lz: number): XZ => [ESTATE.x + lx, ESTATE.z + lz];

export const LOCATIONS = {
  square: { x: 0, z: 0 },
  well: { x: -9, z: -9 },
  westGate: { x: -WALL_RADIUS, z: 2 },
  northGate: { x: 0, z: -WALL_RADIUS },
  southGate: { x: 0, z: WALL_RADIUS },
  /** Centre of Qarun's dwelling. */
  estate: { x: ESTATE.x, z: ESTATE.z },
  /** The gateway of the dwelling (west wall). */
  estateGate: { x: ESTATE.x - ESTATE.hw, z: ESTATE.z },
  /** The open ground before the gateway, where his people speak to him in this reconstruction. */
  estatePlaza: { x: ESTATE.x - ESTATE.hw - 13, z: ESTATE.z },
  /** A hill north-east of the town with the remains of an older settlement (symbolic; see 28:78). */
  hill: { x: 470, z: -400 },
  /** Vantage point on the hill's western shoulder, overlooking the town. */
  overlook: { x: 398, z: -338 },
  westPlain: { x: -560, z: 70 },
  fields: { x: -150, z: 270 },
} as const;

// ---------------------------------------------------------------------------
// The dwelling's plan (local coordinates, metres from the estate centre)
// ---------------------------------------------------------------------------

/** A solid box in a local frame (x along `w`, z along `d`). */
export interface Block {
  lx: number;
  lz: number;
  w: number;
  d: number;
  h: number;
}

/** Inner face of the outer wall. */
const IN_X = ESTATE.hw - ESTATE.wallT;
const IN_Z = ESTATE.hd - ESTATE.wallT;

export const PLAN = {
  /** The main hall (solid, roofed) and its upper storey. */
  hall: { lx: 8, lz: 0, w: 28, d: 30, h: 9.2 } as Block,
  upper: { lx: 9, lz: 0, w: 16, d: 18, h: 4.6 } as Block,
  /** Columns of the hall's portico on its west front (local x). */
  porticoX: -10.2,
  /** The colonnades along the forecourt's north and south walls (local z of the column rows). */
  colonnadeZ: 27.5,
  colonnadeX: [-38, -34, -30, -26, -22, -18, -14] as readonly number[],
  /** The pool in the forecourt. */
  pool: { lx: -27, lz: 0, w: 15, d: 7, h: 0.55 } as Block,
  /** The storerooms: a row along the north wall, each open to the inner court by a doorway. */
  storeX0: -4,
  storeW: 8.8,
  storeCount: 5,
  storeFront: -24,
  storeH: 4.8,
  storeDoor: 2.6,
  /** Household rooms along the south wall (solid). */
  south: [
    { lx: 2, lz: 29.6, w: 12, d: 11.2, h: 5.4 },
    { lx: 16, lz: 29.6, w: 12, d: 11.2, h: 5.0 },
  ] as readonly Block[],
  /** The garden at the east of the dwelling, south of the storerooms. */
  garden: { x0: 25, x1: IN_X, z0: -22, z1: IN_Z },
  beds: [
    { lx: 28.6, lz: -16, w: 5.2, d: 8, h: 0.4 },
    { lx: 38.6, lz: -16, w: 5.2, d: 8, h: 0.4 },
    { lx: 28.6, lz: 2, w: 5.2, d: 10, h: 0.4 },
    { lx: 38.6, lz: 2, w: 5.2, d: 10, h: 0.4 },
  ] as readonly Block[],
  fountain: { lx: 33.6, lz: -7.5, r: 2.4 },
  pavilion: { lx: 34, lz: 22, size: 7, h: 4.6 },
  inner: { x: IN_X, z: IN_Z },
} as const;

/** Wall segments of storeroom i: two side walls and the front wall split around its doorway (local blocks). */
export function storeroomWalls(i: number): Block[] {
  const x0 = PLAN.storeX0 + i * PLAN.storeW;
  const x1 = x0 + PLAN.storeW;
  const back = -IN_Z;
  const front = PLAN.storeFront;
  const t = 0.55;
  const h = PLAN.storeH;
  const depth = front - back;
  const mid = (x0 + x1) / 2;
  const half = PLAN.storeDoor / 2;
  const out: Block[] = [];
  // Side walls (the shared ones are emitted once: the west wall of room 0 and the east wall of every room).
  if (i === 0) out.push({ lx: x0 + t / 2, lz: back + depth / 2, w: t, d: depth, h });
  out.push({ lx: x1 - t / 2, lz: back + depth / 2, w: t, d: depth, h });
  // Front wall with a doorway in the middle.
  const fa = x0 + (i === 0 ? t : 0);
  const fb = x1 - t;
  out.push({ lx: (fa + mid - half) / 2, lz: front - t / 2, w: mid - half - fa, d: t, h });
  out.push({ lx: (mid + half + fb) / 2, lz: front - t / 2, w: fb - mid - half, d: t, h });
  return out;
}

/**
 * Where goods are stacked in storeroom i: along the back wall and both side
 * walls, leaving an aisle from the doorway (local blocks; they block walking).
 */
export function storeroomStacks(i: number): Block[] {
  const r = storeroomInterior(i);
  const depth = 1.3;
  const sideD = r.z1 - 1.1 - (r.z0 + depth);
  const sideZ = r.z0 + depth + sideD / 2;
  return [
    { lx: (r.x0 + r.x1) / 2, lz: r.z0 + depth / 2, w: r.x1 - r.x0, d: depth, h: 1.3 },
    { lx: r.x0 + depth / 2, lz: sideZ, w: depth, d: sideD, h: 1.8 },
    { lx: r.x1 - depth / 2, lz: sideZ, w: depth, d: sideD, h: 1.8 },
  ];
}

/** Interior of storeroom i (local), excluding its walls. */
export function storeroomInterior(i: number): { x0: number; x1: number; z0: number; z1: number; door: XZ } {
  const x0 = PLAN.storeX0 + i * PLAN.storeW;
  const x1 = x0 + PLAN.storeW;
  return { x0: x0 + 0.6, x1: x1 - 0.6, z0: -IN_Z + 0.1, z1: PLAN.storeFront - 0.6, door: [(x0 + x1) / 2, PLAN.storeFront] };
}

/** The outer wall of the dwelling, split around the gateway (local blocks). */
export function estateWalls(): Block[] {
  const { hw, hd, wallT: t, wallH: h, gateHalf } = ESTATE;
  const seg = (hd - gateHalf - 3.5) as number;
  return [
    { lx: 0, lz: -hd + t / 2, w: hw * 2, d: t, h },
    { lx: 0, lz: hd - t / 2, w: hw * 2, d: t, h },
    { lx: hw - t / 2, lz: 0, w: t, d: hd * 2 - 2 * t, h },
    // West wall: two pieces either side of the gate towers.
    { lx: -hw + t / 2, lz: -(gateHalf + 3.5 + seg / 2), w: t, d: seg - t, h },
    { lx: -hw + t / 2, lz: gateHalf + 3.5 + seg / 2, w: t, d: seg - t, h },
  ];
}

/** The two towers framing the gateway (local blocks). */
export function gateTowers(): Block[] {
  const s = 7;
  const z = ESTATE.gateHalf + s / 2;
  return [
    { lx: -ESTATE.hw + 0.6, lz: -z, w: s, d: s, h: 10.8 },
    { lx: -ESTATE.hw + 0.6, lz: z, w: s, d: s, h: 10.8 },
  ];
}

/** True if (x, z) lies inside the dwelling's outer wall (world), with margin m. */
export function inEstate(x: number, z: number, m = 0): boolean {
  return Math.abs(x - ESTATE.x) < ESTATE.hw + m && Math.abs(z - ESTATE.z) < ESTATE.hd + m;
}

/** Signed distance (m) from the dwelling's footprint, a rounded rectangle (negative inside). */
export function estateSdf(x: number, z: number, grow = 0, radius = 8): number {
  const qx = Math.abs(x - ESTATE.x) - (ESTATE.hw + grow - radius);
  const qz = Math.abs(z - ESTATE.z) - (ESTATE.hd + grow - radius);
  const ox = Math.max(qx, 0);
  const oz = Math.max(qz, 0);
  return Math.hypot(ox, oz) + Math.min(Math.max(qx, qz), 0) - radius;
}

/** Semantic area inside the dwelling (for picking and sound). */
export function estateArea(x: number, z: number): 'forecourt' | 'hall' | 'storerooms' | 'garden' | 'court' | null {
  if (!inEstate(x, z)) return null;
  const lx = x - ESTATE.x;
  const lz = z - ESTATE.z;
  if (lz < PLAN.storeFront && lx > PLAN.storeX0 - 0.5) return 'storerooms';
  if (lx >= PLAN.garden.x0) return 'garden';
  if (lx < -12) return 'forecourt';
  const h = PLAN.hall;
  if (Math.abs(lx - h.lx) < h.w / 2 + 3 && Math.abs(lz - h.lz) < h.d / 2) return 'hall';
  return 'court';
}

// ---------------------------------------------------------------------------
// Polylines (streets, roads, the procession route)
// ---------------------------------------------------------------------------

export type StreetKind = 'main' | 'street' | 'alley' | 'road';

export interface Polyline {
  id: string;
  kind: StreetKind;
  width: number;
  pts: XZ[];
  /** Cumulative length at each point. */
  cum: number[];
  length: number;
}

function polyline(id: string, kind: StreetKind, width: number, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { id, kind, width, pts, cum, length: cum[cum.length - 1] };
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

/** Point and tangent at arc length u (clamped). */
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

/** Points on a circle of `radius` between two angles (radians, counter-clockwise from +x seen from above). */
function arcPoints(radius: number, a0: number, a1: number, n: number, seed: number, wobble: number): XZ[] {
  const rng = createRng(seed);
  const pts: XZ[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const r = radius + (i === 0 || i === n ? 0 : (rng() - 0.5) * wobble);
    pts.push([Math.cos(a) * r, -Math.sin(a) * r]);
  }
  return pts;
}

const GATE_X = LOCATIONS.estateGate.x;

/** The main street runs from the west gate through the square to the gateway of Qarun's dwelling. */
export const MAIN_STREET = polyline('main', 'main', 7, [
  [-WALL_RADIUS - 6, 2],
  [-150, 5],
  [-104, 7],
  [-60, 3],
  [-SQUARE_RADIUS + 2, 0],
  [SQUARE_RADIUS - 2, -1],
  [44, -1.5],
  [GATE_X - 12, 0],
  [GATE_X + 2, 0],
]);

export const STREETS: readonly Polyline[] = [
  MAIN_STREET,
  polyline('north', 'street', 4.6, [[1, -SQUARE_RADIUS + 2], [9, -64], [-5, -112], [3, -150], [2, -WALL_RADIUS - 4]]),
  polyline('south', 'street', 4.6, [[0, SQUARE_RADIUS - 2], [-9, 66], [6, 116], [-3, 152], [-2, WALL_RADIUS + 4]]),
  // A ring of alleys, interrupted where the dwelling stands.
  polyline('ring', 'alley', 3.6, arcPoints(104, 0.62, Math.PI * 2 - 0.62, 26, 77, 8)),
  polyline('nw', 'alley', 3.2, [[-12, -16], [-66, -58], [-104, -98], [-128, -128]]),
  polyline('ne', 'alley', 3.2, [[12, -16], [50, -48], [74, -64], [112, -88], [140, -96]]),
  polyline('sw', 'alley', 3.2, [[-12, 16], [-60, 72], [-96, 112], [-116, 132]]),
  polyline('se', 'alley', 3.2, [[14, 15], [50, 48], [74, 62], [112, 86], [140, 94]]),
  polyline('w-lane', 'alley', 3.0, [[-60, 3], [-70, -40], [-62, -84]]),
  // Lanes along the outside of the dwelling's north and south walls.
  polyline('estate-n', 'alley', 4, [[GATE_X - 12, -2], [GATE_X - 6, -ESTATE.hd - 6], [ESTATE.x + ESTATE.hw + 6, -ESTATE.hd - 6]]),
  polyline('estate-s', 'alley', 4, [[GATE_X - 12, 2], [GATE_X - 6, ESTATE.hd + 6], [ESTATE.x + ESTATE.hw + 6, ESTATE.hd + 6]]),
];

/**
 * The procession in this reconstruction: from the dwelling's forecourt, out
 * through its gateway, along the main street to the square, around it and on
 * towards the west. The Quran says only that he "went forth before his people
 * in his pomp" (28:79).
 */
export const PROCESSION_ROUTE = polyline('procession', 'road', 6, [
  // Out of the forecourt on the north side of the pool, between it and the palms by the gate.
  [ESTATE.x - 15, -24],
  [ESTATE.x - 15, -13],
  [ESTATE.x - 18, -8],
  [ESTATE.x - 31, -7.2],
  [ESTATE.x - 36.1, -5.2],
  [ESTATE.x - 39, -0.6],
  [GATE_X, 0],
  [GATE_X - 12, 0],
  [44, -1.5],
  [SQUARE_RADIUS + 2, -1],
  [12, 9.5],
  [0, 12.5],
  [-12, 9.5],
  [-SQUARE_RADIUS - 2, 1.5],
  [-60, 3],
  [-104, 7],
  [-150, 5],
]);

/** Arc length on PROCESSION_ROUTE of the dwelling's gateway and of the square's east side. */
export const ROUTE_GATE_U = PROCESSION_ROUTE.cum[6];
export const ROUTE_SQUARE_U = PROCESSION_ROUTE.cum[9];
/** Where the way is narrowest, between the pool and the planter of the palm. */
export const ROUTE_NARROW_U = PROCESSION_ROUTE.cum[4];

/** The road to the west, towards the open horizon (travellers' road; reconstruction). */
export const WEST_ROAD = polyline('west-road', 'road', 5.5, [
  [-WALL_RADIUS - 6, 2],
  [-260, 10],
  [-420, 26],
  [-700, 40],
  [-1100, 30],
  [-1600, 60],
  [-2400, 90],
]);

/** Field tracks and the path up to the hill. */
export const TRACKS: readonly Polyline[] = [
  polyline('south-track', 'road', 3.2, [[-2, WALL_RADIUS + 4], [-20, 240], [-60, 300], [-130, 340]]),
  polyline('hill-path', 'road', 3.2, [[2, -WALL_RADIUS - 4], [26, -236], [96, -282], [196, -310], [300, -330], [LOCATIONS.overlook.x, LOCATIONS.overlook.z], [LOCATIONS.hill.x - 10, LOCATIONS.hill.z + 8]]),
];

export const ALL_PATHS: readonly Polyline[] = [...STREETS, WEST_ROAD, ...TRACKS];

/** Distance from (x, z) to the edge of the nearest street (negative = on the street). */
export function streetClearance(x: number, z: number): { clearance: number; hit: PolylineHit; street: Polyline } {
  let best = { clearance: Infinity, hit: closestOnPolyline(STREETS[0], x, z), street: STREETS[0] };
  for (const s of STREETS) {
    const hit = closestOnPolyline(s, x, z);
    const c = hit.d - s.width / 2;
    if (c < best.clearance) best = { clearance: c, hit, street: s };
  }
  return best;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** Natural terrain before the town's platform, the terrace and the roads are applied. */
export function baseTerrain(x: number, z: number): number {
  const r = Math.hypot(x, z);
  // Broad plain, gently undulating, falling very slightly to the west.
  let h = (fbm2(x / 1100 + 7.3, z / 1100 - 2.1, 4, 11) - 0.5) * 14 + (fbm2(x / 240, z / 240, 3, 5) - 0.5) * 3 + x * 0.004;
  // Hills to the north, east and south; the west stays open towards the horizon.
  const ang = Math.atan2(-z, x);
  const west = Math.max(0, -Math.cos(ang));
  const ring = smoothstep(520, 1050, r) * (1 - 0.88 * smoothstep(0.3, 0.88, west));
  h += ring * (ridged2(x / 650 + 3.1, z / 650 + 8.7, 5, 21) * 115 + (fbm2(x / 300, z / 300, 4, 31) - 0.5) * 28);
  // The hill to the north-east, broad enough to walk up.
  const hx = x - LOCATIONS.hill.x;
  const hz = z - LOCATIONS.hill.z;
  h += 52 * Math.exp(-(hx * hx + hz * hz) / (2 * 120 * 120)) * (0.85 + 0.3 * fbm2(x / 90, z / 90, 2, 37));
  // Far mountains, lower in the west.
  h += smoothstep(2400, 5600, r) * (ridged2(x / 1900, z / 1900, 5, 51) * 520 + 60) * (1 - 0.6 * west);
  return h;
}

/** Ground height of the town's platform. */
function platformHeight(x: number, z: number): number {
  return PLATEAU_Y + (fbm2(x / 60, z / 60, 2, 61) - 0.5) * 1.1;
}

/**
 * Analytic ground height of the standing world (before any destruction).
 * The rendered terrain is built from this function; collision samples the
 * rendered grid (see HeightGrid) so the walker follows what is drawn.
 */
export function terrainHeight(x: number, z: number): number {
  let h = baseTerrain(x, z);
  const r = Math.hypot(x, z);
  h = lerp(platformHeight(x, z), h, smoothstep(205, 345, r));
  // The dwelling stands on a raised terrace, with a ramp up to its gateway.
  const d = estateSdf(x, z, 0.5, 2);
  let k = d < 4 ? 1 - smoothstep(0, 4, d) : 0;
  if (x < GATE_X + 1 && x > GATE_X - 13 && Math.abs(z - ESTATE.z) < ESTATE.gateHalf + 2.5) {
    const along = clamp((x - (GATE_X - 13)) / 13, 0, 1);
    k = Math.max(k, along * along * (3 - 2 * along) * (1 - smoothstep(ESTATE.gateHalf, ESTATE.gateHalf + 2.5, Math.abs(z - ESTATE.z))));
  }
  if (k > 0) h = lerp(h, ESTATE.y, k);
  return h;
}

// ---------------------------------------------------------------------------
// Town buildings
// ---------------------------------------------------------------------------

export type BuildingKind = 'house' | 'compound';

export interface Building {
  id: number;
  kind: BuildingKind;
  x: number;
  z: number;
  /** Rotation about +y (radians); local +x maps to (cos, -sin) in world x/z. */
  rot: number;
  w: number;
  d: number;
  /** Ground height at the building (lowest corner). */
  baseY: number;
  /** Solid rooms (walk-blocking, roofed). */
  rooms: Block[];
  /** Compound walls (walk-blocking, unroofed). */
  walls: Block[];
  /** Side with the doorway: 0 = -z, 1 = +x, 2 = +z, 3 = -x (local). */
  doorSide: 0 | 1 | 2 | 3;
  /** Doorway centre along that side (local, metres from the middle). */
  doorOffset: number;
  seed: number;
}

/** Local -> world transform for a building. */
export function toWorld(b: Pick<Building, 'x' | 'z' | 'rot'>, lx: number, lz: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

/** World -> local transform for a building. */
export function toLocal(b: Pick<Building, 'x' | 'z' | 'rot'>, x: number, z: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  const dx = x - b.x;
  const dz = z - b.z;
  return [dx * c - dz * s, dx * s + dz * c];
}

interface OBB {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
}

function obbOverlap(a: OBB, b: OBB, gap: number): boolean {
  const axes: XZ[] = [];
  for (const o of [a, b]) {
    const c = Math.cos(o.rot);
    const s = Math.sin(o.rot);
    axes.push([c, -s], [s, c]);
  }
  for (const [axX, axZ] of axes) {
    const proj = (o: OBB) => {
      const c = Math.cos(o.rot);
      const s = Math.sin(o.rot);
      const ux: XZ = [c, -s];
      const uz: XZ = [s, c];
      const center = o.x * axX + o.z * axZ;
      const r = Math.abs((ux[0] * axX + ux[1] * axZ) * (o.hw + gap / 2)) + Math.abs((uz[0] * axX + uz[1] * axZ) * (o.hd + gap / 2));
      return [center - r, center + r];
    };
    const [a0, a1] = proj(a);
    const [b0, b1] = proj(b);
    if (a1 < b0 || b1 < a0) return false;
  }
  return true;
}

function cornerHeights(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>): number {
  let lo = Infinity;
  for (const [lx, lz] of [
    [-b.w / 2, -b.d / 2],
    [b.w / 2, -b.d / 2],
    [b.w / 2, b.d / 2],
    [-b.w / 2, b.d / 2],
    [0, 0],
  ] as XZ[]) {
    const [x, z] = toWorld(b, lx, lz);
    lo = Math.min(lo, terrainHeight(x, z));
  }
  return lo;
}

/** Four perimeter walls with a doorway gap on `side`. */
function compoundWalls(w: number, d: number, h: number, t: number, side: number, offset: number, door: number): Block[] {
  const walls: Block[] = [];
  const sides: Array<{ along: number; lx: number; lz: number; horiz: boolean }> = [
    { along: w, lx: 0, lz: -d / 2 + t / 2, horiz: true },
    { along: d, lx: w / 2 - t / 2, lz: 0, horiz: false },
    { along: w, lx: 0, lz: d / 2 - t / 2, horiz: true },
    { along: d, lx: -w / 2 + t / 2, lz: 0, horiz: false },
  ];
  sides.forEach((s, i) => {
    if (i !== side) {
      walls.push(s.horiz ? { lx: s.lx, lz: s.lz, w: s.along, d: t, h } : { lx: s.lx, lz: s.lz, w: t, d: s.along - 2 * t, h });
      return;
    }
    // Split around the doorway.
    const half = (s.horiz ? s.along : s.along - 2 * t) / 2;
    for (const [p, q] of [
      [-half, offset - door / 2],
      [offset + door / 2, half],
    ]) {
      const len = q - p;
      if (len < 0.3) continue;
      const mid = (p + q) / 2;
      walls.push(s.horiz ? { lx: mid, lz: s.lz, w: len, d: t, h } : { lx: s.lx, lz: mid, w: t, d: len, h });
    }
  });
  return walls;
}

/** True if a footprint stays clear of streets, the square, gates and the dwelling. */
function footprintClear(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>, margin: number): boolean {
  for (const fx of [-0.5, 0, 0.5]) {
    for (const fz of [-0.5, 0, 0.5]) {
      const [x, z] = toWorld(b, fx * b.w, fz * b.d);
      const r = Math.hypot(x, z);
      if (r > TOWN_RADIUS) return false;
      if (r < SQUARE_RADIUS + 3) return false;
      if (streetClearance(x, z).clearance < margin) return false;
      if (Math.hypot(x - LOCATIONS.westGate.x, z - LOCATIONS.westGate.z) < 18) return false;
      // Keep the dwelling, its terrace, the plaza before its gate and the ground that will give way free.
      if (estateSdf(x, z, 9, 8) < 0) return false;
      if (Math.hypot(x - LOCATIONS.estatePlaza.x, z - LOCATIONS.estatePlaza.z) < 16) return false;
    }
  }
  return true;
}

let buildingCache: Building[] | null = null;

/**
 * Deterministically generates the town's ordinary houses: simple flat-roofed
 * houses and courtyard compounds aligned with the nearest street, separated by
 * narrow alleys. Qarun's dwelling is built separately (see PLAN).
 */
export function buildings(): readonly Building[] {
  if (buildingCache) return buildingCache;
  const rng = createRng(20261009);
  const out: Building[] = [];
  const obbs: OBB[] = [];
  const cands: XZ[] = [];
  const step = 10.5;
  for (let gx = -TOWN_RADIUS; gx <= TOWN_RADIUS; gx += step) {
    for (let gz = -TOWN_RADIUS; gz <= TOWN_RADIUS; gz += step) {
      const x = gx + (rng() - 0.5) * step * 0.7;
      const z = gz + (rng() - 0.5) * step * 0.7;
      if (Math.hypot(x, z) < TOWN_RADIUS - 3) cands.push([x, z]);
    }
  }
  // Shuffle (Fisher–Yates) so the fill is not row-ordered.
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  let id = 0;
  for (const [x, z] of cands) {
    const near = streetClearance(x, z);
    if (near.clearance < 2.5) continue;
    // Align with the street: local +x along the street tangent.
    const rot = -Math.atan2(near.hit.tz, near.hit.tx);
    const compound = rng() < 0.3;
    const sizes: Array<[number, number]> = compound
      ? [
          [11 + rng() * 5, 10 + rng() * 4],
          [10, 9],
        ]
      : [
          [6 + rng() * 4, 5 + rng() * 3.5],
          [5.5, 5],
        ];
    for (const [w, d] of sizes) {
      const cand = { x, z, rot, w, d };
      if (!footprintClear(cand, 0.7)) continue;
      const obb: OBB = { x, z, hw: w / 2, hd: d / 2, rot };
      if (obbs.some((o) => obbOverlap(o, obb, compound ? 1.6 : 1.3))) continue;
      // Doorway on the side facing the street.
      const [lx, lz] = toLocal(cand, near.hit.x, near.hit.z);
      const doorSide = (Math.abs(lx) / w > Math.abs(lz) / d ? (lx > 0 ? 1 : 3) : lz > 0 ? 2 : 0) as Building['doorSide'];
      const sideLen = doorSide === 0 || doorSide === 2 ? w : d;
      const doorOffset = (rng() - 0.5) * Math.max(0, sideLen - 3.2) * 0.6;
      const b: Building = { id: id++, kind: compound ? 'compound' : 'house', x, z, rot, w, d, baseY: 0, rooms: [], walls: [], doorSide, doorOffset, seed: rng() };
      if (compound) {
        const t = 0.5;
        const wallH = 2.3 + rng() * 0.6;
        b.walls = compoundWalls(w, d, wallH, t, doorSide, doorOffset, 1.6);
        // Rooms along the side opposite the doorway (and sometimes one more side).
        const back = (doorSide + 2) % 4;
        const roomDepth = 3.6 + rng() * 1.2;
        const rh = 3 + rng() * 1.1;
        b.rooms.push(roomAlong(back, w, d, t, roomDepth, rh));
        if (rng() < 0.55) {
          const sideIdx = (doorSide + (rng() < 0.5 ? 1 : 3)) % 4;
          b.rooms.push(roomAlong(sideIdx, w, d, t, 3.2 + rng(), rh - 0.3, roomDepth));
        }
      } else {
        b.rooms.push({ lx: 0, lz: 0, w, d, h: 3.1 + rng() * 1.6 + (rng() < 0.22 ? 2.6 : 0) });
      }
      b.baseY = cornerHeights(b) - 0.25;
      out.push(b);
      obbs.push(obb);
      break;
    }
  }
  buildingCache = out;
  return out;
}

/** A room block along the inside of compound side `side`, optionally leaving `skip` metres at each end free. */
function roomAlong(side: number, w: number, d: number, t: number, depth: number, h: number, skip = 0): Block {
  const horiz = side === 0 || side === 2;
  const along = (horiz ? w : d) - 2 * t - 2 * skip;
  const sign = side === 1 || side === 2 ? 1 : -1;
  if (horiz) return { lx: 0, lz: sign * (d / 2 - t - depth / 2), w: along, d: depth, h };
  return { lx: sign * (w / 2 - t - depth / 2), lz: 0, w: depth, d: along, h };
}

// ---------------------------------------------------------------------------
// Town enclosure wall
// ---------------------------------------------------------------------------

export interface WallSegment {
  x: number;
  z: number;
  rot: number;
  length: number;
  thickness: number;
  height: number;
}

export interface GateTower {
  x: number;
  z: number;
  rot: number;
  size: number;
  height: number;
}

let wallCache: { segments: WallSegment[]; towers: GateTower[] } | null = null;

/** The town's enclosure wall (reconstruction), with gateways where streets leave. */
export function enclosure(): { segments: WallSegment[]; towers: GateTower[] } {
  if (wallCache) return wallCache;
  const n = 64;
  const gates: Array<{ a: number; half: number; towers: boolean }> = [
    { a: Math.atan2(-LOCATIONS.westGate.z, LOCATIONS.westGate.x), half: 6.5, towers: true },
    { a: Math.PI / 2, half: 4, towers: false },
    { a: -Math.PI / 2, half: 4, towers: false },
  ];
  const segments: WallSegment[] = [];
  const towers: GateTower[] = [];
  const pt = (a: number): XZ => [Math.cos(a) * WALL_RADIUS, -Math.sin(a) * WALL_RADIUS];
  const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (let i = 0; i < n; i++) {
    let a0 = (i / n) * Math.PI * 2;
    let a1 = ((i + 1) / n) * Math.PI * 2;
    let skip = false;
    for (const g of gates) {
      const halfA = g.half / WALL_RADIUS;
      const in0 = angDist(a0, g.a) < halfA;
      const in1 = angDist(a1, g.a) < halfA;
      if (in0 && in1) skip = true;
      else if (in0) a0 = g.a + halfA;
      else if (in1) a1 = g.a - halfA;
    }
    if (skip || a1 <= a0) continue;
    const [x0, z0] = pt(a0);
    const [x1, z1] = pt(a1);
    const length = Math.hypot(x1 - x0, z1 - z0) + 0.4;
    segments.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: -Math.atan2(z1 - z0, x1 - x0), length, thickness: 1.3, height: 3.3 });
  }
  for (const g of gates) {
    if (!g.towers) continue;
    for (const sgn of [-1, 1]) {
      const a = g.a + (sgn * (g.half + 2.4)) / WALL_RADIUS;
      const [x, z] = pt(a);
      towers.push({ x, z, rot: g.a, size: 4.6, height: 5.6 });
    }
  }
  wallCache = { segments, towers };
  return wallCache;
}

// ---------------------------------------------------------------------------
// The remains of an older settlement on the hill (symbolic; see 28:78)
// ---------------------------------------------------------------------------

export interface OldRuin {
  x: number;
  z: number;
  rot: number;
  w: number;
  d: number;
  h: number;
  /** 0 wall stub, 1 column drum. */
  kind: 0 | 1;
}

let oldRuinCache: OldRuin[] | null = null;

/** Weathered wall stubs and column drums on the hilltop (deterministic, artistic). */
export function oldRuins(): readonly OldRuin[] {
  if (oldRuinCache) return oldRuinCache;
  const rng = createRng(2878);
  const out: OldRuin[] = [];
  const cx = LOCATIONS.hill.x;
  const cz = LOCATIONS.hill.z;
  // The outline of a large rectangular building and a row of columns, all broken down.
  for (let i = 0; i < 18; i++) {
    const side = i % 4;
    const t = (Math.floor(i / 4) + rng()) / 5;
    const along = (t - 0.5) * 44;
    const x = cx + (side === 0 ? along : side === 1 ? 22 : side === 2 ? along : -22);
    const z = cz + (side === 0 ? -16 : side === 1 ? along * 0.7 : side === 2 ? 16 : along * 0.7);
    out.push({ x, z, rot: side % 2 ? Math.PI / 2 : 0, w: 3 + rng() * 6, d: 1.1, h: 0.6 + rng() * 2.4, kind: 0 });
  }
  for (let i = 0; i < 9; i++) {
    out.push({ x: cx - 16 + i * 4, z: cz + (rng() - 0.5) * 0.6, rot: rng() * 3, w: 1.3, d: 1.3, h: rng() < 0.4 ? 0.5 : 1.2 + rng() * 3.2, kind: 1 });
  }
  oldRuinCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Fields, groves and scattered scenery (placements only)
// ---------------------------------------------------------------------------

export interface Field {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
  /** 0 young green crop, 1 ripening grain, 2 ploughed earth. */
  crop: 0 | 1 | 2;
}

let fieldCache: Field[] | null = null;

/** Cultivated fields outside the walls (reconstruction). */
export function fields(): readonly Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(4242);
  const out: Field[] = [];
  let tries = 0;
  while (out.length < 26 && tries++ < 900) {
    const a = rng() * Math.PI * 2;
    const r = 218 + rng() * 120;
    const x = Math.cos(a) * r;
    const z = -Math.sin(a) * r;
    const w = 26 + rng() * 30;
    const d = 18 + rng() * 22;
    const rot = -a + (rng() - 0.5) * 0.3;
    const f: Field = { x, z, w, d, rot, crop: (rng() < 0.45 ? 0 : rng() < 0.7 ? 1 : 2) as Field['crop'] };
    if (!fieldClear(f, out)) continue;
    out.push(f);
  }
  fieldCache = out;
  return out;
}

function fieldClear(f: Field, existing: Field[]): boolean {
  const o: OBB = { x: f.x, z: f.z, hw: f.w / 2, hd: f.d / 2, rot: f.rot };
  if (existing.some((e) => obbOverlap(o, { x: e.x, z: e.z, hw: e.w / 2, hd: e.d / 2, rot: e.rot }, 5))) return false;
  for (const fx of [-0.5, 0, 0.5]) {
    for (const fz of [-0.5, 0, 0.5]) {
      const [x, z] = toWorld(f, fx * f.w, fz * f.d);
      if (Math.hypot(x, z) < WALL_RADIUS + 14) return false;
      if (Math.hypot(x - LOCATIONS.hill.x, z - LOCATIONS.hill.z) < 230) return false;
      for (const p of [WEST_ROAD, ...TRACKS]) if (closestOnPolyline(p, x, z).d < p.width / 2 + 4) return false;
    }
  }
  return true;
}

/** True if (x, z) lies inside a field (with margin m). */
export function inField(x: number, z: number, m = 0): Field | null {
  for (const f of fields()) {
    const [lx, lz] = toLocal(f, x, z);
    if (Math.abs(lx) < f.w / 2 + m && Math.abs(lz) < f.d / 2 + m) return f;
  }
  return null;
}

export interface Placement {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

/** The outline of a date palm: its leaning trunk and its crown, as circles from one height to another. */
export function palmOutline(scale: number): Array<{ r: number; from: number; to: number }> {
  return [
    { r: 0.42, from: -1, to: 4.5 },
    { r: 1.2, from: 4.5, to: 7 },
    { r: 3.9, from: 6.4, to: 7.4 },
    { r: 5.9, from: 7.2, to: 11.4 },
  ].map((c) => ({ r: c.r * scale, from: c.from * scale, to: c.to * scale }));
}

/** Date palms: a grove south-west of the town, a few by the gates and in courtyards (not in the dwelling). */
export function palmPlacements(scale: number): Placement[] {
  const rng = createRng(909);
  const out: Placement[] = [];
  const grove = Math.round(46 * scale);
  for (let i = 0; i < grove * 6 && out.length < grove; i++) {
    const x = -300 + (rng() - 0.5) * 150;
    const z = 120 + (rng() - 0.5) * 130;
    if (Math.hypot(x, z) < WALL_RADIUS + 12 || inField(x, z, 3)) continue;
    if (ALL_PATHS.some((p) => closestOnPolyline(p, x, z).d < p.width / 2 + 2)) continue;
    out.push({ x, z, scale: 0.8 + rng() * 0.45, rot: rng() * Math.PI * 2 });
  }
  const extra: XZ[] = [
    [-238, 58],
    [-246, 70],
    [-40, 228],
    [30, -226],
    [-14, 14],
    [14, -14],
  ];
  for (const [x, z] of extra) out.push({ x, z, scale: 0.9 + rng() * 0.3, rot: rng() * 6.28 });
  // A few inside courtyards.
  for (const b of buildings()) {
    if (b.kind !== 'compound' || rng() > 0.18) continue;
    out.push({ x: b.x, z: b.z, scale: 0.7 + rng() * 0.2, rot: rng() * 6.28 });
  }
  return out;
}

/** Palms in the dwelling's garden and forecourt (local coordinates); they sink with it. */
export function gardenPalms(): Placement[] {
  const rng = createRng(2828);
  const pts: XZ[] = [
    [28.6, -18.5],
    [38.6, -18.5],
    [28.6, -0.5],
    [38.6, -0.5],
    [28.6, 4.8],
    [38.6, 4.8],
    [27.6, 29],
    [40.4, 29],
    // Two palms either side of the gateway, inside the forecourt.
    [-38.5, -7],
    [-38.5, 7],
  ];
  return pts.map(([x, z]) => ({ x, z, scale: 0.68 + rng() * 0.22, rot: rng() * 6.28 }));
}

/** Low desert shrubs on the plain and lower slopes. */
export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(31337);
  const out: Placement[] = [];
  const n = Math.round(900 * scale);
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = WALL_RADIUS + 10 + Math.pow(rng(), 0.8) * 1150;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (inField(x, z, 2)) continue;
    if (r < 700 && ALL_PATHS.some((p) => closestOnPolyline(p, x, z).d < p.width / 2 + 1.5)) continue;
    out.push({ x, z, scale: 0.5 + rng() * 0.9, rot: rng() * Math.PI * 2 });
  }
  return out;
}

/** Boulders on the hills. */
export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(5150);
  const out: Placement[] = [];
  const n = Math.round(520 * scale);
  for (let i = 0; i < n * 4 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 320 + rng() * 1250;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const h = terrainHeight(x, z);
    if (h < 14 && rng() < 0.8) continue;
    if (Math.hypot(x - LOCATIONS.hill.x, z - LOCATIONS.hill.z) < 40) continue;
    if (TRACKS.some((p) => closestOnPolyline(p, x, z).d < 5)) continue;
    out.push({ x, z, scale: 0.6 + rng() * rng() * 4.5, rot: rng() * Math.PI * 2 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ground map (streets, fields and paving painted onto the terrain)
// ---------------------------------------------------------------------------

/** World rectangle covered by the ground map texture. */
export const GROUND_MAP = { minX: -480, minZ: -560, size: 1100 } as const;

// ---------------------------------------------------------------------------
// Picking helpers
// ---------------------------------------------------------------------------

export type GroundKind =
  | 'square'
  | 'streets'
  | 'townGate'
  | 'fields'
  | 'landscape'
  | 'town'
  | 'estateGate'
  | 'forecourt'
  | 'hall'
  | 'storerooms'
  | 'garden'
  | 'estate'
  | 'formerGenerations';

/** Rough semantic label of a ground point (used by the picker). */
export function groundKind(x: number, z: number): GroundKind {
  const r = Math.hypot(x, z);
  if (Math.hypot(x - LOCATIONS.hill.x, z - LOCATIONS.hill.z) < 42) return 'formerGenerations';
  const area = estateArea(x, z);
  if (area) return area === 'court' ? 'estate' : area;
  if (Math.hypot(x - LOCATIONS.estateGate.x, z - LOCATIONS.estateGate.z) < 14) return 'estateGate';
  if (Math.hypot(x - LOCATIONS.westGate.x, z - LOCATIONS.westGate.z) < 16) return 'townGate';
  if (r < SQUARE_RADIUS + 1) return 'square';
  if (r < WALL_RADIUS) {
    if (streetClearance(x, z).clearance < 0.5) return 'streets';
    return 'town';
  }
  if (inField(x, z)) return 'fields';
  return 'landscape';
}
