/**
 * The layout of the world: terrain, streets, the township's buildings, the
 * departure route, fields and key places. Pure functions and data, no three.js,
 * so it can be unit-tested and shared by rendering, collision and picking.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. The Quran does not describe
 * the township's plan, size, buildings or surroundings, nor the route taken.
 *
 * No source gives the township's outline, so it is not a geometric figure: the
 * wall follows the edge of a spur between a dry wadi and the plain, in straight
 * stretches of uneven length. That, the thick mud-brick wall on a stone footing,
 * its gate towers, the lanes and the oblong houses are modelled on walled towns of
 * the Early Bronze Age excavated beside the Dead Sea (Bab edh-Dhra, Numayra).
 * Neither has been established to be the township of Lot (docs/CONTENT-SOURCES.md).
 *
 * Coordinates: metres, +y up. The township's centre is at (0, 0).
 * North is -z, east is +x. Camera yaw 0 looks north (-z); positive yaw turns left.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';
import { worldNoise } from '../core/simplex';

export const EYE_HEIGHT = 1.65;
/** Approximate ground height of the township's platform. */
export const PLATEAU_Y = 4;
/** From the middle of the township to its gates, the farthest it reaches. */
export const TOWN_REACH = 190;
/** Player may walk inside this radius. */
export const WALK_RADIUS = 1500;

export type XZ = [number, number];

/** The line of the enclosure wall, from north of the west gate round by north, east and south. */
export const TOWN_OUTLINE: readonly XZ[] = [
  [-190, -14], [-177, -92], [-150, -121], [-112, -127], [-74, -105], [-34, -112], [-16, -89], [38, -82],
  [68, -58], [104, -62], [138, -39], [183, -30], [189, -10], [190, 22], [185, 44], [142, 52], [97, 60],
  [58, 95], [30, 108], [-40, 126], [-80, 141], [-148, 133], [-170, 92], [-189, 18],
];

/** The open ground in the middle where people gather. */
export const SQUARE_OUTLINE: readonly XZ[] = [[-25, -9], [-13, -20], [9, -16], [22, -12], [24, 4], [13, 16], [-3, 21], [-21, 14]];

/** Distance from a closed outline; negative inside it. */
function outlineDistance(o: readonly XZ[], x: number, z: number): number {
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [ax, az] = o[i];
    const [bx, bz] = o[j];
    const dx = bx - ax;
    const dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    const ex = x - ax - dx * t;
    const ez = z - az - dz * t;
    best = Math.min(best, ex * ex + ez * ez);
    if (az > z !== bz > z && x < (dx * (z - az)) / dz + ax) inside = !inside;
  }
  return inside ? -Math.sqrt(best) : Math.sqrt(best);
}

/** Distance from the enclosure wall; negative within the township. */
export const townDistance = (x: number, z: number): number => outlineDistance(TOWN_OUTLINE, x, z);
/** The same read from a grid (to within half a metre), for the land, which asks at every point. */
const COARSE = { step: 4, x: -TOWN_REACH - 260, z: -400, nx: 226, nz: 206 } as const;
let coarse: Float32Array | null = null;
export function townDistanceOnLand(x: number, z: number): number {
  const { step, nx, nz } = COARSE;
  if (!coarse) {
    coarse = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) coarse[j * nx + i] = townDistance(COARSE.x + i * step, COARSE.z + j * step);
  }
  const gx = (x - COARSE.x) / step;
  const gz = (z - COARSE.z) / step;
  // Beyond the grid the township is more than 250 m away: the distance from its middle will do.
  if (gx < 0 || gz < 0 || gx >= nx - 1 || gz >= nz - 1) return Math.max(250, Math.hypot(x, z) - TOWN_REACH);
  const i = Math.floor(gx);
  const j = Math.floor(gz);
  const k = j * nx + i;
  const fx = gx - i;
  const fz = gz - j;
  return (coarse[k] * (1 - fx) + coarse[k + 1] * fx) * (1 - fz) + (coarse[k + nx] * (1 - fx) + coarse[k + nx + 1] * fx) * fz;
}
/** Distance from the edge of the gathering place; negative on it. */
export const squareDistance = (x: number, z: number): number => outlineDistance(SQUARE_OUTLINE, x, z);

/** A random point within the township, or up to `beyond` metres outside its wall. */
export function randomTownPoint(rng: () => number, beyond: number): XZ {
  for (let i = 0; i < 40; i++) {
    const x = (rng() * 2 - 1) * (TOWN_REACH + beyond);
    const z = -127 - beyond + rng() * (268 + beyond * 2);
    if (townDistance(x, z) < beyond) return [x, z];
  }
  return [0, 0];
}

export const LOCATIONS = {
  square: { x: 0, z: 0 },
  well: { x: 7, z: -6 },
  westGate: { x: -189.5, z: 2 },
  eastGate: { x: 189.5, z: 6 },
  /** A narrow way down to the wadi. */
  northPostern: { x: 8, z: -85.8 },
  southGate: { x: -6, z: 117.3 },
  /** Lot's dwelling (compound centre). Its position and form are reconstruction. */
  lotsHouse: { x: 150, z: 21 },
  /** Doorway of Lot's dwelling (north wall). */
  lotsDoor: { x: 150, z: 14.5 },
  /** The street in front of the door, where the townspeople gather. */
  lotsStreet: { x: 150, z: 7 },
  /** The pass where the road crosses the eastern ridge. */
  pass: { x: 720, z: -420 },
  /** A vantage point on the ridge crest north of the pass, overlooking the township. */
  overlook: { x: 588, z: -606 },
  westPlain: { x: -560, z: 70 },
  fields: { x: -150, z: 270 },
} as const;

// ---------------------------------------------------------------------------
// Polylines (streets, roads, the departure route)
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
  /** Middle and half sizes of the box around it. */
  box: readonly [number, number, number, number];
}

function polyline(id: string, kind: StreetKind, width: number, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return { id, kind, width, pts, cum, length: cum[cum.length - 1], box: [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2] };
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
  const { pts } = pl;
  let best = Infinity;
  let at = 0;
  let where = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const px = x - a[0];
    const pz = z - a[1];
    const t = clamp((px * dx + pz * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const ex = px - dx * t;
    const ez = pz - dz * t;
    const d = ex * ex + ez * ez;
    if (d < best) [best, at, where] = [d, i, t];
  }
  const [ax, az] = pts[at];
  const dx = pts[at + 1][0] - ax;
  const dz = pts[at + 1][1] - az;
  const len = Math.hypot(dx, dz) || 1;
  return { d: Math.sqrt(best), u: pl.cum[at] + len * where, x: ax + dx * where, z: az + dz * where, tx: dx / len, tz: dz / len };
}

/** No point of the polyline is nearer than this (cheap). */
export function polylineAtLeast(pl: Polyline, x: number, z: number): number {
  const [cx, cz, hx, hz] = pl.box;
  return Math.max(Math.abs(x - cx) - hx, Math.abs(z - cz) - hz, 0);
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

/** The main street runs from the west gate through the square to the east gate. */
export const MAIN_STREET = polyline('main', 'main', 6, [
  [-192, 2],
  [-150, 10],
  [-108, -6],
  [-64, 8],
  [-22, 2],
  [21, -3],
  [54, -10],
  [98, 0],
  [150, 5],
  [192, 6],
]);

/** Lanes that have grown between the houses, bending as they go. */
export const STREETS: readonly Polyline[] = [
  MAIN_STREET,
  polyline('north', 'street', 4, [[2, -17], [-9, -44], [9, -64], [8, -88]]),
  polyline('south', 'street', 4.2, [[-3, 18], [-16, 50], [1, 82], [-6, 119]]),
  polyline('nw', 'alley', 3.2, [[-62, 7], [-77, -30], [-59, -62], [-83, -95]]),
  polyline('n-lane', 'alley', 2.8, [[-59, -62], [-33, -74], [-9, -44]]),
  polyline('w-lane', 'alley', 3, [[-108, -6], [-129, -44], [-116, -82], [-142, -106]]),
  polyline('sw', 'alley', 3.2, [[-108, -6], [-97, 34], [-119, 72], [-103, 126]]),
  polyline('s-lane', 'alley', 2.8, [[-97, 34], [-57, 57], [-16, 50]]),
  polyline('s-end', 'alley', 2.6, [[-57, 57], [-64, 98], [-36, 112]]),
  polyline('w-end', 'alley', 2.6, [[-119, 72], [-148, 86], [-160, 56], [-150, 10]]),
  polyline('ne', 'alley', 3, [[54, -10], [63, -36], [36, -52], [9, -64]]),
  polyline('se', 'alley', 3.2, [[54, -10], [64, 27], [43, 60], [1, 82]]),
  polyline('e-lane', 'alley', 2.8, [[98, 0], [109, 25], [94, 47], [64, 27]]),
  polyline('e-end', 'alley', 2.6, [[98, 0], [92, -30], [108, -48]]),
];

/**
 * The departure route in this reconstruction: from Lot's door along the main
 * street, out of the east gate, up to the pass in the eastern ridge and beyond.
 * The Quran does not describe the route, its length or its destination.
 */
export const DEPARTURE_ROUTE = polyline('route', 'road', 5, [
  [LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z - 1],
  [LOCATIONS.lotsStreet.x + 2, 5],
  [170, 5.5],
  [192, 6],
  [236, -6],
  [318, -58],
  [418, -150],
  [522, -252],
  [626, -352],
  [LOCATIONS.pass.x, LOCATIONS.pass.z],
  [800, -474],
  [905, -532],
  [1010, -585],
]);

/** Arc length on DEPARTURE_ROUTE where the township ends (east gate). */
export const ROUTE_GATE_U = DEPARTURE_ROUTE.cum[3];
/** Arc length on DEPARTURE_ROUTE of the pass. */
export const ROUTE_PASS_U = DEPARTURE_ROUTE.cum[9];

/** The road to the west, towards the open horizon (travellers' road; reconstruction). */
export const WEST_ROAD = polyline('west-road', 'road', 5.5, [
  [-192, 2],
  [-260, 10],
  [-420, 26],
  [-700, 40],
  [-1100, 30],
  [-1600, 60],
  [-2400, 90],
]);

/** The track to the fields from the south gate, and the path down to the wadi for water and firewood. */
export const TRACKS: readonly Polyline[] = [
  polyline('south-track', 'road', 3.2, [[-6, 119], [-20, 190], [-60, 270], [-130, 340]]),
  polyline('north-track', 'road', 2.4, [[8, -87], [14, -104], [4, -122]]),
];

/** The dry bed of the wadi below the northern wall. */
export const WADI = polyline('wadi', 'road', 9, [
  [330, -430], [262, -320], [214, -236], [166, -176], [124, -122], [72, -112], [24, -126], [-28, -152], [-88, -150],
  [-140, -166], [-206, -136], [-262, -92], [-350, -58], [-470, -52], [-640, -78], [-860, -60], [-1150, -90],
]);

/** 0 away from the wadi .. 1 on its floor. */
export function wadiDepth(x: number, z: number): number {
  if (x < -1200 || x > 380 || z > 30 || z < -480) return 0;
  // Floods have carried its bed from side to side.
  const hit = closestOnPolyline(WADI, x + (fbm2(x / 64 + 9, z / 64, 2, 713) - 0.5) * 34, z + (fbm2(x / 64, z / 64 + 9, 2, 714) - 0.5) * 34);
  // It winds within its banks, and the banks are cut back unevenly.
  const half = 6 + 5 * fbm2(x / 30 + 3, z / 30, 2, 711);
  const cut = 1 - smoothstep(half, half + 17 + 9 * fbm2(x / 47, z / 47 + 5, 2, 712), hit.d);
  return cut * smoothstep(0, 130, hit.u) * smoothstep(0, 320, WADI.length - hit.u);
}

export const ALL_PATHS: readonly Polyline[] = [...STREETS, DEPARTURE_ROUTE, WEST_ROAD, ...TRACKS];

/** Distance from (x, z) to the edge of the nearest street (negative = on the street). */
export function streetClearance(x: number, z: number): { clearance: number; hit: PolylineHit; street: Polyline } {
  const first = closestOnPolyline(STREETS[0], x, z);
  let best = { clearance: first.d - STREETS[0].width / 2, hit: first, street: STREETS[0] };
  for (const s of STREETS) {
    if (polylineAtLeast(s, x, z) - s.width / 2 >= best.clearance) continue;
    const hit = closestOnPolyline(s, x, z);
    const c = hit.d - s.width / 2;
    if (c < best.clearance) best = { clearance: c, hit, street: s };
  }
  return best;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** Direction of the eastern ridge line through the pass (unit vector). */
const RIDGE_DIR: XZ = (() => {
  // Perpendicular to the route direction at the pass.
  const a = DEPARTURE_ROUTE.pts[8];
  const b = DEPARTURE_ROUTE.pts[10];
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz);
  return [-dz / l, dx / l];
})();

/** The broad shape of the land. */
function broadTerrain(x: number, z: number): number {
  const r = Math.hypot(x, z);
  // Broad plain, gently undulating, falling very slightly to the west.
  let h = (fbm2(x / 1100 + 7.3, z / 1100 - 2.1, 4, 11) - 0.5) * 14 + (fbm2(x / 240, z / 240, 3, 5) - 0.5) * 3 + x * 0.004;
  // Hills to the north, east and south; the west stays open towards the horizon.
  const ang = Math.atan2(-z, x);
  const west = Math.max(0, -Math.cos(ang));
  const ring = smoothstep(430, 980, r) * (1 - 0.88 * smoothstep(0.3, 0.88, west));
  h += ring * (ridged2(x / 650 + 3.1, z / 650 + 8.7, 5, 21) * 115 + (fbm2(x / 300, z / 300, 4, 31) - 0.5) * 28);
  // The eastern ridge, lowered into a saddle where the road crosses it.
  const px = x - LOCATIONS.pass.x;
  const pz = z - LOCATIONS.pass.z;
  const along = px * RIDGE_DIR[0] + pz * RIDGE_DIR[1];
  const across = px * -RIDGE_DIR[1] + pz * RIDGE_DIR[0];
  const saddle = 0.42 + 0.58 * smoothstep(40, 420, Math.abs(along));
  const ridge = 92 * Math.exp(-((across / 230) ** 2)) * (0.75 + 0.5 * fbm2(along / 420 + 3.3, 1.7, 3, 41)) * saddle * smoothstep(2300, 1300, Math.abs(along));
  h += ridge;
  // Far mountains, lower in the west.
  h += smoothstep(2400, 5600, r) * (ridged2(x / 1900, z / 1900, 5, 51) * 520 + 60) * (1 - 0.6 * west);
  return h;
}

/** Natural terrain before the township platform and roads are applied: the broad shape, cut by gullies. */
export function baseTerrain(x: number, z: number): number {
  const h = broadTerrain(x, z);
  const r = Math.hypot(x, z);
  const hilly = smoothstep(420, 640, r);
  if (hilly <= 0) return h;
  const far = smoothstep(1500, 3000, r);
  const e = 9 + far * 40;
  const gx = (broadTerrain(x + e, z) - h) / e;
  const gz = (broadTerrain(x, z + e) - h) / e;
  return h + worldNoise.erosion(x, z, gx, gz, 170 + far * 560, far > 0.4 ? 2 : 3) * hilly * 0.9;
}

/** Road height at the pass: a little below the natural saddle, so the road is cut into it. */
const PASS_ROAD_Y = baseTerrain(LOCATIONS.pass.x, LOCATIONS.pass.z) - 4;

/** Height profile of the departure road along its arc length (smooth, walkable). */
function routeProfile(u: number): number {
  const passH = PASS_ROAD_Y;
  if (u <= ROUTE_GATE_U) return PLATEAU_Y;
  if (u <= ROUTE_PASS_U) {
    const t = (u - ROUTE_GATE_U) / (ROUTE_PASS_U - ROUTE_GATE_U);
    return lerp(PLATEAU_Y, passH, t * t * (3 - 2 * t) * 0.35 + t * 0.65);
  }
  const t = clamp((u - ROUTE_PASS_U) / (DEPARTURE_ROUTE.length - ROUTE_PASS_U), 0, 1);
  return passH - 10 * t;
}

const PASS_HEIGHT = routeProfile(ROUTE_PASS_U);

/** Ground height of the township platform. */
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
  h = lerp(platformHeight(x, z), h, smoothstep(16, 150, townDistanceOnLand(x, z)));
  h -= wadiDepth(x, z) * 6.2;
  // The departure road is cut into the slope.
  if (x > 150 && x < 1100 && z < 60 && z > -700) {
    const hit = closestOnPolyline(DEPARTURE_ROUTE, x, z);
    if (hit.u > ROUTE_GATE_U - 20) {
      const k = 1 - smoothstep(6, 120, hit.d);
      if (k > 0) h = lerp(h, routeProfile(hit.u), k * k * (3 - 2 * k));
    }
  }
  return h;
}

export { PASS_HEIGHT };

// ---------------------------------------------------------------------------
// Buildings
// ---------------------------------------------------------------------------

/** A solid box in a building's local frame (x along `w`, z along `d`). */
export interface Block {
  lx: number;
  lz: number;
  w: number;
  d: number;
  h: number;
}

export type BuildingKind = 'house' | 'compound' | 'lot';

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

/** Lot's dwelling: a courtyard compound near the east gate, its doorway facing the main street. */
function lotsHouse(): Building {
  const w = 17;
  const d = 13;
  const wallH = 2.7;
  const t = 0.55;
  const door = 1.8;
  const b: Building = {
    id: 0,
    kind: 'lot',
    x: LOCATIONS.lotsHouse.x,
    z: LOCATIONS.lotsHouse.z,
    rot: 0,
    w,
    d,
    baseY: 0,
    rooms: [
      { lx: 0, lz: d / 2 - 2.6, w: w - 2 * t, d: 4.1, h: 3.7 },
      { lx: w / 2 - 2.4, lz: -0.6, w: 3.7, d: 5.4, h: 3.4 },
    ],
    walls: compoundWalls(w, d, wallH, t, 0, 0, door),
    doorSide: 0,
    doorOffset: 0,
    seed: 0.37,
  };
  b.baseY = cornerHeights(b) - 0.25;
  return b;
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
    const a0 = -half;
    const a1 = offset - door / 2;
    const b0 = offset + door / 2;
    const b1 = half;
    for (const [p, q] of [
      [a0, a1],
      [b0, b1],
    ]) {
      const len = q - p;
      if (len < 0.3) continue;
      const mid = (p + q) / 2;
      walls.push(s.horiz ? { lx: mid, lz: s.lz, w: len, d: t, h } : { lx: s.lx, lz: mid, w: t, d: len, h });
    }
  });
  return walls;
}

/** True if a footprint stays clear of streets, the square, the wall, gates and Lot's compound. */
function footprintClear(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>, margin: number): boolean {
  const samples: XZ[] = [];
  for (const fx of [-0.5, -0.25, 0, 0.25, 0.5]) for (const fz of [-0.5, 0, 0.5]) samples.push([fx * b.w, fz * b.d]);
  for (const [lx, lz] of samples) {
    const [x, z] = toWorld(b, lx, lz);
    if (townDistance(x, z) > -HOUSE_TO_WALL) return false;
    if (squareDistance(x, z) < 2) return false;
    if (streetClearance(x, z).clearance < margin) return false;
    for (const g of [LOCATIONS.eastGate, LOCATIONS.westGate]) if (Math.hypot(x - g.x, z - g.z) < 15) return false;
    // Keep the street in front of Lot's door and the compound itself free.
    if (x > 128 && x < 172 && z > 1 && z < 30) return false;
  }
  return true;
}

/** A lane is left clear along the inside of the wall (metres from its middle). */
const HOUSE_TO_WALL = 4.2;

let buildingCache: Building[] | null = null;

/**
 * Deterministically generates the township's buildings: rows of oblong,
 * flat-roofed houses and walled courtyards along the lanes, then the ground
 * behind them filled in, all standing close together. A house has its door in a
 * long side. Lot's dwelling is always buildings[0].
 */
export function buildings(): readonly Building[] {
  if (buildingCache) return buildingCache;
  const rng = createRng(20261009);
  const out: Building[] = [lotsHouse()];
  const obbs: OBB[] = [{ x: out[0].x, z: out[0].z, hw: out[0].w / 2, hd: out[0].d / 2, rot: 0 }];

  const place = (x: number, z: number, rot: number, w: number, d: number, compound: boolean, door: Building['doorSide'] | null): boolean => {
    const at = { x, z, rot, w, d };
    if (!footprintClear(at, 0.7)) return false;
    const obb: OBB = { x, z, hw: w / 2, hd: d / 2, rot };
    if (obbs.some((o) => Math.hypot(o.x - x, o.z - z) < 24 && obbOverlap(o, obb, 0.45))) return false;
    let doorSide = door;
    if (doorSide === null) {
      // Behind the front row: the long side that has the most room before it.
      const room = (side: number): number => {
        const [px, pz] = toWorld(at, 0, side * (d / 2 + 1.4));
        return Math.min(streetClearance(px, pz).clearance, ...obbs.map((o) => Math.hypot(o.x - px, o.z - pz) - Math.min(o.hw, o.hd)));
      };
      doorSide = room(1) > room(-1) ? 2 : 0;
    }
    const doorOffset = (rng() - 0.5) * Math.max(0, w - 3.2) * 0.6;
    const b: Building = { id: out.length, kind: compound ? 'compound' : 'house', x, z, rot, w, d, baseY: 0, rooms: [], walls: [], doorSide, doorOffset, seed: rng() };
    if (compound) {
      const t = 0.5;
      const wallH = 2.3 + rng() * 0.6;
      b.walls = compoundWalls(w, d, wallH, t, doorSide, doorOffset, 1.6);
      // Rooms along the side opposite the doorway (and sometimes one more side).
      const roomDepth = 3.6 + rng() * 1.2;
      const rh = 3 + rng() * 0.8;
      b.rooms.push(roomAlong((doorSide + 2) % 4, w, d, t, roomDepth, rh));
      if (rng() < 0.55) b.rooms.push(roomAlong((doorSide + (rng() < 0.5 ? 1 : 3)) % 4, w, d, t, 3.2 + rng(), rh - 0.3, roomDepth));
    } else {
      b.rooms.push({ lx: 0, lz: 0, w, d, h: 2.9 + rng() * 1.1 + (rng() < 0.12 ? 2.5 : 0) });
    }
    b.baseY = cornerHeights(b) - 0.25;
    out.push(b);
    obbs.push(obb);
    return true;
  };
  const size = (compound: boolean): XZ => (compound ? [10.5 + rng() * 4.5, 9.5 + rng() * 3.5] : [6 + rng() * 3.4, 4.4 + rng() * 1.8]);

  // The fronts of the streets and lanes, and of the gathering place, house by house on either side.
  const fronts: Polyline[] = [...STREETS, polyline('round-the-square', 'street', 0, [...SQUARE_OUTLINE, SQUARE_OUTLINE[0]])];
  for (const s of fronts) {
    for (const side of s.width > 0 ? [-1, 1] : [1, -1]) {
      let u = 1 + rng() * 3;
      while (u < s.length - 2) {
        const compound = rng() < 0.3;
        const [w, d] = size(compound);
        const p = pointOnPolyline(s, u + w / 2);
        const back = s.width / 2 + (s.width > 0 ? 0.95 : 2.4) + rng() * rng() * 1.6 + d / 2;
        // Local +x runs along the street; the front looks back at it.
        const rot = -Math.atan2(p.tz, p.tx) + (rng() - 0.5) * 0.05;
        const x = p.x - p.tz * side * back;
        const z = p.z + p.tx * side * back;
        if (place(x, z, rot, w, d, compound, side > 0 ? 0 : 2)) u += w + (rng() < 0.12 ? 2.2 + rng() * 1.5 : 0.55 + rng() * 0.5);
        else if (compound && place(p.x - p.tz * side * (back - d / 2 + 2.4), p.z + p.tx * side * (back - d / 2 + 2.4), rot, 6, 4.8, false, side > 0 ? 0 : 2)) u += 6.6;
        else u += 1.5;
      }
    }
  }
  // Then whatever room is left behind them, turned like the nearest neighbour.
  const cands: XZ[] = [];
  const step = 5;
  for (let gx = -TOWN_REACH; gx <= TOWN_REACH; gx += step) for (let gz = -130; gz <= 142; gz += step) cands.push([gx + (rng() - 0.5) * step, gz + (rng() - 0.5) * step]);
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  for (const pass of [0, 1]) {
    for (const [x, z] of cands) {
      if (townDistance(x, z) > -HOUSE_TO_WALL - 2) continue;
      let near = out[0];
      let best = Infinity;
      for (const b of out) {
        const d = Math.hypot(b.x - x, b.z - z);
        if (d < best) [near, best] = [b, d];
      }
      const rot = near.rot + (rng() < 0.3 ? Math.PI / 2 : 0) + (rng() - 0.5) * 0.08;
      const compound = pass === 0 && rng() < 0.45;
      const [w, d] = pass === 0 ? size(compound) : [5.2 + rng() * 1.4, 3.9 + rng() * 0.8];
      place(x, z, rot, w, d, compound, null);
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

export function lotsHouseBuilding(): Building {
  return buildings()[0];
}

// ---------------------------------------------------------------------------
// Enclosure wall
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
  /** Along the wall, and through it. */
  size: number;
  depth: number;
  height: number;
  /** One of the pair beside a gateway; the two come one after the other. */
  gate: boolean;
}

/** Thickness of the enclosure wall. */
export const WALL_THICKNESS = 2.6;

let wallCache: { segments: WallSegment[]; towers: GateTower[] } | null = null;

/**
 * The township's enclosure wall (reconstruction): stretches built end to end
 * along the outline, towers at some of its corners, two gateways each between a
 * pair of towers, and two plain openings.
 */
export function enclosure(): { segments: WallSegment[]; towers: GateTower[] } {
  if (wallCache) return wallCache;
  const rng = createRng(612);
  const gates = [
    { ...LOCATIONS.westGate, half: 2.1, towers: true },
    { ...LOCATIONS.eastGate, half: 2.1, towers: true },
    { ...LOCATIONS.northPostern, half: 1.3, towers: false },
    { ...LOCATIONS.southGate, half: 1.9, towers: false },
  ];
  const segments: WallSegment[] = [];
  const gateTowers: GateTower[] = [];
  const cornerTowers: GateTower[] = [];
  const TOWER = 4.4;
  const O = TOWN_OUTLINE;
  O.forEach(([ax, az], i) => {
    const [bx, bz] = O[(i + 1) % O.length];
    const len = Math.hypot(bx - ax, bz - az);
    const tx = (bx - ax) / len;
    const tz = (bz - az) / len;
    const rot = -Math.atan2(tz, tx);
    // What is left of this side of the outline once its gateway is cut out.
    let runs: Array<[number, number]> = [[-WALL_THICKNESS * 0.3, len + WALL_THICKNESS * 0.3]];
    for (const g of gates) {
      const along = (g.x - ax) * tx + (g.z - az) * tz;
      if (along < 0 || along > len || Math.abs((g.x - ax) * tz - (g.z - az) * tx) > 1.5) continue;
      const cut = g.half + (g.towers ? TOWER - 0.3 : 0);
      runs = [[runs[0][0], along - cut], [along + cut, runs[0][1]]];
      if (!g.towers) continue;
      for (const sgn of [-1, 1]) {
        const u = along + sgn * (g.half + TOWER / 2);
        // They stand out in front of the wall.
        gateTowers.push({ x: ax + tx * u + tz * 1.1, z: az + tz * u - tx * 1.1, rot, size: TOWER, depth: 7.6, height: 6.3, gate: true });
      }
    }
    for (const [from, to] of runs) {
      const n = Math.max(1, Math.round((to - from) / 13));
      for (let k = 0; k < n; k++) {
        const u = from + ((k + 0.5) * (to - from)) / n;
        segments.push({ x: ax + tx * u, z: az + tz * u, rot, length: (to - from) / n + 0.3, thickness: WALL_THICKNESS, height: 4.1 + (rng() - 0.5) * 0.45 });
      }
    }
    if (i % 3 === 1 || (i % 3 === 2 && rng() < 0.3)) {
      const [px, pz] = O[(i + O.length - 1) % O.length];
      const before = Math.atan2(az - pz, ax - px);
      const after = Math.atan2(tz, tx);
      const mid = before + Math.atan2(Math.sin(after - before), Math.cos(after - before)) / 2;
      cornerTowers.push({ x: ax + Math.sin(mid) * 1.2, z: az - Math.cos(mid) * 1.2, rot: -mid, size: 5.4 + rng(), depth: 5.2, height: 5.4 + rng() * 0.5, gate: false });
    }
  });
  wallCache = { segments, towers: [...gateTowers, ...cornerTowers] };
  return wallCache;
}

/** Market stalls along the edges of the gathering place, in the gaps between its streets, facing inward (reconstruction). */
export const STALLS: ReadonlyArray<{ x: number; z: number; yaw: number }> = (
  [[14.5, 9, 0.2], [6, 14.2, -0.1], [-13.5, 13, 0.15], [-20, 7, -0.2], [-13, -13.6, 0.1], [13.5, -10.6, -0.15]] as const
).map(([x, z, off]) => ({ x, z, yaw: Math.atan2(-x, -z) + off }));

/** True where someone can stand: clear of every building, stall, the well and the wall. */
export function isOpen(x: number, z: number, margin: number): boolean {
  if (Math.abs(townDistance(x, z)) < WALL_THICKNESS / 2 + margin) return false;
  if (Math.hypot(x - LOCATIONS.well.x, z - LOCATIONS.well.z) < 1.4 + margin) return false;
  for (const s of STALLS) if (Math.hypot(x - s.x, z - s.z) < 2 + margin) return false;
  for (const b of buildings()) {
    if (Math.abs(b.x - x) > 14 || Math.abs(b.z - z) > 14) continue;
    const [lx, lz] = toLocal(b, x, z);
    if (Math.abs(lx) < b.w / 2 + margin && Math.abs(lz) < b.d / 2 + margin) return false;
  }
  return true;
}

/** Grass left for the flocks, outside the west gate. */
export const PASTURE = { x: -234, z: -40, r: 27 } as const;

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

/** Paved floors among the fields where grain is threshed. */
export const THRESHING_FLOORS: readonly XZ[] = [
  [-226, 72],
  [-104, 186],
  [96, 122],
];

let fieldCache: Field[] | null = null;

/** Cultivated fields outside the walls (reconstruction). */
export function fields(): readonly Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(4242);
  const out: Field[] = [];
  let tries = 0;
  while (out.length < 40 && tries++ < 2600) {
    const x = -350 + rng() * 620;
    const z = -230 + rng() * 580;
    const off = townDistance(x, z);
    // Mostly south and west of the township, nearest its walls; little north of the wadi.
    if (off < 16 || off > 190 || rng() * 190 < off * 0.7) continue;
    if ((z < -40 || x > 210) && rng() < 0.75) continue;
    const w = 28 + rng() * 34;
    const d = 15 + rng() * 17;
    // Plots lie side by side, turning slowly with the land.
    const rot = 0.2 + (fbm2(x / 260 + 4, z / 260, 2, 88) - 0.5) * 2.4 + (rng() < 0.3 ? Math.PI / 2 : 0);
    const f: Field = { x, z, w, d, rot, crop: (rng() < 0.4 ? 0 : rng() < 0.7 ? 1 : 2) as Field['crop'] };
    if (!fieldClear(f, out)) continue;
    out.push(f);
  }
  fieldCache = out;
  return out;
}

function fieldClear(f: Field, existing: Field[]): boolean {
  const o: OBB = { x: f.x, z: f.z, hw: f.w / 2, hd: f.d / 2, rot: f.rot };
  if (existing.some((e) => obbOverlap(o, { x: e.x, z: e.z, hw: e.w / 2, hd: e.d / 2, rot: e.rot }, 1.6))) return false;
  for (const fx of [-0.5, 0, 0.5]) {
    for (const fz of [-0.5, 0, 0.5]) {
      const [x, z] = toWorld(f, fx * f.w, fz * f.d);
      if (townDistance(x, z) < 9 || wadiDepth(x, z) > 0.02) return false;
      if (Math.hypot(x - PASTURE.x, z - PASTURE.z) < PASTURE.r) return false;
      if (THRESHING_FLOORS.some(([fx2, fz2]) => Math.hypot(fx2 - x, fz2 - z) < 10)) return false;
      for (const p of [DEPARTURE_ROUTE, WEST_ROAD, ...TRACKS]) if (closestOnPolyline(p, x, z).d < p.width / 2 + 4) return false;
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

/** True where a plant may stand: off the ways, out of the fields and the township. */
function plantable(x: number, z: number, room: number): boolean {
  if (townDistance(x, z) < 6 + room || inField(x, z, room)) return false;
  if (Math.hypot(x, z) < 900 && ALL_PATHS.some((p) => polylineAtLeast(p, x, z) < p.width / 2 + room && closestOnPolyline(p, x, z).d < p.width / 2 + room)) return false;
  return !THRESHING_FLOORS.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 8 + room);
}

/** A point beside the wadi, `off` metres from its middle on average. */
function besideWadi(rng: () => number, off: number): XZ {
  const p = pointOnPolyline(WADI, (0.1 + rng() * 0.8) * WADI.length);
  const side = (rng() < 0.5 ? -1 : 1) * off * (0.6 + rng() * 0.8);
  return [p.x - p.tz * side, p.z + p.tx * side];
}

/** Date palms: a grove south-west of the township, some along the wadi and a few in courtyards. */
export function palmPlacements(scale: number): Placement[] {
  const rng = createRng(909);
  const out: Placement[] = [];
  const grove = Math.round(64 * scale);
  for (let i = 0; i < grove * 8 && out.length < grove; i++) {
    const [x, z] = i % 4 === 3 ? besideWadi(rng, 24) : [-312 + (rng() - 0.5) * 150, 132 + (rng() - 0.5) * 120];
    if (!plantable(x, z, 2) || out.some((p) => Math.hypot(p.x - x, p.z - z) < 4.5)) continue;
    out.push({ x, z, scale: 0.8 + rng() * 0.45, rot: rng() * Math.PI * 2 });
  }
  for (const b of buildings()) {
    if (b.kind !== 'compound' || rng() > 0.16) continue;
    out.push({ x: b.x, z: b.z, scale: 0.62 + rng() * 0.2, rot: rng() * 6.28 });
  }
  return out;
}

/** Olive and fig trees: orchards between the fields, single trees along the ways and the wadi, thorn trees farther off. */
export function treePlacements(scale: number): Placement[] {
  const rng = createRng(1207);
  const out: Placement[] = [];
  const add = (x: number, z: number, size: number, apart: number): void => {
    if (!plantable(x, z, 2.5) || wadiDepth(x, z) > 0.5 || out.some((p) => Math.hypot(p.x - x, p.z - z) < apart)) return;
    out.push({ x, z, scale: size * (0.85 + rng() * 0.35), rot: rng() * Math.PI * 2 });
  };
  // Orchards, planted in uneven rows.
  for (const [cx, cz, turn, nx, nz] of [[-262, 20, 0.2, 5, 4], [-196, 168, 0.5, 6, 4], [64, 158, -0.25, 6, 4], [252, 74, 0.4, 5, 4], [-300, -10, 0.1, 4, 3]] as const) {
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        if (rng() < 0.12 || rng() > 0.45 + scale * 0.55) continue;
        const lx = (i - nx / 2) * 8.6 + (rng() - 0.5) * 2;
        const lz = (j - nz / 2) * 8.2 + (rng() - 0.5) * 2;
        add(cx + lx * Math.cos(turn) + lz * Math.sin(turn), cz - lx * Math.sin(turn) + lz * Math.cos(turn), 0.66, 4);
      }
    }
  }
  for (let i = 0; i < 90 * scale; i++) add(...besideWadi(rng, 21), 0.78, 6);
  for (let i = 0; i < 120 * scale; i++) {
    const a = rng() * Math.PI * 2;
    const r = 240 + rng() * 620;
    add(Math.cos(a) * r, Math.sin(a) * r, 0.7, 9);
  }
  return out;
}

/** Low desert shrubs on the plain and lower slopes, thicker along the wadi. */
export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(31337);
  const out: Placement[] = [];
  const n = Math.round(1500 * scale);
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    let x: number;
    let z: number;
    if (i % 4 === 0) [x, z] = besideWadi(rng, 14);
    else {
      const a = rng() * Math.PI * 2;
      const r = 60 + Math.pow(rng(), 0.8) * 1300;
      [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    }
    if (!plantable(x, z, 1.5)) continue;
    out.push({ x, z, scale: 0.55 + rng() * 0.9, rot: rng() * Math.PI * 2 });
  }
  return out;
}

/** Clumps of tall dry grass. */
export function tuftPlacements(scale: number): Placement[] {
  const rng = createRng(4099);
  const out: Placement[] = [];
  const n = Math.round(1700 * scale);
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 80 + Math.pow(rng(), 0.9) * 620;
    const [x, z] = i % 5 === 0 ? besideWadi(rng, 15) : [Math.cos(a) * r, Math.sin(a) * r];
    if (!plantable(x, z, 0.8)) continue;
    out.push({ x, z, scale: 0.6 + rng() * 0.7, rot: rng() * Math.PI * 2 });
  }
  return out;
}

/** Reeds where water still stands under the shingle of the wadi. */
export function reedPlacements(scale: number): Placement[] {
  const rng = createRng(87);
  const out: Placement[] = [];
  for (const u of [430, 520, 640, 790, 1010]) {
    for (let i = 0; i < 20 * scale; i++) {
      const p = pointOnPolyline(WADI, u + (rng() - 0.5) * 34);
      const off = (rng() < 0.5 ? -1 : 1) * (3 + rng() * 6);
      out.push({ x: p.x - p.tz * off, z: p.z + p.tx * off, scale: 0.7 + rng() * 0.5, rot: rng() * Math.PI * 2 });
    }
  }
  return out;
}

/** Boulders on the hills and along the ridge. */
export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(5150);
  const out: Placement[] = [];
  const n = Math.round(800 * scale);
  for (let i = 0; i < n * 4 && out.length < n; i++) {
    if (i % 5 === 0) {
      // Stones that floods have rolled down the wadi.
      const [wx, wz] = besideWadi(rng, 8);
      if (townDistance(wx, wz) > 5) out.push({ x: wx, z: wz, scale: 0.25 + rng() * rng() * 1.5, rot: rng() * Math.PI * 2 });
      continue;
    }
    const a = rng() * Math.PI * 2;
    const r = 320 + rng() * 1250;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const h = terrainHeight(x, z);
    if (h < 14 && rng() < 0.8) continue;
    if (closestOnPolyline(DEPARTURE_ROUTE, x, z).d < 6) continue;
    out.push({ x, z, scale: 0.6 + rng() * rng() * 4.5, rot: rng() * Math.PI * 2 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ground map (streets, fields and paving painted onto the terrain)
// ---------------------------------------------------------------------------

/** World rectangle covered by the ground map texture. */
export const GROUND_MAP = { minX: -420, minZ: -620, size: 1340 } as const;

// ---------------------------------------------------------------------------
// Picking helpers
// ---------------------------------------------------------------------------

/** Rough semantic label of a ground point (used by the picker). */
export function groundKind(x: number, z: number): 'square' | 'streets' | 'gate' | 'fields' | 'route' | 'pass' | 'road' | 'township' | 'landscape' {
  if (Math.hypot(x - LOCATIONS.pass.x, z - LOCATIONS.pass.z) < 90) return 'pass';
  if (Math.hypot(x - LOCATIONS.eastGate.x, z - LOCATIONS.eastGate.z) < 16 || Math.hypot(x - LOCATIONS.westGate.x, z - LOCATIONS.westGate.z) < 16) {
    return 'gate';
  }
  if (squareDistance(x, z) < 1) return 'square';
  if (townDistance(x, z) < 0) {
    if (streetClearance(x, z).clearance < 0.5) return 'streets';
    return 'township';
  }
  if (inField(x, z)) return 'fields';
  const route = closestOnPolyline(DEPARTURE_ROUTE, x, z);
  if (route.d < 10 && route.u > ROUTE_GATE_U) return 'route';
  if (closestOnPolyline(WEST_ROAD, x, z).d < 8) return 'road';
  return 'landscape';
}
