/**
 * Everything placed in the scene, as deterministic data shared by rendering,
 * collision, picking, the camera script and the tests.
 *
 * Coordinates: metres, +y up, north = -z, east = +x, origin = the centre of
 * the ruined town (its square). The Quran describes the town only as "a
 * township which had fallen into utter ruin" (2:259); the plan, the buildings,
 * the road, the fields and the landscape are an artistic reconstruction of a
 * generic ancient Near Eastern hill town and copy no real site.
 */
import { clamp01, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.62;
/** Radius of the (ruined) town wall. */
export const TOWN_RADIUS = 78;
/** The walker stays within this distance of the town centre. */
export const WALK_RADIUS = 1100;
export const SQUARE_RADIUS = 13;

export type XZ = [number, number];

export interface Path {
  kind: 'main' | 'street' | 'lane' | 'road';
  width: number;
  pts: XZ[];
}

// ---------------------------------------------------------------------------
// Key places
// ---------------------------------------------------------------------------

/** Places used by the story, the camera and the markers. */
export const LOCATIONS = {
  square: { x: 0, z: 0 },
  well: { x: 5.5, z: -4.5 },
  swGate: { x: -55.2, z: 55.2 },
  neGate: { x: 55.2, z: -55.2 },
  /** Where the man stops on the road and looks up at the ruins (the question). */
  question: { x: -104, z: 96 },
  /** The resting place in the shade beside the road. */
  rest: { x: -127, z: 101 },
  /** The old tree giving shade over the resting place. */
  oldTree: { x: -130.6, z: 97.6 },
  /** A sapling that grows into a tree while the hundred years pass (a visual measure of time). */
  sapling: { x: -136.5, z: 109.5 },
  /** Food and drink set down beside him. */
  basket: { x: -124.9, z: 103.4 },
  jug: { x: -123.9, z: 102.3 },
  /** Where the donkey is tethered (and where its remains lie). */
  donkey: { x: -133.2, z: 105.2 },
  /** Where he stands at the end (recognition). */
  recognition: { x: -122.4, z: 98.2 },
  /** A low rise north-west of the town, overlooking it. */
  overlook: { x: -250, z: -150 },
  /** Abandoned fields and an old olive grove west of the hill. */
  fields: { x: -205, z: 40 },
  /** The approach along the road from the south-west. */
  approach: { x: -330, z: 290 },
} as const;

/** Donkey heading (radians, rotation about +y; 0 faces +z) at its tether. */
export const DONKEY_TETHER_YAW = -2.2;

// ---------------------------------------------------------------------------
// Streets and roads
// ---------------------------------------------------------------------------

/** Streets inside the town; they meet at the square. */
export const STREETS: readonly Path[] = [
  { kind: 'main', width: 4.4, pts: [[-58, 58], [-36, 38], [-16, 15], [0, 0]] },
  { kind: 'main', width: 4.0, pts: [[0, 0], [18, -14], [38, -36], [58, -58]] },
  { kind: 'street', width: 3.4, pts: [[-72, -14], [-44, -12], [-22, -6], [0, 0]] },
  { kind: 'street', width: 3.4, pts: [[0, 0], [20, 6], [42, 18], [66, 28]] },
  { kind: 'street', width: 3.0, pts: [[-6, -72], [-8, -44], [-4, -20], [0, 0]] },
  { kind: 'lane', width: 2.6, pts: [[4, 72], [6, 44], [2, 20], [0, 0]] },
  { kind: 'lane', width: 2.4, pts: [[-36, 38], [-50, 14], [-58, -6]] },
  { kind: 'lane', width: 2.4, pts: [[38, -36], [50, -12], [62, 8]] },
  { kind: 'lane', width: 2.4, pts: [[20, 6], [30, 34], [24, 56]] },
  { kind: 'lane', width: 2.4, pts: [[-4, -20], [-24, -46], [-40, -58]] },
];

/** The road from the south-west, past the resting place, to the south-west gate. */
export const ROAD_SW: Path = {
  kind: 'road',
  width: 4.2,
  pts: [[-1500, 1120], [-940, 720], [-580, 468], [-336, 296], [-206, 196], [-134, 128], [-104, 96], [-80, 78], [-58, 58]],
};

/** The road leaving the north-east gate. */
export const ROAD_NE: Path = {
  kind: 'road',
  width: 3.6,
  pts: [[58, -58], [92, -94], [170, -158], [330, -262], [700, -420], [1500, -760]],
};

export const ROADS: readonly Path[] = [ROAD_SW, ROAD_NE];
export const ALL_PATHS: readonly Path[] = [...STREETS, ...ROADS];

export interface PolyHit {
  d: number;
  x: number;
  z: number;
  /** Distance along the polyline (m). */
  u: number;
  /** Unit tangent at the closest point. */
  tx: number;
  tz: number;
}

export function closestOnPolyline(pts: readonly XZ[], x: number, z: number): PolyHit {
  let best: PolyHit = { d: Infinity, x: pts[0][0], z: pts[0][1], u: 0, tx: 1, tz: 0 };
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz;
    const len = Math.sqrt(len2);
    const t = len2 > 0 ? clamp01(((x - ax) * dx + (z - az) * dz) / len2) : 0;
    const px = ax + dx * t;
    const pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, x: px, z: pz, u: acc + len * t, tx: dx / (len || 1), tz: dz / (len || 1) };
    acc += len;
  }
  return best;
}

export function polylineLength(pts: readonly XZ[]): number {
  let l = 0;
  for (let i = 0; i < pts.length - 1; i++) l += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return l;
}

/** Point and tangent at distance `u` along the polyline (clamped). */
export function pointOnPolyline(pts: readonly XZ[], u: number): { x: number; z: number; tx: number; tz: number } {
  let rest = Math.max(0, u);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (rest <= len || i === pts.length - 2) {
      const t = len > 0 ? Math.min(1, rest / len) : 0;
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, tx: (bx - ax) / (len || 1), tz: (bz - az) / (len || 1) };
    }
    rest -= len;
  }
  const [x, z] = pts[pts.length - 1];
  return { x, z, tx: 1, tz: 0 };
}

/** Yaw (degrees; 0 looks north, positive turns left) for looking from p to t. */
export function yawTo(px: number, pz: number, tx: number, tz: number): number {
  return (Math.atan2(-(tx - px), -(tz - pz)) * 180) / Math.PI;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const HILL_TOP = 11;

function roadDistance(x: number, z: number): number {
  return Math.min(closestOnPolyline(ROAD_SW.pts, x, z).d, closestOnPolyline(ROAD_NE.pts, x, z).d);
}

/** The town's hill: a broad plateau with gentle slopes. */
export function hillHeight(r: number): number {
  return HILL_TOP * (1 - smoothstep(84, 180, r)) + 1.2 * (1 - smoothstep(0, 84, r));
}

/**
 * Natural ground height (m). The town sits on a low plateau above a broad
 * valley; hills rise beyond 300 m and mountains on the horizon. The roads
 * follow valleys carved through the hills.
 */
export function terrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  let h = hillHeight(r);
  // Gentle undulation of the valley floor (very little on the plateau).
  const und = (fbm2(x / 95, z / 95, 3, 14) - 0.5) * 3.2;
  h += und * smoothstep(70, 160, r);
  h += (fbm2(x / 23, z / 23, 2, 15) - 0.5) * 0.35;
  // The north-west rise (overlook).
  const o = LOCATIONS.overlook;
  const od = Math.hypot(x - o.x, z - o.z);
  h += 24 * Math.exp(-(od * od) / (2 * 95 * 95));
  // Hills beyond the valley; carved along the roads.
  const far = smoothstep(280, 950, r);
  if (far > 0) {
    const roadKeep = smoothstep(14, 140, roadDistance(x, z));
    const hills = ridged2(x / 430 + 3.1, z / 430 - 1.7, 4, 11) * 78 + fbm2(x / 140, z / 140, 3, 12) * 14;
    h += far * hills * (0.25 + 0.75 * roadKeep);
  }
  // Mountains on the horizon.
  const mtn = smoothstep(1700, 4300, r);
  if (mtn > 0) h += mtn * (ridged2(x / 1500 - 4.2, z / 1500 + 2.6, 5, 13) * 420 + 60);
  return h;
}

// ---------------------------------------------------------------------------
// Buildings (generated deterministically), then ruined
// ---------------------------------------------------------------------------

export type BuildingKind = 'house' | 'court' | 'hall';

export interface Building {
  index: number;
  kind: BuildingKind;
  x: number;
  z: number;
  /** Rotation about +y (local +x points to (cos rot, -sin rot) in world xz). */
  rot: number;
  w: number;
  d: number;
  /** Ground height used for the building (the plateau is nearly flat). */
  baseY: number;
  /** Side carrying the door: 0 = -z, 1 = +x, 2 = +z, 3 = -x (local). */
  doorSide: 0 | 1 | 2 | 3;
  /** Door centre offset along that side (local metres). */
  doorOffset: number;
  /** Original wall height before the ruin (m). */
  height: number;
  /** 0..1 how badly ruined (1 = walls almost entirely fallen). */
  damage: number;
  /** Optional partition wall at this local x (rooms), with a doorway at doorZ. */
  partition: { x: number; doorZ: number } | null;
  seed: number;
}

/** Width of a building's doorway. */
function doorWidth(b: Pick<Building, 'kind'>): number {
  return b.kind === 'hall' ? 2.6 : b.kind === 'court' ? 1.6 : 1.15;
}

/** Converts a building-local point to world xz. */
export function toWorld(b: Pick<Building, 'x' | 'z' | 'rot'>, lx: number, lz: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  return [b.x + lx * c + lz * s, b.z - lx * s + lz * c];
}

/** World point into building-local coordinates. */
export function toLocal(b: Pick<Building, 'x' | 'z' | 'rot'>, x: number, z: number): XZ {
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  const dx = x - b.x;
  const dz = z - b.z;
  return [dx * c - dz * s, dx * s + dz * c];
}

function obbOverlap(a: { x: number; z: number; rot: number; w: number; d: number }, b: typeof a, gap: number): boolean {
  const axes: XZ[] = [];
  for (const o of [a, b]) {
    const c = Math.cos(o.rot);
    const s = Math.sin(o.rot);
    axes.push([c, -s], [s, c]);
  }
  const corners = (o: typeof a): XZ[] => {
    const hw = o.w / 2 + gap / 2;
    const hd = o.d / 2 + gap / 2;
    return [toWorld(o, -hw, -hd), toWorld(o, hw, -hd), toWorld(o, hw, hd), toWorld(o, -hw, hd)];
  };
  const ca = corners(a);
  const cb = corners(b);
  for (const [ax, az] of axes) {
    let minA = Infinity;
    let maxA = -Infinity;
    let minB = Infinity;
    let maxB = -Infinity;
    for (const [x, z] of ca) {
      const p = x * ax + z * az;
      minA = Math.min(minA, p);
      maxA = Math.max(maxA, p);
    }
    for (const [x, z] of cb) {
      const p = x * ax + z * az;
      minB = Math.min(minB, p);
      maxB = Math.max(maxB, p);
    }
    if (maxA < minB || maxB < minA) return false;
  }
  return true;
}

/** Distance from a rotated rectangle's edge to a polyline (negative when it overlaps). */
function rectClearance(o: { x: number; z: number; rot: number; w: number; d: number }, p: Path): number {
  // Sample the rectangle's outline and interior on a coarse grid.
  let best = Infinity;
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const [x, z] = toWorld(o, (i / 4 - 0.5) * o.w, (j / 4 - 0.5) * o.d);
      best = Math.min(best, closestOnPolyline(p.pts, x, z).d);
    }
  }
  return best - p.width / 2;
}

/** The large ruined building near the square (purpose unknown; reconstruction). */
const HALL = { x: -27, z: -27, rot: -0.79, w: 17, d: 11 };

let buildingCache: Building[] | null = null;

/** Every building of the town (index 0 is the large hall). Deterministic. */
export function buildings(): Building[] {
  if (buildingCache) return buildingCache;
  const rng = createRng(2259);
  const out: Building[] = [];
  const baseAt = (x: number, z: number) => terrainHeight(x, z);
  out.push({
    index: 0,
    kind: 'hall',
    ...HALL,
    baseY: baseAt(HALL.x, HALL.z),
    doorSide: 1,
    doorOffset: 0,
    height: 6,
    damage: 0.45,
    partition: null,
    seed: 900,
  });
  const step = 9;
  for (let attempt = 0; attempt < 2; attempt++) for (let gx = -9; gx <= 9; gx++) {
    for (let gz = -9; gz <= 9; gz++) {
      const x = gx * step + (rng() - 0.5) * 5 + attempt * step * 0.5;
      const z = gz * step + (rng() - 0.5) * 5 + attempt * step * 0.5;
      const court = rng() < 0.22;
      const w = court ? 11 + rng() * 3 : 6.5 + rng() * 4;
      const d = court ? 10 + rng() * 3 : 5.5 + rng() * 3.5;
      const r = Math.hypot(x, z);
      const half = Math.hypot(w, d) / 2;
      if (r + half > TOWN_RADIUS - 5) continue;
      if (r - half < SQUARE_RADIUS + 1.5) continue;
      // Align with the nearest street.
      let near: PolyHit | null = null;
      for (const p of STREETS) {
        const h = closestOnPolyline(p.pts, x, z);
        if (!near || h.d < near.d) near = h;
      }
      if (!near) continue;
      const rot = Math.atan2(-near.tz, near.tx) + (rng() - 0.5) * 0.08;
      const cand = { x, z, rot, w, d };
      if (STREETS.some((p) => rectClearance(cand, p) < 0.7)) continue;
      if (out.some((b) => obbOverlap(cand, b, 1.3))) continue;
      // Door on the side facing the street.
      const [lx, lz] = toLocal(cand, near.x, near.z);
      const sideScores: Array<[0 | 1 | 2 | 3, number]> = [
        [0, -lz / d],
        [1, lx / w],
        [2, lz / d],
        [3, -lx / w],
      ];
      sideScores.sort((a, b) => b[1] - a[1]);
      const sideLenOf = (side: number) => (side === 0 || side === 2 ? w : d);
      const offsets = sideScores.map(([side]) => (rng() - 0.5) * Math.max(0, sideLenOf(side) - 3));
      // The door must open onto free ground (a street or a gap), not onto a neighbour's wall.
      const front = (side: number, off: number): XZ => {
        const n = [[0, -1], [1, 0], [0, 1], [-1, 0]][side];
        const half = side === 0 || side === 2 ? d / 2 : w / 2;
        const along = side === 0 || side === 2 ? [off, 0] : [0, off];
        return toWorld(cand, along[0] + n[0] * (half + 2.6), along[1] + n[1] * (half + 2.6));
      };
      const blocked = (p: XZ) =>
        out.some((o) => {
          const [lx, lz] = toLocal(o, p[0], p[1]);
          return Math.abs(lx) < o.w / 2 + 1.0 && Math.abs(lz) < o.d / 2 + 1.0;
        }) || Math.hypot(p[0], p[1]) > TOWN_RADIUS - 2.5;
      const choice = sideScores.findIndex(([side], i) => sideScores[i][1] > -0.05 && !blocked(front(side, offsets[i])));
      if (choice < 0) continue;
      const doorSide = sideScores[choice][0];
      let doorOffset = offsets[choice];
      // Inner walls never stand right behind the door.
      let partition = !court && w > 8.2 && rng() < 0.6 ? { x: (rng() - 0.5) * w * 0.3, doorZ: (rng() - 0.5) * (d - 2.5) } : null;
      if (partition && (doorSide === 0 || doorSide === 2) && Math.abs(partition.x - doorOffset) < 1.4) partition = null;
      if (court && (doorSide === 1 || doorSide === 3)) {
        const rz = d / 2 - d * 0.38;
        if (Math.abs(doorOffset - rz) < 1.5) doorOffset = rz > 0 ? rz - 1.6 : rz + 1.6;
      }
      out.push({
        index: out.length,
        kind: court ? 'court' : 'house',
        x,
        z,
        rot,
        w,
        d,
        baseY: baseAt(x, z),
        doorSide,
        doorOffset,
        height: court ? 3.4 + rng() * 0.8 : 3.0 + rng() * 1.2,
        damage: 0.25 + rng() * 0.7,
        partition,
        seed: Math.floor(rng() * 1e6),
      });
    }
  }
  buildingCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Wall pieces: every standing fragment of masonry (shared by rendering, collision and picking)
// ---------------------------------------------------------------------------

export type WallTag = 'house' | 'hall' | 'townWall' | 'tower' | 'fieldWall';

export interface WallPiece {
  tag: WallTag;
  /** Building index for house/hall pieces, -1 otherwise. */
  building: number;
  x: number;
  z: number;
  rot: number;
  /** Length along the wall (local x) and thickness (local z). */
  len: number;
  thick: number;
  /** Ground level at the base, and the standing height above it. */
  base: number;
  h: number;
  /** Original height (for the rubble the lost part produced). */
  h0: number;
}

interface WallLine {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** Door gaps as [from, to] distances along the line. */
  gaps: Array<[number, number]>;
}

/** Splits a wall line into ruined pieces with an irregular, broken top. */
function ruinLine(
  out: WallPiece[],
  line: WallLine,
  o: { tag: WallTag; building: number; thick: number; h0: number; damage: number; seed: number; base: (x: number, z: number) => number; minLen?: number; maxLen?: number },
): void {
  const rng = createRng(o.seed);
  const dx = line.bx - line.ax;
  const dz = line.bz - line.az;
  const len = Math.hypot(dx, dz);
  if (len < 0.3) return;
  const ux = dx / len;
  const uz = dz / len;
  const rot = Math.atan2(-uz, ux);
  const minLen = o.minLen ?? 0.7;
  const maxLen = o.maxLen ?? 1.7;
  // Smooth damage profile along the wall: some stretches stand high, others are nearly gone.
  const phase = rng() * 100;
  let t = 0;
  while (t < len - 0.05) {
    const pieceLen = Math.min(len - t, minLen + rng() * (maxLen - minLen));
    const mid = t + pieceLen / 2;
    const inGap = line.gaps.some(([g0, g1]) => mid > g0 && mid < g1);
    const gapStart = line.gaps.find(([g0]) => g0 > t && g0 < t + pieceLen);
    if (inGap) {
      const gap = line.gaps.find(([g0, g1]) => mid > g0 && mid < g1) as [number, number];
      t = gap[1];
      continue;
    }
    const segLen = gapStart ? gapStart[0] - t : pieceLen;
    if (segLen > 0.15) {
      const m = t + segLen / 2;
      const k = m / len;
      // Corners survive best; the middle of long walls has often fallen.
      const corner = 1 - smoothstep(0.0, 0.22, Math.min(k, 1 - k));
      const wave = fbm2(m / 2.2 + phase, phase * 0.37, 3, o.seed % 997);
      // Broken, stepped tops: neighbouring stretches differ, few stand to full height.
      let frac = 0.05 + 1.1 * wave + 0.3 * corner - o.damage * 0.8 + (rng() - 0.5) * 0.42;
      if (rng() < 0.18) frac *= 0.35;
      frac = Math.max(0.07, Math.min(0.95, frac));
      const h = o.h0 * frac;
      const x = line.ax + ux * m;
      const z = line.az + uz * m;
      out.push({ tag: o.tag, building: o.building, x, z, rot, len: segLen + 0.02, thick: o.thick, base: o.base(x, z), h, h0: o.h0 });
    }
    t += gapStart ? gapStart[0] - t : pieceLen;
  }
}

function buildingLines(b: Building): WallLine[] {
  const hw = b.w / 2;
  const hd = b.d / 2;
  const corners: XZ[] = [toWorld(b, -hw, -hd), toWorld(b, hw, -hd), toWorld(b, hw, hd), toWorld(b, -hw, hd)];
  const lines: WallLine[] = [];
  const doorW = doorWidth(b);
  for (let side = 0; side < 4; side++) {
    // Side 0: corner0->corner1 (-z), 1: corner1->corner2 (+x), 2: corner2->corner3 (+z), 3: corner3->corner0 (-x).
    const [ax, az] = corners[side];
    const [bx, bz] = corners[(side + 1) % 4];
    const len = Math.hypot(bx - ax, bz - az);
    const gaps: Array<[number, number]> = [];
    if (side === b.doorSide) {
      // Along sides 0/1 the line runs in +local direction, along 2/3 in -local direction.
      const off = side === 0 || side === 1 ? b.doorOffset : -b.doorOffset;
      const c = len / 2 + off;
      gaps.push([c - doorW / 2, c + doorW / 2]);
    }
    lines.push({ ax, az, bx, bz, gaps });
  }
  if (b.partition) {
    const [ax, az] = toWorld(b, b.partition.x, -hd);
    const [bx, bz] = toWorld(b, b.partition.x, hd);
    const c = hd + b.partition.doorZ;
    lines.push({ ax, az, bx, bz, gaps: [[c - 0.5, c + 0.5]] });
  }
  if (b.kind === 'court') {
    // A row of rooms along the back of the courtyard.
    const rz = hd - b.d * 0.38;
    const [ax, az] = toWorld(b, -hw, rz);
    const [bx, bz] = toWorld(b, hw, rz);
    const len = b.w;
    lines.push({ ax, az, bx, bz, gaps: [[len * 0.3 - 0.5, len * 0.3 + 0.5], [len * 0.72 - 0.5, len * 0.72 + 0.5]] });
  }
  return lines;
}

/** Gates of the town wall (angles in radians, atan2(z, x)). */
export const GATE_ANGLES = [Math.atan2(55.2, -55.2), Math.atan2(-55.2, 55.2)];
/** Breaches where the town wall has fallen completely (and the streets run out). */
const BREACH_ANGLES = [Math.atan2(-14, -72), Math.atan2(28, 66), Math.atan2(-72, -6), Math.atan2(72, 4), Math.atan2(-6, -58) - 0.5, 0.9];

let pieceCache: WallPiece[] | null = null;

/** Every standing wall fragment of the ruins. Deterministic. */
export function wallPieces(): WallPiece[] {
  if (pieceCache) return pieceCache;
  const out: WallPiece[] = [];
  for (const b of buildings()) {
    const base = () => b.baseY;
    const lines = buildingLines(b);
    lines.forEach((line, i) => {
      ruinLine(out, line, {
        tag: b.kind === 'hall' ? 'hall' : 'house',
        building: b.index,
        thick: b.kind === 'hall' ? 0.8 : 0.55,
        h0: i >= 4 ? b.height * 0.85 : b.height,
        damage: b.damage,
        seed: b.seed + i * 31,
        base,
      });
    });
  }
  // The town wall: segments around the ring with gates and breaches.
  const R = TOWN_RADIUS;
  const segs = 72;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const near = (angles: number[], width: number) => angles.some((g) => Math.abs(Math.atan2(Math.sin(am - g), Math.cos(am - g))) < width);
    if (near(GATE_ANGLES, 0.05) || near(BREACH_ANGLES, 0.05)) continue;
    const ax = Math.cos(a0) * R;
    const az = Math.sin(a0) * R;
    const bx = Math.cos(a1) * R;
    const bz = Math.sin(a1) * R;
    ruinLine(out, { ax, az, bx, bz, gaps: [] }, { tag: 'townWall', building: -1, thick: 1.5, h0: 5.5, damage: 0.55, seed: 7000 + i, base: terrainHeight, minLen: 1.6, maxLen: 3.2 });
  }
  // Tower stumps beside the gates and at intervals.
  const towerAngles = [...GATE_ANGLES.flatMap((g) => [g - 0.078, g + 0.078]), 0.35, 1.3, 2.1, 3.0, 3.75, 4.4, 5.05, 5.75];
  towerAngles.forEach((a, i) => {
    const x = Math.cos(a) * (R + 0.4);
    const z = Math.sin(a) * (R + 0.4);
    const h0 = 7.5;
    const rng = createRng(8100 + i);
    // Broken stumps: a lower base with a higher fragment standing on one side.
    const rot = -a + Math.PI / 2;
    const base = terrainHeight(x, z);
    const low = h0 * (0.18 + rng() * 0.22);
    out.push({ tag: 'tower', building: -1, x, z, rot, len: 4.4, thick: 4.4, base, h: low, h0 });
    const side = rng() < 0.5 ? -1 : 1;
    const c = Math.cos(rot);
    const sn = Math.sin(rot);
    const lx = side * 1.35;
    out.push({ tag: 'tower', building: -1, x: x + lx * c, z: z - lx * sn, rot, len: 1.7, thick: 4.4 * (0.55 + rng() * 0.4), base, h: low + h0 * (0.12 + rng() * 0.3), h0 });
  });
  // Low dry-stone field walls and terraces on the hill slopes (step over them).
  const rngF = createRng(9100);
  for (const [r, from, to] of [
    [108, -2.6, 0.9],
    [128, -2.9, 1.2],
    [150, 1.9, 3.4],
    [118, 1.6, 2.15],
  ] as Array<[number, number, number]>) {
    const n = Math.round(((to - from) * r) / 9);
    for (let i = 0; i < n; i++) {
      if (rngF() < 0.18) continue;
      const a0 = from + ((to - from) * i) / n;
      const a1 = from + ((to - from) * (i + 1)) / n;
      const ax = Math.cos(a0) * r;
      const az = Math.sin(a0) * r;
      const bx = Math.cos(a1) * r;
      const bz = Math.sin(a1) * r;
      const mx = (ax + bx) / 2;
      const mz = (az + bz) / 2;
      if (roadDistance(mx, mz) < 6) continue;
      ruinLine(out, { ax, az, bx, bz, gaps: [] }, { tag: 'fieldWall', building: -1, thick: 0.7, h0: 0.75, damage: 0.2, seed: 9200 + Math.round(r) * 13 + i, base: terrainHeight, minLen: 1.8, maxLen: 3.6 });
    }
  }
  // The broken field wall that gives shade at the resting place.
  {
    const r = LOCATIONS.rest;
    ruinLine(out, { ax: r.x - 6.2, az: r.z - 7.5, bx: r.x - 7.6, bz: r.z + 3.2, gaps: [] }, { tag: 'fieldWall', building: -1, thick: 0.7, h0: 1.5, damage: 0.15, seed: 9901, base: terrainHeight, minLen: 1.1, maxLen: 2.2 });
  }
  pieceCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Debris inside the ruined houses ("fallen upon its roofs")
// ---------------------------------------------------------------------------

export interface Debris {
  kind: 'beam' | 'slab';
  x: number;
  y: number;
  z: number;
  /** Euler angles (YXZ): yaw, tilt (about local x), roll (about local z). */
  yaw: number;
  tilt: number;
  roll: number;
  w: number;
  h: number;
  d: number;
}

let debrisCache: Debris[] | null = null;

/**
 * Fallen roof beams and roof slabs inside each building, with rubble from the
 * walls lying over them — a visual reading of khāwiyatun ʿalā ʿurūshihā (see
 * the information panels; the explanation is the commentators').
 */
export function roofDebris(): Debris[] {
  if (debrisCache) return debrisCache;
  const out: Debris[] = [];
  for (const b of buildings()) {
    const rng = createRng(b.seed + 77);
    const hw = b.w / 2 - 0.5;
    const hd = b.d / 2 - 0.5;
    const span = Math.min(b.w, b.d);
    const beams = b.kind === 'hall' ? 6 : b.kind === 'court' ? 3 : 2 + Math.floor(rng() * 3);
    for (let i = 0; i < beams; i++) {
      // Beams spanned the short side; now one end rests on the floor, the other on a wall stump.
      const alongX = b.w < b.d;
      const t = (rng() - 0.5) * (alongX ? b.d - 1.5 : b.w - 1.5);
      const lift = 0.3 + rng() * Math.min(1.8, b.height * (1 - b.damage) * 0.6);
      const len = span * (0.75 + rng() * 0.25);
      const tilt = Math.asin(Math.min(0.9, lift / len));
      const lx = alongX ? (rng() - 0.5) * 0.8 : t;
      const lz = alongX ? t : (rng() - 0.5) * 0.8;
      const [x, z] = toWorld(b, lx, lz);
      const yaw = b.rot + (alongX ? 0 : Math.PI / 2) + (rng() - 0.5) * 0.5;
      out.push({ kind: 'beam', x, y: b.baseY + lift / 2 + 0.12, z, yaw, tilt: rng() < 0.5 ? tilt : -tilt, roll: (rng() - 0.5) * 0.3, w: 0.22, h: 0.22, d: len });
    }
    const slabs = b.kind === 'hall' ? 7 : 1 + Math.floor(rng() * 3);
    for (let i = 0; i < slabs; i++) {
      const lx = (rng() - 0.5) * hw * 1.6;
      const lz = (rng() - 0.5) * hd * 1.6;
      const [x, z] = toWorld(b, lx, lz);
      const sw = 1.2 + rng() * 1.4;
      const sd = 0.9 + rng() * 1.1;
      const tilt = 0.12 + rng() * 0.45;
      out.push({ kind: 'slab', x, y: b.baseY + Math.sin(tilt) * sd * 0.5 + 0.18, z, yaw: rng() * Math.PI * 2, tilt, roll: (rng() - 0.5) * 0.3, w: sw, h: 0.2, d: sd });
    }
  }
  debrisCache = out;
  return out;
}

// ---------------------------------------------------------------------------
// Rubble stones and pottery shards
// ---------------------------------------------------------------------------

export interface Stone {
  x: number;
  z: number;
  /** Lift above ground (stones resting on heaps). */
  y: number;
  s: number;
  rot: number;
  tilt: number;
}

/** Whether (x, z) lies in a doorway or right before it. */
function inDoorway(x: number, z: number): boolean {
  return buildings().some((b) => {
    if (Math.abs(x - b.x) + Math.abs(z - b.z) > b.w + b.d) return false;
    const [lx, lz] = toLocal(b, x, z);
    const alongX = b.doorSide === 0 || b.doorSide === 2;
    const out = [-lz - b.d / 2, lx - b.w / 2, lz - b.d / 2, -lx - b.w / 2][b.doorSide];
    return Math.abs((alongX ? lx : lz) - b.doorOffset) < doorWidth(b) / 2 + 0.3 && Math.abs(out) < 1.5;
  });
}

/** Fallen stones: heaped where walls lost height, scattered in the streets. Count scales with quality. */
export function rubbleStones(scale: number): Stone[] {
  const rng = createRng(4404);
  const out: Stone[] = [];
  for (const p of wallPieces()) {
    if (p.tag === 'fieldWall') continue;
    const lost = Math.max(0, p.h0 - p.h) * p.len * p.thick;
    const n = Math.min(26, Math.round(lost * 1.1 * scale));
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    for (let i = 0; i < n; i++) {
      const along = (rng() - 0.5) * (p.len + 1.2);
      const side = rng() < 0.5 ? -1 : 1;
      const out2 = p.thick / 2 + Math.pow(rng(), 1.6) * (p.tag === 'townWall' ? 4.5 : 2.4);
      const lx = along;
      const lz = side * out2;
      const x = p.x + lx * c + lz * s;
      const z = p.z - lx * s + lz * c;
      const heap = Math.max(0, 1 - out2 / 3) * (0.3 + rng() * 0.6) * Math.min(1, lost / 3);
      const size = 0.16 + Math.pow(rng(), 2) * (p.tag === 'townWall' ? 0.55 : 0.34);
      // Only small stones lie in a doorway, so that every house can still be entered.
      const door = inDoorway(x, z);
      out.push({ x, z, y: door ? 0 : heap, s: door ? Math.min(size, 0.2) : size, rot: rng() * 6.28, tilt: rng() * 6.28 });
    }
  }
  // Scattered along the streets.
  for (const path of STREETS) {
    const len = polylineLength(path.pts);
    const n = Math.round((len / 3) * scale);
    for (let i = 0; i < n; i++) {
      const p = pointOnPolyline(path.pts, rng() * len);
      const off = (rng() - 0.5) * path.width * 1.1;
      out.push({ x: p.x - p.tz * off, z: p.z + p.tx * off, y: 0, s: 0.1 + Math.pow(rng(), 2.5) * 0.3, rot: rng() * 6.28, tilt: rng() * 6.28 });
    }
  }
  return out;
}

/** Broken pottery inside the houses (reconstruction of abandoned daily life). */
export function potteryShards(scale: number): Stone[] {
  const rng = createRng(5505);
  const out: Stone[] = [];
  for (const b of buildings()) {
    const n = Math.round((2 + rng() * 5) * scale);
    for (let i = 0; i < n; i++) {
      const [x, z] = toWorld(b, (rng() - 0.5) * (b.w - 1.4), (rng() - 0.5) * (b.d - 1.4));
      out.push({ x, z, y: 0, s: 0.12 + rng() * 0.16, rot: rng() * 6.28, tilt: (rng() - 0.5) * 1.4 });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ground kinds (for painting, footsteps and picking)
// ---------------------------------------------------------------------------

export type GroundKind = 'square' | 'streets' | 'town' | 'road' | 'fields' | 'land';

/** Abandoned field plots (rectangles) west and south of the hill. */
export interface Field {
  x: number;
  z: number;
  w: number;
  d: number;
  rot: number;
}

let fieldCache: Field[] | null = null;

export function fields(): Field[] {
  if (fieldCache) return fieldCache;
  const rng = createRng(6606);
  const out: Field[] = [];
  for (let i = 0; i < 40 && out.length < 16; i++) {
    const a = 1.75 + rng() * 2.6; // west and south-west
    const r = 185 + rng() * 150;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const f = { x, z, w: 34 + rng() * 26, d: 22 + rng() * 18, rot: rng() * Math.PI };
    if (roadDistance(x, z) < Math.max(f.w, f.d) * 0.6 + 6) continue;
    if (Math.hypot(x - LOCATIONS.rest.x, z - LOCATIONS.rest.z) < 50) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 48)) continue;
    out.push(f);
  }
  fieldCache = out;
  return out;
}

export function inField(x: number, z: number, margin = 0): boolean {
  for (const f of fields()) {
    const [lx, lz] = toLocal(f, x, z);
    if (Math.abs(lx) < f.w / 2 + margin && Math.abs(lz) < f.d / 2 + margin) return true;
  }
  return false;
}

export function groundKind(x: number, z: number): GroundKind {
  const r = Math.hypot(x, z);
  if (r < SQUARE_RADIUS) return 'square';
  if (r < TOWN_RADIUS + 3) {
    for (const p of STREETS) if (closestOnPolyline(p.pts, x, z).d < p.width / 2 + 0.3) return 'streets';
    return 'town';
  }
  if (roadDistance(x, z) < ROAD_SW.width / 2 + 0.6) return 'road';
  if (inField(x, z)) return 'fields';
  return 'land';
}

/** Area covered by the painted ground map (streets, roads near the town, paving, fields). */
export const GROUND_MAP = { minX: -400, minZ: -400, size: 800 } as const;

// ---------------------------------------------------------------------------
// Scenery placements
// ---------------------------------------------------------------------------

export interface Placement {
  x: number;
  z: number;
  rot: number;
  scale: number;
}

/** True if (x, z) is inside a building footprint (with margin). */
export function inBuilding(x: number, z: number, margin = 0): boolean {
  for (const b of buildings()) {
    const [lx, lz] = toLocal(b, x, z);
    if (Math.abs(lx) < b.w / 2 + margin && Math.abs(lz) < b.d / 2 + margin) return true;
  }
  return false;
}

function onPath(x: number, z: number, margin: number): boolean {
  for (const p of ALL_PATHS) if (closestOnPolyline(p.pts, x, z).d < p.width / 2 + margin) return true;
  return false;
}

/** Story places kept clear of scattered scenery. */
function nearStory(x: number, z: number, r: number): boolean {
  const L = LOCATIONS;
  for (const p of [L.rest, L.question, L.donkey, L.basket, L.recognition, L.sapling]) if (Math.hypot(x - p.x, z - p.z) < r) return true;
  return false;
}

/** Old olive trees (dry and sparse in the ruins; in leaf when life returns). */
export function olivePlacements(scale: number): Placement[] {
  const rng = createRng(7707);
  const out: Placement[] = [];
  const target = Math.round(150 * scale);
  for (let i = 0; i < target * 6 && out.length < target; i++) {
    // Mostly in a grove around the fields; a few on the slopes and inside the town.
    const zone = rng();
    let x: number;
    let z: number;
    if (zone < 0.65) {
      const a = 1.6 + rng() * 2.9;
      const r = 170 + rng() * 240;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    } else if (zone < 0.9) {
      const a = rng() * Math.PI * 2;
      const r = 95 + rng() * 120;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    } else {
      const a = rng() * Math.PI * 2;
      const r = 16 + rng() * 55;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      if (inBuilding(x, z, 1.2)) continue;
    }
    if (onPath(x, z, 3) || nearStory(x, z, 9) || inField(x, z, -4)) continue;
    if (Math.abs(Math.hypot(x, z) - TOWN_RADIUS) < 5) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 7)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.75 + rng() * 0.6 });
  }
  return out;
}

/** Thorny shrubs and dry bushes. */
export function shrubPlacements(scale: number): Placement[] {
  const rng = createRng(8808);
  const out: Placement[] = [];
  const n = Math.round(700 * scale);
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 10 + Math.pow(rng(), 0.8) * 650;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (onPath(x, z, 1.2) || inBuilding(x, z, 0.4) || nearStory(x, z, 3.5)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.45 + rng() * 0.8 });
  }
  return out;
}

/** Grass tufts (dry, green when life returns): dense near the town and the resting place. */
export function grassPlacements(scale: number): Placement[] {
  const rng = createRng(9909);
  const out: Placement[] = [];
  const n = Math.round(5200 * scale);
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    const nearRest = rng() < 0.18;
    const a = rng() * Math.PI * 2;
    const r = nearRest ? Math.sqrt(rng()) * 45 : 6 + Math.pow(rng(), 1.3) * 420;
    const x = (nearRest ? LOCATIONS.rest.x : 0) + Math.cos(a) * r;
    const z = (nearRest ? LOCATIONS.rest.z : 0) + Math.sin(a) * r;
    if (onPath(x, z, 0.4) || nearStory(x, z, 1.4)) continue;
    if (inBuilding(x, z, -0.6) && rng() < 0.6) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.6 + rng() * 0.8 });
  }
  return out;
}

/** Wild flowers (hidden until life returns). */
export function flowerPlacements(scale: number): Placement[] {
  const rng = createRng(1111);
  const out: Placement[] = [];
  const n = Math.round(2600 * scale);
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    const nearRest = rng() < 0.3;
    const a = rng() * Math.PI * 2;
    const r = nearRest ? 3 + Math.sqrt(rng()) * 60 : 10 + Math.pow(rng(), 1.2) * 360;
    const x = (nearRest ? LOCATIONS.rest.x : 0) + Math.cos(a) * r;
    const z = (nearRest ? LOCATIONS.rest.z : 0) + Math.sin(a) * r;
    if (onPath(x, z, 0.3) || inBuilding(x, z, 0.2) || nearStory(x, z, 1.6)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.7 + rng() * 0.6 });
  }
  return out;
}

/** Boulders and outcrops. */
export function rockPlacements(scale: number): Placement[] {
  const rng = createRng(1212);
  const out: Placement[] = [];
  const n = Math.round(260 * scale);
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = 90 + Math.pow(rng(), 0.7) * 900;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (onPath(x, z, 2) || nearStory(x, z, 6) || inField(x, z, 2)) continue;
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.5 + Math.pow(rng(), 2) * 2.6 });
  }
  return out;
}

/** Positions of the remains of the donkey after the hundred years (relative to the tether point). */
export const REMAINS_SPREAD = 1.6;
