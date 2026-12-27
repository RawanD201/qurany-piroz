/**
 * The layout of the world: terrain, streets, the settlement's buildings, the
 * walls and gates, the columned hall, the monuments on high places, the
 * stronghold, the oasis and the dunes. Pure functions and data, no three.js,
 * so it can be unit-tested and shared by rendering, collision and picking.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. The Quran mentions that ʿĀd
 * built "on every high place a monument" and sought "strongholds" (26:128–129),
 * that they had "gardens and watersprings" (26:134), and that Hud warned them
 * "among the wind-curved sandhills" (46:21). It does not describe the
 * settlement's plan, size, architecture or location.
 *
 * Coordinates: metres, +y up. The settlement's centre is at (0, 0).
 * North is -z, east is +x. Camera yaw 0 looks north (-z); positive yaw turns left.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.65;
/** Approximate ground height of the settlement's terrace. */
export const PLATEAU_Y = 6;
/** Radius of the city wall's centre line. */
export const WALL_RADIUS = 232;
/** Radius inside which houses are placed. */
export const CITY_RADIUS = 214;
/** Player may walk inside this radius. */
export const WALK_RADIUS = 1700;

export type XZ = [number, number];

/**
 * Direction the wind blows TOWARDS (unit vector in x/z): from the west-south-west
 * towards the east-north-east. The direction is an artistic choice; the Quran says
 * only that the cloud came "toward their valleys" (46:24).
 */
export const WIND_DIR: XZ = (() => {
  const l = Math.hypot(1, -0.28);
  return [1 / l, -0.28 / l];
})();

/** Along-wind coordinate (metres downwind of the settlement's centre). */
export const windAlong = (x: number, z: number): number => x * WIND_DIR[0] + z * WIND_DIR[1];
/** Across-wind coordinate. */
export const windAcross = (x: number, z: number): number => -x * WIND_DIR[1] + z * WIND_DIR[0];

/** The open plaza at the centre (axis-aligned rectangle). */
export const PLAZA = { x: 0, z: 14, hw: 38, hd: 28 } as const;
/** The columned hall's raised platform north of the plaza (axis-aligned). */
export const HALL = { x: 0, z: -46, hw: 27, hd: 19, height: 1.8 } as const;
export const HALL_COLUMN = { radius: 0.85, height: 14.5 } as const;

export const LOCATIONS = {
  plaza: { x: PLAZA.x, z: PLAZA.z },
  hall: { x: HALL.x, z: HALL.z },
  westGate: { x: -WALL_RADIUS, z: 0 },
  eastGate: { x: WALL_RADIUS, z: 0 },
  northGate: { x: 0, z: -WALL_RADIUS },
  southGate: { x: 0, z: WALL_RADIUS },
  /** The stronghold on its rocky hill north-east of the settlement (reconstruction of 26:129). */
  stronghold: { x: 560, z: -300 },
  /** A cistern by the oasis (one meaning commentators give for masāniʿ in 26:129). */
  cistern: { x: 196, z: 318 },
  /** Centre of the oasis gardens. */
  oasis: { x: 170, z: 440 },
  herd: { x: -110, z: 420 },
  /** A place among the dunes west of the settlement. */
  dunes: { x: -760, z: 190 },
} as const;

// ---------------------------------------------------------------------------
// Polylines (streets, roads, the wadi)
// ---------------------------------------------------------------------------

export type StreetKind = 'avenue' | 'street' | 'lane' | 'road';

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

function ringPoints(radius: number, n: number): XZ[] {
  const pts: XZ[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
  }
  return pts;
}

/** Clips a straight E–W or N–S street to the city, with a slight wobble. */
function cityLine(id: string, kind: StreetKind, width: number, horizontal: boolean, at: number, seed: number): Polyline {
  const rng = createRng(seed);
  const reach = Math.sqrt(Math.max(0, (CITY_RADIUS - 6) ** 2 - at * at));
  const pts: XZ[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const t = -reach + (2 * reach * i) / n;
    const wob = i === 0 || i === n ? 0 : (rng() - 0.5) * 3;
    pts.push(horizontal ? [t, at + wob] : [at + wob, t]);
  }
  return polyline(id, kind, width, pts);
}

/** The main avenue runs from the west gate through the plaza to the east gate. */
export const AVENUE_EW = polyline('avenue-ew', 'avenue', 9, [
  [-WALL_RADIUS - 8, 0],
  [-150, 1],
  [-80, -1],
  [-PLAZA.hw, 0],
  [PLAZA.hw, 0],
  [80, 1],
  [150, -1],
  [WALL_RADIUS + 8, 0],
]);

/** From the plaza to the south gate and the road to the oasis. */
export const AVENUE_S = polyline('avenue-s', 'avenue', 8, [
  [0, PLAZA.z + PLAZA.hd],
  [1, 110],
  [-1, 170],
  [0, WALL_RADIUS + 8],
]);

/** From the north gate to the back of the columned hall. */
export const AVENUE_N = polyline('avenue-n', 'avenue', 8, [
  [0, -WALL_RADIUS - 8],
  [1, -160],
  [0, HALL.z - HALL.hd - 6],
]);

export const STREETS: readonly Polyline[] = [
  AVENUE_EW,
  AVENUE_S,
  AVENUE_N,
  // Lanes either side of the hall, linking the plaza with the north avenue.
  polyline('hall-w', 'street', 6, [[-HALL.hw - 6, PLAZA.z - PLAZA.hd], [-HALL.hw - 6, HALL.z - HALL.hd - 6], [0, HALL.z - HALL.hd - 6]]),
  polyline('hall-e', 'street', 6, [[HALL.hw + 6, PLAZA.z - PLAZA.hd], [HALL.hw + 6, HALL.z - HALL.hd - 6], [0, HALL.z - HALL.hd - 6]]),
  cityLine('ew-n1', 'street', 5.5, true, -112, 11),
  cityLine('ew-n2', 'street', 5, true, -168, 12),
  cityLine('ew-s1', 'street', 5.5, true, 96, 13),
  cityLine('ew-s2', 'street', 5, true, 160, 14),
  cityLine('ns-w1', 'street', 5.5, false, -82, 15),
  cityLine('ns-w2', 'street', 5, false, -150, 16),
  cityLine('ns-e1', 'street', 5.5, false, 82, 17),
  cityLine('ns-e2', 'street', 5, false, 150, 18),
  polyline('ring', 'lane', 5, ringPoints(WALL_RADIUS - 14, 48)),
];

/** Roads beyond the walls (reconstruction). */
export const ROADS: readonly Polyline[] = [
  // The caravan track westward into the dunes.
  polyline('west-road', 'road', 6, [[-WALL_RADIUS - 8, 0], [-330, 8], [-480, 40], [-700, 96], [-980, 150], [-1400, 210], [-2200, 300]]),
  // Down to the oasis and the cistern.
  polyline('south-road', 'road', 5.5, [[0, WALL_RADIUS + 8], [8, 290], [60, 350], [140, 400], [230, 450]]),
  // Up to the stronghold.
  polyline('east-road', 'road', 5, [[WALL_RADIUS + 8, 0], [320, -30], [410, -120], [480, -220], [LOCATIONS.stronghold.x - 30, LOCATIONS.stronghold.z + 40]]),
  // North towards the hills.
  polyline('north-road', 'road', 4.5, [[0, -WALL_RADIUS - 8], [-10, -330], [-40, -470], [-60, -640]]),
];

export const ALL_PATHS: readonly Polyline[] = [...STREETS, ...ROADS];

/**
 * The dry riverbed (wadi) that feeds the oasis: from the north-eastern hills,
 * past the stronghold, around the settlement's terrace and out to the south-west.
 */
export const WADI = polyline('wadi', 'road', 46, [
  [1500, -820],
  [900, -460],
  [700, -150],
  [470, 60],
  [330, 260],
  [150, 470],
  [-150, 640],
  [-700, 880],
  [-1500, 1150],
  [-2600, 1400],
]);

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
// High places: knolls with monuments (26:128), the stronghold's hill
// ---------------------------------------------------------------------------

export interface Knoll {
  x: number;
  z: number;
  /** Height added at the centre (m). */
  h: number;
  radius: number;
}

/** Positions of the monuments "on every high place" (26:128) in this reconstruction. */
export const HIGH_PLACES: readonly Knoll[] = [
  { x: -430, z: -620, h: 44, radius: 150 },
  { x: 40, z: -760, h: 52, radius: 170 },
  { x: 470, z: -720, h: 48, radius: 160 },
  { x: 930, z: -150, h: 50, radius: 170 },
  { x: 860, z: 440, h: 38, radius: 150 },
  { x: -380, z: 700, h: 30, radius: 130 },
];

const STRONGHOLD_HILL: Knoll = { x: LOCATIONS.stronghold.x, z: LOCATIONS.stronghold.z, h: 40, radius: 165 };

/** 0..1: how far (x, z) is up one of the rocky hills (high places and the stronghold's hill). */
export function hillMask(x: number, z: number): number {
  let m = 0;
  for (const k of [...HIGH_PLACES, STRONGHOLD_HILL]) {
    const d = Math.hypot(x - k.x, z - k.z) / k.radius;
    if (d < 1) m = Math.max(m, 1 - d);
  }
  return m;
}

/** A rocky hill with a flat-ish top (so a structure can stand on it) and broken, ridged slopes. */
function knoll(k: Knoll, x: number, z: number): number {
  const d = Math.hypot(x - k.x, z - k.z) / k.radius;
  if (d >= 1) return 0;
  const ang = Math.atan2(z - k.z, x - k.x);
  // Irregular outline and a steeper upper slope.
  const rim = 0.82 + 0.18 * Math.sin(ang * 3 + k.x * 0.01) * Math.cos(ang * 5 + k.z * 0.013);
  const dd = d / rim;
  if (dd >= 1) return 0;
  // A broad flat top, a steep scarp, then a long apron of scree.
  const scarp = 1 - smoothstep(0.24, 0.55, dd);
  const apron = 1 - smoothstep(0.45, 1, dd);
  const body = 0.72 * scarp + 0.28 * apron * apron;
  const rocks = ridged2(x / 38 + k.x * 0.001, z / 38, 3, 77) * smoothstep(0.2, 0.4, dd) * (1 - smoothstep(0.8, 1, dd));
  return k.h * body + rocks * k.h * 0.3;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** Asymmetric dune profile across one wavelength: a long windward slope, a steep slip face. */
function duneProfile(u: number): number {
  const crest = 0.72;
  if (u < crest) {
    const a = u / crest;
    return a * a * (3 - 2 * a);
  }
  const b = (u - crest) / (1 - crest);
  return 1 - b * b * (3 - 2 * b);
}

/** 0..1: how much of the dune field is at (x, z) (west and south-west, beyond the oasis). */
export function duneMask(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r < 380) return 0;
  const dirX = x / r;
  const dirZ = z / r;
  // Centred on the west-south-west, where the wind comes from.
  const facing = dirX * -0.93 + dirZ * 0.37;
  const sector = smoothstep(0.05, 0.55, facing);
  const wadiClear = smoothstep(60, 160, closestOnPolyline(WADI, x, z).d);
  return sector * smoothstep(380, 640, r) * wadiClear * (1 - smoothstep(3800, 5200, r));
}

/** Wind-curved sand ridges (46:21 "among the wind-curved sandhills"): transverse dunes broken into crescents. */
export function duneHeight(x: number, z: number): number {
  const m = duneMask(x, z);
  if (m <= 0) return 0;
  const s = windAlong(x, z);
  const l = windAcross(x, z);
  const wav = 150;
  const sinu = 42 * Math.sin(l / 190 + fbm2(l / 600, s / 600, 2, 71) * 3) + 18 * Math.sin(l / 61 + 1.3);
  const u0 = (s + sinu) / wav;
  const u = u0 - Math.floor(u0);
  const amp = (8 + 16 * fbm2(l / 420 + 3.1, s / 520, 3, 73)) * (0.25 + 0.75 * smoothstep(0.28, 0.62, fbm2(l / 260 + 5.2, Math.floor(u0) * 0.37, 2, 79)));
  const ripple = (fbm2(x / 38, z / 38, 2, 83) - 0.5) * 1.4;
  return m * (duneProfile(u) * amp + ripple + 3);
}

/** Natural terrain before the settlement's terrace and roads are applied. */
export function baseTerrain(x: number, z: number): number {
  const r = Math.hypot(x, z);
  // Broad desert floor, gently undulating, rising slowly towards the north and east.
  let h = (fbm2(x / 1100 + 7.3, z / 1100 - 2.1, 4, 11) - 0.5) * 12 + (fbm2(x / 260, z / 260, 3, 5) - 0.5) * 3 + (x - z) * 0.0045;
  // Hills and ridges to the north and east; the west and south-west stay open (the dune sea).
  const ang = Math.atan2(-z, x); // 0 east, PI/2 north
  const northEast = smoothstep(-0.6, 0.6, Math.sin(ang) * 0.8 + Math.cos(ang) * 0.6);
  const ring = smoothstep(560, 1100, r) * northEast;
  h += ring * (ridged2(x / 620 + 3.1, z / 620 + 8.7, 5, 21) * 120 + (fbm2(x / 300, z / 300, 4, 31) - 0.5) * 26);
  // Knolls for the high places and the stronghold.
  for (const k of HIGH_PLACES) h += knoll(k, x, z);
  h += knoll(STRONGHOLD_HILL, x, z);
  // The wadi: a shallow, flat-floored channel.
  const w = closestOnPolyline(WADI, x, z);
  if (w.d < 260) {
    const cut = 1 - smoothstep(18, 150, w.d);
    h -= cut * 7;
  }
  // Dunes.
  h += duneHeight(x, z);
  // Far mountains, lower in the west.
  const west = Math.max(0, -Math.cos(ang));
  h += smoothstep(2600, 6000, r) * (ridged2(x / 1900, z / 1900, 5, 51) * 560 + 70) * (1 - 0.75 * west);
  return h;
}

/** Ground height of the settlement's terrace. */
function terraceHeight(x: number, z: number): number {
  return PLATEAU_Y + (fbm2(x / 70, z / 70, 2, 61) - 0.5) * 0.9;
}

/**
 * Analytic ground height of the world before the storm (without the hall's
 * platform, which is added by groundExtra). The rendered terrain is built
 * from this; collision samples the rendered grid so the walker follows what
 * is drawn.
 */
export function terrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  let h = baseTerrain(x, z);
  h = lerp(terraceHeight(x, z), h, smoothstep(262, 380, r));
  // The road to the stronghold is graded up the hill.
  if (x > 220 && x < 600 && z < 60 && z > -380) {
    const hit = closestOnPolyline(ROADS[2], x, z);
    const k = 1 - smoothstep(4, 40, hit.d);
    if (k > 0) {
      const t = hit.u / ROADS[2].length;
      const target = lerp(PLATEAU_Y, baseTerrain(LOCATIONS.stronghold.x - 30, LOCATIONS.stronghold.z + 40), smoothstep(0, 1, t));
      h = lerp(h, Math.min(h, target + 0.5), k);
    }
  }
  return h;
}

/** Raised floors that are not part of the terrain mesh (the hall's platform). */
export function platformHeight(x: number, z: number): number {
  if (Math.abs(x - HALL.x) < HALL.hw && Math.abs(z - HALL.z) < HALL.hd) return HALL.height;
  return 0;
}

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

/**
 * tower: a multi-storey mud-brick tower house; compound: a walled courtyard
 * with rooms; house: a low dwelling; palace: a large, tall house by the plaza.
 */
export type BuildingKind = 'tower' | 'compound' | 'house' | 'palace';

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
  /** Number of storeys of the main block. */
  storeys: number;
  storeyH: number;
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

function cornerHeight(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>): number {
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
export function compoundWalls(w: number, d: number, h: number, t: number, side: number, offset: number, door: number): Block[] {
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

/** A room block along the inside of compound side `side`. */
function roomAlong(side: number, w: number, d: number, t: number, depth: number, h: number, skip = 0): Block {
  const horiz = side === 0 || side === 2;
  const along = (horiz ? w : d) - 2 * t - 2 * skip;
  const sign = side === 1 || side === 2 ? 1 : -1;
  if (horiz) return { lx: 0, lz: sign * (d / 2 - t - depth / 2), w: along, d: depth, h };
  return { lx: sign * (w / 2 - t - depth / 2), lz: 0, w: depth, d: along, h };
}

/** True if (x, z) is in the plaza, around the hall or at a gate (kept free of buildings). */
function reserved(x: number, z: number, m: number): boolean {
  if (Math.abs(x - PLAZA.x) < PLAZA.hw + m && Math.abs(z - PLAZA.z) < PLAZA.hd + m) return true;
  if (Math.abs(x - HALL.x) < HALL.hw + 6 + m && Math.abs(z - HALL.z) < HALL.hd + 6 + m) return true;
  for (const g of [LOCATIONS.westGate, LOCATIONS.eastGate, LOCATIONS.northGate, LOCATIONS.southGate]) {
    if (Math.hypot(x - g.x, z - g.z) < 26 + m) return true;
  }
  return false;
}

/** True if a footprint stays clear of streets, the plaza, the hall and the gates. */
function footprintClear(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>, margin: number): boolean {
  for (const fx of [-0.5, 0, 0.5]) {
    for (const fz of [-0.5, 0, 0.5]) {
      const [x, z] = toWorld(b, fx * b.w, fz * b.d);
      if (Math.hypot(x, z) > CITY_RADIUS) return false;
      if (reserved(x, z, 1)) return false;
      if (streetClearance(x, z).clearance < margin) return false;
    }
  }
  return true;
}

let buildingCache: Building[] | null = null;

/** Large tower houses facing the plaza (reconstruction). */
const PALACES: Array<{ x: number; z: number; w: number; d: number; storeys: number }> = [
  { x: -60, z: -24, w: 17, d: 15, storeys: 8 },
  { x: 60, z: -24, w: 17, d: 15, storeys: 8 },
  { x: -58, z: 62, w: 18, d: 14, storeys: 7 },
  { x: 58, z: 62, w: 18, d: 14, storeys: 7 },
];

/**
 * Deterministically generates the settlement's buildings: tower houses of
 * several storeys, courtyard compounds and lower houses, aligned with the
 * nearest street and separated by narrow alleys; taller towards the centre.
 */
export function buildings(): readonly Building[] {
  if (buildingCache) return buildingCache;
  const rng = createRng(20261009);
  const out: Building[] = [];
  const obbs: OBB[] = [];
  let id = 0;
  for (const p of PALACES) {
    const b: Building = {
      id: id++, kind: 'palace', x: p.x, z: p.z, rot: 0, w: p.w, d: p.d, baseY: 0, storeys: p.storeys, storeyH: 3.4,
      rooms: [{ lx: 0, lz: 0, w: p.w, d: p.d, h: p.storeys * 3.4 }], walls: [],
      doorSide: Math.abs(p.z - PLAZA.z) > 30 && p.z < PLAZA.z ? 2 : 0, doorOffset: 0, seed: rng(),
    };
    // Doors face the plaza.
    b.doorSide = p.z < PLAZA.z ? 2 : 0;
    b.baseY = cornerHeight(b) - 0.3;
    out.push(b);
    obbs.push({ x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, rot: 0 });
  }
  const cands: XZ[] = [];
  const step = 12.5;
  for (let gx = -CITY_RADIUS; gx <= CITY_RADIUS; gx += step) {
    for (let gz = -CITY_RADIUS; gz <= CITY_RADIUS; gz += step) {
      const x = gx + (rng() - 0.5) * step * 0.6;
      const z = gz + (rng() - 0.5) * step * 0.6;
      if (Math.hypot(x, z) < CITY_RADIUS - 4) cands.push([x, z]);
    }
  }
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  for (const [x, z] of cands) {
    const near = streetClearance(x, z);
    if (near.clearance < 2.5) continue;
    const rot = -Math.atan2(near.hit.tz, near.hit.tx);
    const r = Math.hypot(x, z);
    const central = 1 - smoothstep(60, CITY_RADIUS, r);
    const roll = rng();
    const kind: BuildingKind = roll < 0.18 + 0.1 * (1 - central) ? 'compound' : roll < 0.3 + 0.2 * (1 - central) ? 'house' : 'tower';
    const sizes: Array<[number, number]> =
      kind === 'compound'
        ? [
            [15 + rng() * 5, 13 + rng() * 5],
            [12, 11],
          ]
        : kind === 'house'
          ? [
              [7 + rng() * 3, 6 + rng() * 3],
              [6, 5.5],
            ]
          : [
              [8 + rng() * 3.5, 7.5 + rng() * 3.5],
              [7, 6.5],
            ];
    for (const [w, d] of sizes) {
      const cand = { x, z, rot, w, d };
      if (!footprintClear(cand, 0.8)) continue;
      const obb: OBB = { x, z, hw: w / 2, hd: d / 2, rot };
      if (obbs.some((o) => obbOverlap(o, obb, kind === 'compound' ? 2 : 1.6))) continue;
      const [lx, lz] = toLocal(cand, near.hit.x, near.hit.z);
      const doorSide = (Math.abs(lx) / w > Math.abs(lz) / d ? (lx > 0 ? 1 : 3) : lz > 0 ? 2 : 0) as Building['doorSide'];
      const sideLen = doorSide === 0 || doorSide === 2 ? w : d;
      const doorOffset = (rng() - 0.5) * Math.max(0, sideLen - 3.2) * 0.5;
      const storeyH = 3.2 + rng() * 0.3;
      const storeys =
        kind === 'tower' ? Math.max(3, Math.min(7, Math.round(3 + central * 3 + (rng() - 0.3) * 2.4))) : kind === 'house' ? 1 + (rng() < 0.4 ? 1 : 0) : 2;
      const b: Building = {
        id: id++, kind, x, z, rot, w, d, baseY: 0, storeys, storeyH, rooms: [], walls: [], doorSide, doorOffset, seed: rng(),
      };
      if (kind === 'compound') {
        const t = 0.7;
        const wallH = 3.6 + rng() * 0.8;
        b.walls = compoundWalls(w, d, wallH, t, doorSide, doorOffset, 2);
        const back = (doorSide + 2) % 4;
        const depth = 4.4 + rng() * 1.2;
        b.rooms.push(roomAlong(back, w, d, t, depth, storeys * storeyH));
        if (rng() < 0.6) {
          const side = (doorSide + (rng() < 0.5 ? 1 : 3)) % 4;
          b.rooms.push(roomAlong(side, w, d, t, 3.6 + rng(), storeyH, depth));
        }
      } else {
        b.rooms.push({ lx: 0, lz: 0, w, d, h: storeys * storeyH });
      }
      b.baseY = cornerHeight(b) - 0.3;
      out.push(b);
      obbs.push(obb);
      break;
    }
  }
  buildingCache = out;
  return out;
}

/** Height of a building's main block (top of the roof, without the parapet). */
export function buildingHeight(b: Building): number {
  return Math.max(...b.rooms.map((r) => r.h), ...b.walls.map((w) => w.h), 3);
}

// ---------------------------------------------------------------------------
// City wall, gates and towers
// ---------------------------------------------------------------------------

export interface WallSegment {
  x: number;
  z: number;
  rot: number;
  length: number;
  thickness: number;
  height: number;
  /** Angle around the city (radians, 0 = east, counter-clockwise seen from above). */
  angle: number;
}

export interface WallTower {
  x: number;
  z: number;
  rot: number;
  size: number;
  height: number;
  gate: boolean;
}

export const WALL = { thickness: 3.2, height: 9.5, gateHalf: 6, towerSize: 6.8, towerHeight: 13.5, gateTowerSize: 9, gateTowerHeight: 17 } as const;

/** Angles of the four gates. */
export const GATE_ANGLES: readonly number[] = [Math.PI, 0, Math.PI / 2, -Math.PI / 2];

let wallCache: { segments: WallSegment[]; towers: WallTower[] } | null = null;

/** The city wall (reconstruction): segments, flanking towers and gate towers. */
export function cityWall(): { segments: WallSegment[]; towers: WallTower[] } {
  if (wallCache) return wallCache;
  const n = 80;
  const segments: WallSegment[] = [];
  const towers: WallTower[] = [];
  const pt = (a: number): XZ => [Math.cos(a) * WALL_RADIUS, -Math.sin(a) * WALL_RADIUS];
  const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const halfA = (WALL.gateHalf + WALL.gateTowerSize / 2) / WALL_RADIUS;
  for (let i = 0; i < n; i++) {
    let a0 = (i / n) * Math.PI * 2;
    let a1 = ((i + 1) / n) * Math.PI * 2;
    let skip = false;
    for (const g of GATE_ANGLES) {
      const in0 = angDist(a0, g) < halfA;
      const in1 = angDist(a1, g) < halfA;
      if (in0 && in1) skip = true;
      else if (in0) a0 = g + halfA;
      else if (in1) a1 = g - halfA;
    }
    if (skip || a1 <= a0) continue;
    const [x0, z0] = pt(a0);
    const [x1, z1] = pt(a1);
    const length = Math.hypot(x1 - x0, z1 - z0) + 0.5;
    const mid = (a0 + a1) / 2;
    segments.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: -Math.atan2(z1 - z0, x1 - x0), length, thickness: WALL.thickness, height: WALL.height, angle: mid });
    if (i % 2 === 0 && GATE_ANGLES.every((g) => angDist(a0, g) > halfA + 0.03)) {
      const [tx, tz] = pt(a0);
      towers.push({ x: tx, z: tz, rot: a0, size: WALL.towerSize, height: WALL.towerHeight, gate: false });
    }
  }
  for (const g of GATE_ANGLES) {
    for (const sgn of [-1, 1]) {
      const a = g + (sgn * (WALL.gateHalf + WALL.gateTowerSize / 2)) / WALL_RADIUS;
      const [x, z] = pt(a);
      towers.push({ x, z, rot: g, size: WALL.gateTowerSize, height: WALL.gateTowerHeight, gate: true });
    }
  }
  wallCache = { segments, towers };
  return wallCache;
}

// ---------------------------------------------------------------------------
// The columned hall
// ---------------------------------------------------------------------------

export interface Column {
  x: number;
  z: number;
  /** Row (0 = front, facing the plaza) and index along the row. */
  row: number;
  index: number;
}

/** Rows of tall columns on the hall's platform (reconstruction; see 89:7 in the info panel). */
export function hallColumns(): Column[] {
  const out: Column[] = [];
  const cols = 10;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < cols; i++) {
      out.push({ x: HALL.x - 22.5 + i * 5, z: HALL.z + HALL.hd - 4 - r * 7.6, row: r, index: i });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Monuments, the stronghold and the cistern
// ---------------------------------------------------------------------------

export interface Monument {
  x: number;
  z: number;
  baseY: number;
  size: number;
  height: number;
  rot: number;
}

let monumentCache: Monument[] | null = null;

/** A tall tower on each high place (26:128 "on every high place a monument"). Form is reconstruction. */
export function monuments(): readonly Monument[] {
  if (monumentCache) return monumentCache;
  const rng = createRng(128);
  monumentCache = HIGH_PLACES.map((k) => {
    const size = 7 + rng() * 2.5;
    return { x: k.x, z: k.z, baseY: terrainHeight(k.x, k.z) - 0.5, size, height: 30 + rng() * 10, rot: rng() * Math.PI };
  });
  return monumentCache;
}

export interface Stronghold {
  x: number;
  z: number;
  baseY: number;
  rot: number;
  w: number;
  d: number;
  wallH: number;
  keep: { lx: number; lz: number; size: number; h: number };
  towers: Array<{ lx: number; lz: number; size: number; h: number }>;
}

/** The stronghold on its hill (26:129 "strongholds"). Form is reconstruction. */
export function stronghold(): Stronghold {
  const { x, z } = LOCATIONS.stronghold;
  const w = 66;
  const d = 50;
  const rot = 0.35;
  const base = Math.min(...[[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [0, 0]].map(([lx, lz]) => {
    const [wx, wz] = toWorld({ x, z, rot }, lx, lz);
    return terrainHeight(wx, wz);
  }));
  return {
    x, z, baseY: base - 0.6, rot, w, d, wallH: 12,
    keep: { lx: 6, lz: -4, size: 15, h: 28 },
    towers: [
      { lx: -w / 2, lz: -d / 2, size: 8, h: 17 },
      { lx: w / 2, lz: -d / 2, size: 8, h: 17 },
      { lx: w / 2, lz: d / 2, size: 8, h: 17 },
      { lx: -w / 2, lz: d / 2, size: 8, h: 17 },
    ],
  };
}

export const CISTERN = { x: LOCATIONS.cistern.x, z: LOCATIONS.cistern.z, w: 40, d: 26, depth: 3.2, rot: -0.55 } as const;

// ---------------------------------------------------------------------------
// The oasis: springs, fields, palms; the herd; scattered scenery
// ---------------------------------------------------------------------------

/** Spring-fed pools in the oasis (26:134 "gardens and watersprings"; their form is reconstruction). */
export const SPRINGS: ReadonlyArray<{ x: number; z: number; r: number }> = [
  { x: 120, z: 430, r: 9 },
  { x: 268, z: 486, r: 7 },
  { x: 44, z: 528, r: 8 },
];

export interface Field {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
}

/** 0..1 how much of the oasis is at (x, z). */
export function oasisMask(x: number, z: number): number {
  const w = closestOnPolyline(WADI, x, z);
  const along = w.u;
  // The oasis spans part of the wadi south and south-east of the settlement.
  const span = smoothstep(1460, 1600, along) * (1 - smoothstep(2250, 2420, along));
  return span * (1 - smoothstep(70, 190, w.d)) * smoothstep(250, 290, Math.hypot(x, z));
}

let fieldCache: Field[] | null = null;

/** Cultivated plots among the palms (reconstruction). */
export function fields(): readonly Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(4242);
  const out: Field[] = [];
  let tries = 0;
  while (out.length < 16 && tries++ < 1500) {
    const x = -60 + rng() * 420;
    const z = 300 + rng() * 300;
    if (oasisMask(x, z) < 0.6) continue;
    const w = 22 + rng() * 22;
    const d = 16 + rng() * 14;
    const rot = -0.7 + (rng() - 0.5) * 0.3;
    const f: Field = { x, z, w, d, rot };
    const o: OBB = { x, z, hw: w / 2, hd: d / 2, rot };
    if (out.some((e) => obbOverlap(o, { x: e.x, z: e.z, hw: e.w / 2, hd: e.d / 2, rot: e.rot }, 6))) continue;
    if (SPRINGS.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + Math.max(w, d) / 2 + 4)) continue;
    if (Math.hypot(x - CISTERN.x, z - CISTERN.z) < 40) continue;
    if (ROADS.some((p) => closestOnPolyline(p, x, z).d < Math.max(w, d) / 2 + 4)) continue;
    out.push(f);
  }
  fieldCache = out;
  return out;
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

/** Date palms: a large grove in the oasis, and some in the settlement's courtyards and the plaza. */
export function palmPlacements(scale: number): Placement[] {
  const rng = createRng(909);
  const out: Placement[] = [];
  const grove = Math.round(300 * scale);
  for (let i = 0; i < grove * 10 && out.length < grove; i++) {
    const x = -260 + rng() * 760;
    const z = 240 + rng() * 520;
    if (rng() > oasisMask(x, z)) continue;
    if (inField(x, z, 2)) continue;
    if (SPRINGS.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 2)) continue;
    if (Math.hypot(x - CISTERN.x, z - CISTERN.z) < 26) continue;
    if (ROADS.some((p) => closestOnPolyline(p, x, z).d < p.width / 2 + 2)) continue;
    out.push({ x, z, scale: 0.8 + rng() * 0.45, rot: rng() * Math.PI * 2 });
  }
  // Palms around the plaza.
  for (const [x, z] of [
    [-33, -9], [33, -9], [-33, 37], [33, 37], [-12, 39], [12, 39],
  ] as XZ[]) out.push({ x, z, scale: 0.85 + rng() * 0.2, rot: rng() * 6.28 });
  // A few in courtyards.
  for (const b of buildings()) {
    if (b.kind !== 'compound' || rng() > 0.35) continue;
    out.push({ x: b.x, z: b.z, scale: 0.7 + rng() * 0.2, rot: rng() * 6.28 });
  }
  return out;
}

/** Low desert shrubs on the plain and the lower slopes (sparse among the dunes). */
export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(31337);
  const out: Placement[] = [];
  const n = Math.round(900 * scale);
  for (let i = 0; i < n * 4 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = WALL_RADIUS + 14 + Math.pow(rng(), 0.8) * 1300;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (duneMask(x, z) > 0.4 && rng() < 0.85) continue;
    if (inField(x, z, 2)) continue;
    if (r < 800 && ALL_PATHS.some((p) => closestOnPolyline(p, x, z).d < p.width / 2 + 1.5)) continue;
    out.push({ x, z, scale: 0.5 + rng() * 0.9, rot: rng() * Math.PI * 2 });
  }
  return out;
}

/** Boulders on the hills and the high places. */
export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(5150);
  const out: Placement[] = [];
  const n = Math.round(560 * scale);
  for (let i = 0; i < n * 5 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 380 + rng() * 1300;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (duneMask(x, z) > 0.2) continue;
    const h = terrainHeight(x, z);
    if (h < 18 && rng() < 0.85) continue;
    if (monuments().some((m) => Math.hypot(m.x - x, m.z - z) < m.size + 4)) continue;
    if (Math.hypot(x - LOCATIONS.stronghold.x, z - LOCATIONS.stronghold.z) < 50) continue;
    if (ROADS.some((p) => closestOnPolyline(p, x, z).d < 6)) continue;
    out.push({ x, z, scale: 0.6 + rng() * rng() * 4.5, rot: rng() * Math.PI * 2 });
  }
  return out;
}

/** Crop and grass tufts in the fields and around the springs. */
export function tuftPlacements(count: number): Placement[] {
  const rng = createRng(777);
  const out: Placement[] = [];
  const fs = fields();
  if (!fs.length) return out;
  for (let i = 0; i < count * 3 && out.length < count; i++) {
    if (rng() < 0.85) {
      const f = fs[Math.floor(rng() * fs.length)];
      const [x, z] = toWorld(f, (rng() - 0.5) * f.w * 0.94, (rng() - 0.5) * f.d * 0.94);
      out.push({ x, z, scale: 0.7 + rng() * 0.6, rot: rng() * Math.PI * 2 });
    } else {
      const s = SPRINGS[Math.floor(rng() * SPRINGS.length)];
      const a = rng() * Math.PI * 2;
      const r = s.r + 0.5 + rng() * 6;
      out.push({ x: s.x + Math.cos(a) * r, z: s.z + Math.sin(a) * r, scale: 0.6 + rng() * 0.5, rot: rng() * Math.PI * 2 });
    }
  }
  return out;
}

/** Market stalls in the plaza (posts with cloth canopies). */
export function stallPlacements(): Placement[] {
  const rng = createRng(606);
  const out: Placement[] = [];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      if (rng() < 0.2) continue;
      const x = -26 + i * 10.4 + (rng() - 0.5) * 1.5;
      const z = 14 + row * 9 + (rng() - 0.5) * 1.5;
      out.push({ x, z, scale: 0.9 + rng() * 0.25, rot: (rng() - 0.5) * 0.3 });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ground map (streets, paving, fields painted onto the terrain)
// ---------------------------------------------------------------------------

/** World rectangle covered by the ground map texture. */
export const GROUND_MAP = { minX: -420, minZ: -420, size: 1100 } as const;

// ---------------------------------------------------------------------------
// Picking helpers
// ---------------------------------------------------------------------------

export type GroundKind = 'plaza' | 'streets' | 'gate' | 'columnHall' | 'oasis' | 'dunes' | 'stronghold' | 'monuments' | 'herds' | 'settlement' | 'landscape';

/** Rough semantic label of a ground point (used by the picker). */
export function groundKind(x: number, z: number): GroundKind {
  const r = Math.hypot(x, z);
  if (Math.hypot(x - LOCATIONS.stronghold.x, z - LOCATIONS.stronghold.z) < 70) return 'stronghold';
  for (const m of HIGH_PLACES) if (Math.hypot(x - m.x, z - m.z) < 40) return 'monuments';
  for (const g of [LOCATIONS.westGate, LOCATIONS.eastGate, LOCATIONS.northGate, LOCATIONS.southGate]) {
    if (Math.hypot(x - g.x, z - g.z) < 18) return 'gate';
  }
  if (Math.abs(x - HALL.x) < HALL.hw && Math.abs(z - HALL.z) < HALL.hd) return 'columnHall';
  if (Math.abs(x - PLAZA.x) < PLAZA.hw && Math.abs(z - PLAZA.z) < PLAZA.hd) return 'plaza';
  if (r < WALL_RADIUS) {
    if (streetClearance(x, z).clearance < 0.5) return 'streets';
    return 'settlement';
  }
  if (Math.hypot(x - LOCATIONS.herd.x, z - LOCATIONS.herd.z) < 60) return 'herds';
  if (oasisMask(x, z) > 0.35) return 'oasis';
  if (duneMask(x, z) > 0.3) return 'dunes';
  return 'landscape';
}
