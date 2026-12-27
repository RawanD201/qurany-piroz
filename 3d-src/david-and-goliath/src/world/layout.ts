/**
 * The landscape of the experience as pure, deterministic data: terrain height,
 * the river and its ford, the settlement, the two camps, the road and the
 * battlefield. Everything here is an ARTISTIC RECONSTRUCTION — Quran 2:246–251
 * names no place, and no site is claimed.
 *
 * Coordinates: metres, +y up, north is -z, east is +x. The account moves from
 * west to east: the settlement → Talut's camp → the river → the field → Jalut's camp.
 */
import { clamp, clamp01, lerp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.65;

/** Walkable area (the terrain continues far beyond it, hidden by haze). */
export const WALK_BOUNDS = { minX: -1110, maxX: 1060, minZ: -540, maxZ: 540 } as const;

export type XZ = [number, number];

// ---------------------------------------------------------------------------
// Polylines
// ---------------------------------------------------------------------------

export type PathKind = 'street' | 'road' | 'track';

export interface Polyline {
  id: string;
  kind: PathKind;
  width: number;
  pts: XZ[];
  /** Cumulative arc length at each point. */
  cum: number[];
  length: number;
}

export function polyline(id: string, kind: PathKind, width: number, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { id, kind, width, pts, cum, length: cum[cum.length - 1] };
}

export interface PolylineHit {
  d: number;
  u: number;
  x: number;
  z: number;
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

/** Points of a polyline between arc lengths a and b (either direction), offset sideways by `lateral`. */
export function subPath(pl: Polyline, a: number, b: number, lateral = 0, step = 8): XZ[] {
  const out: XZ[] = [];
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / step));
  for (let i = 0; i <= n; i++) {
    const p = pointOnPolyline(pl, a + ((b - a) * i) / n);
    out.push([p.x - p.tz * lateral, p.z + p.tx * lateral]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// The river (flows from north to south, like the Jordan; the Quran names no river)
// ---------------------------------------------------------------------------

/** Water surface height (m). */
export const RIVER_LEVEL = 2.2;
/** Half the river's width (m). */
export const RIVER_HALF = 13;
/** The ford is centred on z = FORD_Z and is shallow over ±FORD_HALF. */
export const FORD_Z = 0;
export const FORD_HALF = 15;
const FLOOD_Y = RIVER_LEVEL + 1.5;

/** x of the river's centre line at z. */
export function riverX(z: number): number {
  return -168 + 20 * Math.sin(z / 170 + 0.45) + 6 * Math.sin(z / 63 + 1.2);
}

/** 1 at the ford's centre, 0 away from it. */
export function fordness(z: number): number {
  return 1 - smoothstep(FORD_HALF - 5, FORD_HALF + 7, Math.abs(z - FORD_Z));
}

/** Depth of water at (x, z) given the ground height there (0 on dry land). */
export function waterDepth(x: number, z: number, ground = terrainHeight(x, z)): number {
  if (Math.abs(x - riverX(z)) > RIVER_HALF + 2) return 0;
  return Math.max(0, RIVER_LEVEL - ground);
}

// ---------------------------------------------------------------------------
// Key locations
// ---------------------------------------------------------------------------

/** The settlement: an oval hill village; houses abut its edge like a wall. */
export const SETTLEMENT = { x: -780, z: 20, a: 112, b: 78 } as const;
export const SETTLEMENT_Y = 26;
/** The open gathering place, by the eastern gate. */
export const GATHERING = { x: -716, z: 26, r: 19 } as const;

export const CAMP = { x: -470, z: 82, w: 96, d: 66 } as const;
export const JALUT_CAMP = { x: 905, z: 36, w: 110, d: 90 } as const;

/** Battlefield lines (x). Talut's company faces east, Jalut's hosts face west. */
export const BATTLE = {
  companyX: 360,
  fieldX: 432,
  victoryX: 520,
  jalutLineX: 652,
  jalutFrontX: 612,
  jalutAdvanceX: 572,
  dawudStartX: 438,
  dawudMeetX: 534,
  z: 0,
} as const;

/** Headings (camera yaw convention: 0 faces north/-z, +π/2 faces west/-x, -π/2 faces east/+x). */
export const FACE = { north: 0, west: Math.PI / 2, south: Math.PI, east: -Math.PI / 2 } as const;

export const LOCATIONS = {
  westGate: { x: SETTLEMENT.x - SETTLEMENT.a, z: SETTLEMENT.z },
  eastGate: { x: SETTLEMENT.x + SETTLEMENT.a, z: SETTLEMENT.z },
  gathering: { x: GATHERING.x, z: GATHERING.z },
  arkRest: { x: GATHERING.x + 9, z: GATHERING.z + 7 },
  fordWest: { x: riverX(FORD_Z) - RIVER_HALF - 6, z: FORD_Z },
  fordEast: { x: riverX(FORD_Z) + RIVER_HALF + 6, z: FORD_Z },
  eastBank: { x: riverX(FORD_Z) + 60, z: FORD_Z },
  midfield: { x: (BATTLE.fieldX + BATTLE.jalutLineX) / 2, z: 0 },
  northRidge: { x: 470, z: -330 },
  westUpland: { x: -1040, z: -60 },
} as const;

// ---------------------------------------------------------------------------
// Roads and tracks
// ---------------------------------------------------------------------------

const FX = riverX(FORD_Z);

/** The road from the settlement's eastern gate past the camp, over the ford and into the field. */
export const ARMY_ROAD = polyline('army-road', 'road', 5.5, [
  [LOCATIONS.eastGate.x, LOCATIONS.eastGate.z],
  [-618, 25],
  [-560, 33],
  [-500, 36],
  [-430, 30],
  [-360, 20],
  [-290, 10],
  [-232, 3],
  [FX - RIVER_HALF - 14, FORD_Z],
  [FX + RIVER_HALF + 14, FORD_Z],
  [-80, -1],
  [0, 3],
  [100, 2],
  [200, 0],
  [BATTLE.companyX + 20, 0],
]);
/** Arc length of the road at the camp, at the ford's west and east ends, and at the field. */
export const ROAD_CAMP_U = ARMY_ROAD.cum[4];
export const ROAD_FORD_W_U = ARMY_ROAD.cum[8];
export const ROAD_FORD_E_U = ARMY_ROAD.cum[9];
export const ROAD_FIELD_U = ARMY_ROAD.length;

export const MAIN_STREET = polyline('main-street', 'street', 4.5, [
  [LOCATIONS.westGate.x, LOCATIONS.westGate.z],
  [-850, 21],
  [-790, 22],
  [GATHERING.x - GATHERING.r + 2, GATHERING.z - 2],
]);

export const WEST_ROAD = polyline('west-road', 'road', 5, [
  [LOCATIONS.westGate.x, LOCATIONS.westGate.z],
  [-960, 30],
  [-1040, 52],
  [-1160, 70],
  [-1500, 96],
]);

/** The track by which the ark arrives (2:248 says only that it "shall come unto you"). */
export const ARK_TRACK = polyline('ark-track', 'track', 3, [
  [-430, -420],
  [-520, -300],
  [-600, -170],
  [-640, -70],
  [-658, 4],
  [LOCATIONS.eastGate.x + 2, LOCATIONS.eastGate.z - 2],
  [GATHERING.x + 14, GATHERING.z + 2],
  [LOCATIONS.arkRest.x, LOCATIONS.arkRest.z],
]);

export const JALUT_ROAD = polyline('jalut-road', 'road', 5, [
  [BATTLE.jalutLineX + 40, 0],
  [780, 10],
  [JALUT_CAMP.x - JALUT_CAMP.w / 2, JALUT_CAMP.z - 8],
  [JALUT_CAMP.x + JALUT_CAMP.w / 2 + 20, JALUT_CAMP.z],
  [1300, 60],
  [1800, 90],
]);

export const ALL_PATHS: readonly Polyline[] = [ARMY_ROAD, MAIN_STREET, WEST_ROAD, ARK_TRACK, JALUT_ROAD];

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

function settlementE(x: number, z: number): number {
  return Math.hypot((x - SETTLEMENT.x) / SETTLEMENT.a, (z - SETTLEMENT.z) / SETTLEMENT.b);
}

/** Valley floor of the battlefield (between the northern and southern ridges). */
function valleyFloor(x: number, z: number): number {
  return 9 + 0.006 * (x - 150) + 1.2 * Math.sin(x / 90) * Math.cos(z / 110);
}

/** Natural ground before the river, settlement and camps are shaped into it. */
export function naturalHeight(x: number, z: number): number {
  let h = 7.5;
  // The land rises towards the western upland where the settlement stands.
  h += 17 * smoothstep(-330, -1000, x);
  h += (fbm2(x / 230, z / 230, 4, 7) - 0.5) * 11;
  // Hills north and south, west of the river.
  const west = 1 - smoothstep(-260, -40, x);
  h += west * (34 * smoothstep(300, 620, Math.abs(z - 20)) * (0.7 + 0.6 * fbm2(x / 260, z / 260, 3, 13)));
  // The battlefield: a broad valley between two ridges, east of the river.
  const east = smoothstep(-90, 140, x);
  const north = smoothstep(170, 430, -z + 26 * Math.sin(x / 150)) * (0.7 + 0.6 * fbm2(x / 300, z / 300, 3, 21));
  const south = smoothstep(190, 440, z + 22 * Math.sin(x / 170 + 1)) * (0.7 + 0.6 * fbm2(x / 280, z / 280, 3, 23));
  h += east * (78 * north + 62 * south);
  // Flatten the valley floor where the armies stand.
  const floor = east * (1 - smoothstep(150, 240, Math.abs(z))) * smoothstep(60, 180, x) * (1 - smoothstep(1000, 1150, x));
  h = lerp(h, valleyFloor(x, z) + (fbm2(x / 70, z / 70, 2, 31) - 0.5) * 1.6, floor * 0.85);
  // Far mountains all around.
  const r = Math.hypot(x * 0.75, z);
  h += smoothstep(1500, 4200, r) * (260 + 420 * ridged2(x / 1400, z / 1400, 4, 41));
  return h;
}

/** Bed of the river relative to the water level (negative = under water) at distance d from the centre line. */
function riverBedHeight(d: number, z: number): number {
  const t = clamp01(d / RIVER_HALF);
  const ford = fordness(z);
  const depth = lerp(2.2, 0.36, ford);
  return RIVER_LEVEL - 0.08 - depth * (1 - t * t);
}

let campYCache: number | null = null;
function campY(): number {
  if (campYCache === null) campYCache = naturalHeight(CAMP.x, CAMP.z);
  return campYCache;
}

/** Final ground height (m) at (x, z). */
export function terrainHeight(x: number, z: number): number {
  let h = naturalHeight(x, z);

  // The settlement's hill: a flat-topped mound.
  const e = settlementE(x, z);
  const plateau = SETTLEMENT_Y + 0.012 * (SETTLEMENT.x - x) + (fbm2(x / 40, z / 40, 2, 51) - 0.5) * 0.5;
  h = lerp(h, plateau, 1 - smoothstep(1.04, 2.3, e));

  // Level ground for the camps.
  const campK = 1 - smoothstep(0.9, 1.5, Math.max(Math.abs(x - CAMP.x) / (CAMP.w / 2 + 30), Math.abs(z - CAMP.z + 14) / (CAMP.d / 2 + 34)));
  if (campK > 0) h = lerp(h, campY() + 0.004 * (CAMP.x - x), campK * 0.8);
  const jcK = 1 - smoothstep(0.9, 1.5, Math.max(Math.abs(x - JALUT_CAMP.x) / (JALUT_CAMP.w / 2 + 25), Math.abs(z - JALUT_CAMP.z) / (JALUT_CAMP.d / 2 + 25)));
  if (jcK > 0) h = lerp(h, valleyFloor(JALUT_CAMP.x, JALUT_CAMP.z) + 1, jcK * 0.85);

  // The river: a floodplain, banks and the channel.
  const rx = riverX(z);
  const d = Math.abs(x - rx);
  if (d < 220) {
    const fp = 1 - smoothstep(55, 200, d);
    h = lerp(h, FLOOD_Y + 0.012 * d + (fbm2(x / 50, z / 50, 2, 61) - 0.5) * 0.8, fp);
    const ford = fordness(z);
    const bankW = lerp(4.5, 26, ford);
    if (d < RIVER_HALF) {
      h = riverBedHeight(d, z);
    } else if (d < RIVER_HALF + bankW) {
      const k = smoothstep(RIVER_HALF, RIVER_HALF + bankW, d);
      h = lerp(RIVER_LEVEL - 0.08, h, k);
    }
  }
  return h;
}

// ---------------------------------------------------------------------------
// Buildings of the settlement (reconstruction of an Iron Age hill village)
// ---------------------------------------------------------------------------

export interface Block {
  /** Centre in the building's local frame (x along the front, z towards the front). */
  lx: number;
  lz: number;
  /** Height of the block's base above the building's base. */
  ly: number;
  w: number;
  d: number;
  h: number;
  /** 0 wall, 1 roof room, 2 courtyard wall, 3 parapet. */
  part: 0 | 1 | 2 | 3;
}

export type BuildingKind = 'house' | 'prophet';

export interface Building {
  id: number;
  kind: BuildingKind;
  x: number;
  z: number;
  /** Rotation about +y; the building's local +z (its front, with the door) points towards (sin rot, cos rot). */
  rot: number;
  w: number;
  d: number;
  /** Ground height at the footprint's lowest corner. */
  baseY: number;
  blocks: Block[];
  /** Door centre (local), on the front face. */
  door: { lx: number; w: number; h: number };
  /** Small windows (local x on the front face, height). */
  windows: Array<{ lx: number; y: number }>;
}

export function toWorld(b: Pick<Building, 'x' | 'z' | 'rot'>, lx: number, lz: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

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
  rot: number;
  hw: number;
  hd: number;
}

function obbOverlap(a: OBB, b: OBB, gap: number): boolean {
  const axes: XZ[] = [
    [Math.cos(a.rot), -Math.sin(a.rot)],
    [Math.sin(a.rot), Math.cos(a.rot)],
    [Math.cos(b.rot), -Math.sin(b.rot)],
    [Math.sin(b.rot), Math.cos(b.rot)],
  ];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  for (const [ax, az] of axes) {
    const proj = (o: OBB) => {
      const ux = Math.cos(o.rot);
      const uz = -Math.sin(o.rot);
      const vx = Math.sin(o.rot);
      const vz = Math.cos(o.rot);
      return Math.abs(ux * ax + uz * az) * o.hw + Math.abs(vx * ax + vz * az) * o.hd;
    };
    if (Math.abs(dx * ax + dz * az) > proj(a) + proj(b) + gap) return false;
  }
  return true;
}

function footprintBase(b: Pick<Building, 'x' | 'z' | 'rot' | 'w' | 'd'>): number {
  let lo = Infinity;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [0, 0],
  ]) {
    const [x, z] = toWorld(b, (sx * b.w) / 2, (sz * b.d) / 2);
    lo = Math.min(lo, terrainHeight(x, z));
  }
  return lo;
}

function houseBlocks(w: number, d: number, h: number, rng: () => number, opts: { roomOnRoof: boolean; yard: boolean }): Block[] {
  const blocks: Block[] = [{ lx: 0, lz: 0, ly: 0, w, d, h, part: 0 }];
  // Low parapet around the flat roof.
  const p = 0.22;
  blocks.push(
    { lx: 0, lz: d / 2 - p / 2, ly: h, w, d: p, h: 0.42, part: 3 },
    { lx: 0, lz: -d / 2 + p / 2, ly: h, w, d: p, h: 0.42, part: 3 },
    { lx: w / 2 - p / 2, lz: 0, ly: h, w: p, d: d - 2 * p, h: 0.42, part: 3 },
    { lx: -w / 2 + p / 2, lz: 0, ly: h, w: p, d: d - 2 * p, h: 0.42, part: 3 },
  );
  if (opts.roomOnRoof) {
    const rw = w * (0.35 + rng() * 0.15);
    const rd = d * (0.35 + rng() * 0.15);
    blocks.push({ lx: (rng() < 0.5 ? -1 : 1) * (w / 2 - rw / 2 - 0.3), lz: -d / 2 + rd / 2 + 0.3, ly: h, w: rw, d: rd, h: 2.3, part: 1 });
  }
  if (opts.yard) {
    // A walled yard in front of the house (a common arrangement; reconstruction).
    const yd = 4 + rng() * 2;
    const t = 0.45;
    const wh = 1.6;
    const gate = 1.4;
    blocks.push(
      { lx: -w / 2 + t / 2, lz: d / 2 + yd / 2, ly: 0, w: t, d: yd, h: wh, part: 2 },
      { lx: w / 2 - t / 2, lz: d / 2 + yd / 2, ly: 0, w: t, d: yd, h: wh, part: 2 },
      { lx: -(w / 2 + gate / 2) / 2 - gate / 4, lz: d / 2 + yd - t / 2, ly: 0, w: w / 2 - gate / 2, d: t, h: wh, part: 2 },
      { lx: (w / 2 + gate / 2) / 2 + gate / 4, lz: d / 2 + yd - t / 2, ly: 0, w: w / 2 - gate / 2, d: t, h: wh, part: 2 },
    );
  }
  return blocks;
}

/** The house before which the people gather; its door is where the prophet's light is shown. */
export const PROPHET_HOUSE = { x: GATHERING.x - 3, z: GATHERING.z - GATHERING.r - 5.5, rot: 0, w: 11, d: 9 } as const;
/** Where the symbolic light of the prophet is placed (before the door). */
export const PROPHET_DOOR = { x: PROPHET_HOUSE.x, z: PROPHET_HOUSE.z + PROPHET_HOUSE.d / 2 + 1.6 } as const;

let buildingCache: Building[] | null = null;

/** All buildings of the settlement (deterministic). `buildings()[0]` is the prophet's house. */
export function buildings(): readonly Building[] {
  if (buildingCache) return buildingCache;
  const rng = createRng(2462);
  const out: Building[] = [];
  const add = (b: Omit<Building, 'id' | 'baseY'>) => {
    const full = { ...b, id: out.length, baseY: 0 } as Building;
    full.baseY = footprintBase(full);
    out.push(full);
    return full;
  };
  const obbs: OBB[] = [];
  const obbOf = (x: number, z: number, rot: number, w: number, d: number, extraFront = 0): OBB => {
    const [cx, cz] = toWorld({ x, z, rot }, 0, extraFront / 2);
    return { x: cx, z: cz, rot, hw: w / 2, hd: d / 2 + extraFront / 2 };
  };

  // 1. The prophet's house, facing the gathering place.
  {
    const ph = PROPHET_HOUSE;
    add({
      kind: 'prophet',
      x: ph.x,
      z: ph.z,
      rot: ph.rot,
      w: ph.w,
      d: ph.d,
      blocks: houseBlocks(ph.w, ph.d, 4.3, rng, { roomOnRoof: true, yard: false }),
      door: { lx: 0, w: 1.3, h: 2.2 },
      windows: [
        { lx: -3.4, y: 2.9 },
        { lx: 3.4, y: 2.9 },
      ],
    });
    obbs.push(obbOf(ph.x, ph.z, ph.rot, ph.w, ph.d));
  }

  // 2. Houses around the edge of the oval, their backs forming the settlement's outer wall.
  const A = SETTLEMENT.a;
  const B = SETTLEMENT.b;
  const n = 720;
  const pts: Array<{ x: number; z: number; th: number }> = [];
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * Math.PI * 2;
    pts.push({ x: SETTLEMENT.x + A * Math.cos(th), z: SETTLEMENT.z + B * Math.sin(th), th });
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const perim = cum[cum.length - 1];
  const at = (u: number) => {
    let i = 0;
    while (i < pts.length - 2 && cum[i + 1] < u) i++;
    const t = (u - cum[i]) / (cum[i + 1] - cum[i] || 1);
    return { x: lerp(pts[i].x, pts[i + 1].x, t), z: lerp(pts[i].z, pts[i + 1].z, t), th: lerp(pts[i].th, pts[i + 1].th, t) };
  };
  const gateHalf = 7;
  let u = 4;
  while (u < perim - 4) {
    const w = 7 + rng() * 2.6;
    const mid = at(u + w / 2);
    // Leave the eastern (θ = 0) and western (θ = π) gateways open.
    const gateGap = (th: number) => Math.min(Math.abs(Math.sin(th) * B), 999);
    const nearEast = Math.cos(mid.th) > 0 && gateGap(mid.th) < gateHalf + w / 2 + 1;
    const nearWest = Math.cos(mid.th) < 0 && gateGap(mid.th) < gateHalf + w / 2 + 1;
    if (nearEast || nearWest) {
      u += 2;
      continue;
    }
    const d = 8.5 + rng() * 2;
    // Inward normal of the ellipse.
    const nx = -Math.cos(mid.th) / A;
    const nz = -Math.sin(mid.th) / B;
    const nl = Math.hypot(nx, nz);
    const ix = nx / nl;
    const iz = nz / nl;
    const rot = Math.atan2(ix, iz);
    const x = mid.x + ix * (d / 2 + 0.4);
    const z = mid.z + iz * (d / 2 + 0.4);
    const ob = obbOf(x, z, rot, w, d);
    if (!obbs.some((o) => obbOverlap(o, ob, 0.2)) && Math.hypot(x - GATHERING.x, z - GATHERING.z) > GATHERING.r + d / 2 + 2) {
      const h = 3.2 + rng() * 0.9;
      add({
        kind: 'house',
        x,
        z,
        rot,
        w,
        d,
        blocks: houseBlocks(w, d, h, rng, { roomOnRoof: rng() < 0.3, yard: false }),
        door: { lx: (rng() - 0.5) * (w - 3), w: 1.1, h: 1.9 },
        windows: rng() < 0.6 ? [{ lx: (rng() - 0.5) * (w - 2.5), y: h - 0.9 }] : [],
      });
      obbs.push(ob);
    }
    u += w + 0.25;
  }

  // 3. Houses inside the settlement, along lanes parallel to the main street.
  const inner = 0.74;
  for (let gz = -60; gz <= 60; gz += 15) {
    for (let gx = -100; gx <= 60; gx += 13) {
      const x = SETTLEMENT.x + gx + (rng() - 0.5) * 3;
      const z = SETTLEMENT.z + gz + (rng() - 0.5) * 2.5;
      if (settlementE(x, z) > inner) continue;
      if (Math.abs(z - (SETTLEMENT.z + 1.5)) < 9) continue; // the main street
      if (Math.hypot(x - GATHERING.x, z - GATHERING.z) < GATHERING.r + 12) continue;
      if (rng() < 0.18) continue; // small open plots
      const w = 7.5 + rng() * 2.5;
      const d = 7 + rng() * 2;
      const rot = z < SETTLEMENT.z ? 0 : Math.PI; // fronts face the main street
      const yard = rng() < 0.45;
      const ob = obbOf(x, z, rot, w, d, yard ? 6 : 0);
      if (obbs.some((o) => obbOverlap(o, ob, 2.2))) continue;
      const h = 3 + rng() * 1;
      add({
        kind: 'house',
        x,
        z,
        rot,
        w,
        d,
        blocks: houseBlocks(w, d, h, rng, { roomOnRoof: rng() < 0.35, yard }),
        door: { lx: (rng() - 0.5) * (w - 3), w: 1.1, h: 1.9 },
        windows: rng() < 0.5 ? [{ lx: (rng() - 0.5) * (w - 2.5), y: h - 0.9 }] : [],
      });
      obbs.push(ob);
    }
  }
  buildingCache = out;
  return out;
}

/** True inside the settlement's oval (e < 1). */
export function inSettlement(x: number, z: number, margin = 0): boolean {
  return settlementE(x, z) < 1 + margin / SETTLEMENT.b;
}

// ---------------------------------------------------------------------------
// Camps
// ---------------------------------------------------------------------------

export interface Tent {
  x: number;
  z: number;
  rot: number;
  w: number;
  d: number;
  h: number;
  /** 0 Talut's camp, 1 Jalut's camp. */
  camp: 0 | 1;
}

let tentCache: Tent[] | null = null;

/** Tents of both camps (shapes, sizes and arrangement are reconstruction). */
export function tents(): readonly Tent[] {
  if (tentCache) return tentCache;
  const out: Tent[] = [];
  const rng = createRng(2491);
  // Talut's camp: rows of plain tents south of the road.
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      if (rng() < 0.1) continue;
      out.push({
        x: CAMP.x - CAMP.w / 2 + 8 + c * 13.5 + (rng() - 0.5) * 2.5,
        z: CAMP.z - CAMP.d / 2 + 14 + r * 12.5 + (rng() - 0.5) * 2,
        rot: (rng() - 0.5) * 0.25,
        w: 4.2 + rng() * 1.2,
        d: 5.5 + rng() * 1.5,
        h: 2.3 + rng() * 0.4,
        camp: 0,
      });
    }
  }
  // Jalut's camp: larger, darker tents around an open centre.
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const x = JALUT_CAMP.x - JALUT_CAMP.w / 2 + 8 + c * 15.5 + (rng() - 0.5) * 3;
      const z = JALUT_CAMP.z - JALUT_CAMP.d / 2 + 8 + r * 14.5 + (rng() - 0.5) * 3;
      if (Math.hypot(x - JALUT_CAMP.x, z - JALUT_CAMP.z) < 16) continue;
      if (Math.abs(z - (JALUT_CAMP.z - 8)) < 6 && x < JALUT_CAMP.x) continue; // the road in
      if (rng() < 0.12) continue;
      out.push({ x, z, rot: (rng() - 0.5) * 0.4, w: 5 + rng() * 1.5, d: 6.5 + rng() * 2, h: 2.7 + rng() * 0.5, camp: 1 });
    }
  }
  tentCache = out;
  return out;
}

/** Campfire places (artistic). */
export function campfires(): Array<{ x: number; z: number; camp: 0 | 1 }> {
  const out: Array<{ x: number; z: number; camp: 0 | 1 }> = [];
  for (let i = 0; i < 6; i++) out.push({ x: CAMP.x - 36 + i * 14.5, z: CAMP.z - CAMP.d / 2 + 5 + (i % 2) * 31, camp: 0 });
  for (let i = 0; i < 5; i++) out.push({ x: JALUT_CAMP.x - 30 + i * 15, z: JALUT_CAMP.z + (i % 2 ? 20 : -26), camp: 1 });
  return out;
}

// ---------------------------------------------------------------------------
// Fields and scenery
// ---------------------------------------------------------------------------

export interface Field {
  x: number;
  z: number;
  rot: number;
  w: number;
  d: number;
  /** 0 green, 1 ripening grain, 2 ploughed. */
  crop: 0 | 1 | 2;
}

let fieldCache: Field[] | null = null;

export function fields(): readonly Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(2475);
  const out: Field[] = [];
  const centres: XZ[] = [
    [-860, 150],
    [-790, 160],
    [-720, 150],
    [-650, 140],
    [-880, -120],
    [-800, -128],
    [-720, -118],
    [-600, 170],
    [-560, -60],
  ];
  for (const [x, z] of centres) {
    out.push({ x: x + (rng() - 0.5) * 10, z: z + (rng() - 0.5) * 10, rot: (rng() - 0.5) * 0.3, w: 52 + rng() * 18, d: 38 + rng() * 12, crop: Math.floor(rng() * 3) as 0 | 1 | 2 });
  }
  fieldCache = out;
  return out;
}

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
  rot: number;
  scale: number;
}

function nearPath(x: number, z: number, m: number): boolean {
  for (const p of ALL_PATHS) if (closestOnPolyline(p, x, z).d < p.width / 2 + m) return true;
  return false;
}

/** Ground kept clear of scenery (roads, settlement, camps, fields, the drinking bank and the battle lines). */
function blocked(x: number, z: number, m: number): boolean {
  if (settlementE(x, z) < 1.12) return true;
  if (Math.abs(x - CAMP.x) < CAMP.w / 2 + 20 + m && Math.abs(z - CAMP.z + 14) < CAMP.d / 2 + 26 + m) return true;
  if (Math.abs(x - JALUT_CAMP.x) < JALUT_CAMP.w / 2 + 14 + m && Math.abs(z - JALUT_CAMP.z) < JALUT_CAMP.d / 2 + 14 + m) return true;
  if (x > 150 && x < 760 && Math.abs(z) < 150 + m) return true; // the field between the armies
  // The west bank where the army reaches the water, and the ford.
  const d = x - riverX(z);
  if (d > -70 - m && d < -RIVER_HALF + 1 && Math.abs(z) < 230 + m) return true;
  if (Math.abs(d) < 70 + m && Math.abs(z - FORD_Z) < 40 + m) return true;
  if (Math.abs(d) < RIVER_HALF + 1.5) return true;
  if (inField(x, z, 3 + m)) return true;
  return nearPath(x, z, 3 + m);
}

function scatter(seed: number, count: number, accept: (x: number, z: number, r: () => number) => boolean, scale: [number, number], margin: number, area = { minX: -1600, maxX: 1500, minZ: -900, maxZ: 900 }): Placement[] {
  const rng = createRng(seed);
  const out: Placement[] = [];
  let tries = 0;
  while (out.length < count && tries++ < count * 60) {
    const x = lerp(area.minX, area.maxX, rng());
    const z = lerp(area.minZ, area.maxZ, rng());
    if (blocked(x, z, margin)) continue;
    if (!accept(x, z, rng)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: lerp(scale[0], scale[1], rng()) });
  }
  return out;
}

/** Olive trees on the slopes around the settlement. */
export function olivePlacements(scale: number): Placement[] {
  return scatter(
    7001,
    Math.round(300 * scale),
    (x, z, r) => {
      const e = settlementE(x, z);
      return e > 1.2 && e < 3.1 && r() < 0.85;
    },
    [0.8, 1.25],
    2,
    { minX: -1130, maxX: -470, minZ: -260, maxZ: 300 },
  );
}

/** Terebinths and oaks scattered over the hills. */
export function treePlacements(scale: number): Placement[] {
  return scatter(
    7002,
    Math.round(260 * scale),
    (x, z, r) => {
      const h = naturalHeight(x, z);
      const hilly = smoothstep(14, 40, h) + 0.3;
      return r() < hilly * 0.8 && settlementE(x, z) > 2.4;
    },
    [0.8, 1.4],
    4,
  );
}

/** Tamarisks and willows along the river. */
export function riverTreePlacements(scale: number): Placement[] {
  return scatter(
    7003,
    Math.round(240 * scale),
    (x, z, r) => {
      const d = Math.abs(x - riverX(z));
      return d > RIVER_HALF + 3 && d < RIVER_HALF + 40 && r() < 1 - (d - RIVER_HALF) / 50;
    },
    [0.75, 1.3],
    1,
    { minX: -420, maxX: 80, minZ: -900, maxZ: 900 },
  );
}

/** Reed clumps at the water's edge. */
export function reedPlacements(scale: number): Placement[] {
  const rng = createRng(7004);
  const out: Placement[] = [];
  const n = Math.round(1100 * scale);
  let tries = 0;
  while (out.length < n && tries++ < n * 20) {
    const z = lerp(-900, 900, rng());
    const side = rng() < 0.5 ? -1 : 1;
    const off = RIVER_HALF - 1.5 + rng() * 6;
    const x = riverX(z) + side * off;
    if (Math.abs(z - FORD_Z) < 42) continue;
    if (side < 0 && Math.abs(z) < 232) continue; // the bank where the army drinks
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.7 + rng() * 0.7 });
  }
  return out;
}

export function shrubPlacements(scale: number): Placement[] {
  return scatter(7005, Math.round(900 * scale), (_x, _z, r) => r() < 0.9, [0.6, 1.4], 1.5);
}

export function rockPlacements(scale: number): Placement[] {
  return scatter(
    7006,
    Math.round(520 * scale),
    (x, z, r) => {
      const h = naturalHeight(x, z);
      return r() < 0.35 + smoothstep(12, 45, h) * 0.65;
    },
    [0.5, 2.2],
    1,
  );
}

// ---------------------------------------------------------------------------
// Ground map and kinds (for painting and picking)
// ---------------------------------------------------------------------------

/** Area covered by the painted ground map (roads, fields, trampled camp ground). */
export const GROUND_MAP = { minX: -1180, minZ: -560, sizeX: 2360, sizeZ: 1120 } as const;

export type GroundKind = 'gathering' | 'settlement' | 'camp' | 'road' | 'river' | 'ford' | 'battlefield' | 'jalutCamp' | 'landscape';

export function groundKind(x: number, z: number): GroundKind {
  const d = x - riverX(z);
  if (Math.abs(d) < RIVER_HALF + 1) return Math.abs(z - FORD_Z) < FORD_HALF + 4 ? 'ford' : 'river';
  if (Math.hypot(x - GATHERING.x, z - GATHERING.z) < GATHERING.r + 2) return 'gathering';
  if (settlementE(x, z) < 1.03) return 'settlement';
  if (Math.abs(x - CAMP.x) < CAMP.w / 2 + 8 && Math.abs(z - CAMP.z + 10) < CAMP.d / 2 + 18) return 'camp';
  if (Math.abs(x - JALUT_CAMP.x) < JALUT_CAMP.w / 2 + 8 && Math.abs(z - JALUT_CAMP.z) < JALUT_CAMP.d / 2 + 8) return 'jalutCamp';
  if (x > 160 && x < 840 && Math.abs(z) < 190) return 'battlefield';
  for (const p of [ARMY_ROAD, WEST_ROAD, JALUT_ROAD]) if (closestOnPolyline(p, x, z).d < p.width / 2 + 1.5) return 'road';
  return 'landscape';
}
