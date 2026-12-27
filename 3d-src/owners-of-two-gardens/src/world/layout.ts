/**
 * The layout of the estate: two walled vineyards ringed with date palms, the
 * tillage between them, the river running through their midst, the
 * irrigation channels, paths and the surrounding land. Pure functions and
 * data only (no three.js), so the layout is unit-tested.
 *
 * The Quran (18:32–33) says only that one man was given two gardens of
 * grapes, surrounded with date palms, with tillage between them, and that a
 * river was made to gush forth amid them. Everything else here — sizes,
 * walls, gates, rows, trellises, channels, paths, the spring, the hill — is
 * an artistic reconstruction.
 *
 * Coordinates: metres; +x east, +z south (north is -z).
 */
import { clamp, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2 } from '../core/noise';

export const EYE_HEIGHT = 1.62;
/** Walkable area: a disc around the estate. */
export const WALK_CENTER = { x: 0, z: -40 } as const;
export const WALK_RADIUS = 640;

export type XZ = [number, number];

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

// ---------------------------------------------------------------------------
// Polylines
// ---------------------------------------------------------------------------

export interface Polyline {
  id: string;
  width: number;
  pts: XZ[];
  /** Cumulative arc length at each point. */
  cum: number[];
  length: number;
}

export interface PolylineHit {
  d: number;
  u: number;
  x: number;
  z: number;
  tx: number;
  tz: number;
}

export function polyline(id: string, width: number, pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { id, width, pts, cum, length: cum[cum.length - 1] };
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

/** Chaikin-smoothed copy of a polyline's points (keeps the end points). */
function smoothPts(pts: XZ[], iterations = 2): XZ[] {
  let p = pts;
  for (let k = 0; k < iterations; k++) {
    const out: XZ[] = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i];
      const [bx, bz] = p[i + 1];
      out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}

// ---------------------------------------------------------------------------
// The two gardens
// ---------------------------------------------------------------------------

export type GardenId = 'west' | 'east';

export interface Garden {
  id: GardenId;
  rect: Rect;
  /** x of the wall that holds the gate (facing the river). */
  gateX: number;
  /** Direction from the gate into the garden along x (-1 west garden, +1 east garden). */
  inward: -1 | 1;
  /** x of the cross path (runs north–south through the middle). */
  crossX: number;
  /** Arbor (overhead trellis) over the avenue: x range. */
  arborX0: number;
  arborX1: number;
}

/** Half-width of the avenue that runs from each gate along z = 0. */
export const AVENUE_HALF = 2.2;
/** Half-width of the gateway opening (path + channel pass through). */
export const GATE_HALF = 4.3;
/** Arbor posts stand at z = ±ARBOR_HALF. */
export const ARBOR_HALF = 2.55;
export const ARBOR_HEIGHT = 2.75;
/** Spacing between posts along rows and the arbor (m). */
export const POST_SPACING = 3;
/** Distance between vine rows (m). */
export const ROW_SPACING = 3.2;
/** Inset (from the wall) of the two palm rows and of the first vine row. */
export const PALM_INSETS = [5, 11] as const;
export const VINE_INSET = 16;
export const WALL_HEIGHT = 1.25;
export const WALL_THICK = 0.7;

function garden(id: GardenId, rect: Rect): Garden {
  const inward = id === 'west' ? -1 : 1;
  const gateX = id === 'west' ? rect.x1 : rect.x0;
  const farX = id === 'west' ? rect.x0 : rect.x1;
  const a = gateX + inward * 13;
  const b = farX - inward * 13;
  return { id, rect, gateX, inward, crossX: (rect.x0 + rect.x1) / 2, arborX0: Math.min(a, b), arborX1: Math.max(a, b) };
}

export const GARDENS: readonly Garden[] = [garden('west', { x0: -206, x1: -72, z0: -104, z1: 104 }), garden('east', { x0: 72, x1: 206, z0: -100, z1: 108 })];

export function gardenAt(x: number, z: number, margin = 0): Garden | null {
  for (const g of GARDENS) {
    const r = g.rect;
    if (x >= r.x0 - margin && x <= r.x1 + margin && z >= r.z0 - margin && z <= r.z1 + margin) return g;
  }
  return null;
}

/** Distance inside the garden's wall (negative outside). */
export function insetIn(g: Garden, x: number, z: number): number {
  const r = g.rect;
  return Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z);
}

/** The tillage between the gardens (18:32 "and had put between them tillage"). */
export const FIELD: Rect = { x0: -66, x1: 66, z0: -104, z1: 104 };

// ---------------------------------------------------------------------------
// Water: the spring, the river and the channels
// ---------------------------------------------------------------------------

/** Where the river rises (reconstruction: the Quran says only that it was made to gush forth). */
export const SPRING = { x: 10, z: -262 } as const;

export const RIVER = polyline(
  'river',
  8,
  smoothPts([
    [SPRING.x, SPRING.z],
    [6, -215],
    [0, -160],
    [-3, -110],
    [0, -55],
    [2, 0],
    [-1, 55],
    [-4, 110],
    [0, 160],
    [10, 220],
    [26, 290],
    [48, 370],
    [80, 460],
    [120, 560],
    [170, 680],
    [240, 820],
    [330, 980],
    [450, 1180],
  ]),
);

/** Half-width of the river's water at arc length u. */
export function riverHalfWidth(u: number): number {
  return 1.2 + 3.1 * smoothstep(0, 70, u);
}

/** Depth of the riverbed below the banks (m). */
export const RIVER_DEPTH = 1.7;
/** Water surface below the banks when the river is full (m). */
export const RIVER_FREEBOARD = 0.45;

/** The footbridge on the causeway between the gates. */
export const BRIDGE = { x: 2, z: 0, halfLength: 8.5, halfWidth: 1.7 } as const;

export interface Channel extends Polyline {
  /** Order along which water reaches the channel (0 = fed straight from the river). */
  order: number;
  garden: GardenId | null;
}

function channel(id: string, order: number, gardenId: GardenId | null, pts: XZ[]): Channel {
  return { ...polyline(id, 0.8, pts), order, garden: gardenId };
}

/** Channel line north of the avenue (the main channel runs beside the path). */
export const MAIN_CHANNEL_Z = -3.6;

function gardenChannels(g: Garden): Channel[] {
  const r = g.rect;
  const far = g.inward < 0 ? r.x0 + 8 : r.x1 - 8;
  const near = g.gateX + g.inward * 8;
  const i = 8;
  const loop: XZ[] = [
    [near, MAIN_CHANNEL_Z],
    [near, r.z0 + i],
    [far, r.z0 + i],
    [far, r.z1 - i],
    [near, r.z1 - i],
    [near, AVENUE_HALF + 1.6],
  ];
  return [
    channel(`${g.id}-main`, 1, g.id, [
      [g.gateX - g.inward * 1, MAIN_CHANNEL_Z],
      [far, MAIN_CHANNEL_Z],
    ]),
    channel(`${g.id}-cross`, 2, g.id, [
      [g.crossX + 1.9, MAIN_CHANNEL_Z],
      [g.crossX + 1.9, r.z0 + i],
    ]),
    channel(`${g.id}-cross-s`, 2, g.id, [
      [g.crossX + 1.9, AVENUE_HALF + 1.6],
      [g.crossX + 1.9, r.z1 - i],
    ]),
    channel(`${g.id}-ring`, 2, g.id, loop),
  ];
}

/** Intakes from the river to the gates, field channels, and each garden's network. */
export const CHANNELS: readonly Channel[] = (() => {
  const riverAt = (z: number) => closestOnPolyline(RIVER, 2, z).x;
  const out: Channel[] = [
    channel('intake-west', 0, null, [
      [riverAt(MAIN_CHANNEL_Z) - 5, MAIN_CHANNEL_Z],
      [GARDENS[0].gateX + 1, MAIN_CHANNEL_Z],
    ]),
    channel('intake-east', 0, null, [
      [riverAt(MAIN_CHANNEL_Z) + 5, MAIN_CHANNEL_Z],
      [GARDENS[1].gateX - 1, MAIN_CHANNEL_Z],
    ]),
  ];
  for (const z of [-62, 58]) {
    const rx = closestOnPolyline(RIVER, 0, z).x;
    out.push(channel(`field-w${z}`, 1, null, [[rx - 5.5, z], [FIELD.x0 + 3, z]]));
    out.push(channel(`field-e${z}`, 1, null, [[rx + 5.5, z], [FIELD.x1 - 3, z]]));
  }
  for (const g of GARDENS) out.push(...gardenChannels(g));
  return out;
})();

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

function rectLoop(r: Rect, off: number): XZ[] {
  return [
    [r.x0 - off, r.z0 - off],
    [r.x1 + off, r.z0 - off],
    [r.x1 + off, r.z1 + off],
    [r.x0 - off, r.z1 + off],
    [r.x0 - off, r.z0 - off],
  ];
}

export const PATHS: readonly Polyline[] = [
  polyline('causeway', 3.2, [
    [GARDENS[0].gateX, 0],
    [GARDENS[1].gateX, 0],
  ]),
  ...GARDENS.map((g) =>
    polyline(`${g.id}-avenue`, AVENUE_HALF * 2, [
      [g.gateX, 0],
      [g.inward < 0 ? g.rect.x0 + 6 : g.rect.x1 - 6, 0],
    ]),
  ),
  ...GARDENS.map((g) =>
    polyline(`${g.id}-crosspath`, 2.4, [
      [g.crossX, g.rect.z0 + 6],
      [g.crossX, g.rect.z1 - 6],
    ]),
  ),
  ...GARDENS.map((g) => polyline(`${g.id}-outer`, 2.6, rectLoop(g.rect, 3.4))),
  polyline(
    'north-path',
    2.4,
    smoothPts([
      [9, -4],
      [13, -60],
      [15, -140],
      [22, -205],
      [30, -255],
      [36, -296],
      [34, -334],
    ]),
  ),
  polyline(
    'south-road',
    3,
    smoothPts([
      [10, 3],
      [10, 55],
      [7, 108],
      [12, 160],
      [22, 220],
      [38, 290],
      [61, 370],
      [93, 460],
      [133, 560],
      [183, 680],
      [250, 820],
    ]),
  ),
];

export function pathAt(x: number, z: number): { path: Polyline; d: number } | null {
  let best: { path: Polyline; d: number } | null = null;
  for (const p of PATHS) {
    const d = closestOnPolyline(p, x, z).d - p.width / 2;
    if (d < 0 && (!best || d < best.d)) best = { path: p, d };
  }
  return best;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** The hill north of the spring, from which both gardens can be seen. */
export const OVERLOOK = { x: 34, z: -340, radius: 105, height: 26 } as const;

/** The area that is levelled for cultivation. */
const ESTATE: Rect = { x0: -232, x1: 232, z0: -128, z1: 132 };

function estateWeight(x: number, z: number): number {
  const dx = Math.max(ESTATE.x0 - x, 0, x - ESTATE.x1);
  const dz = Math.max(ESTATE.z0 - z, 0, z - ESTATE.z1);
  return 1 - smoothstep(0, 70, Math.hypot(dx, dz));
}

/** Natural ground before the river is cut into it. */
export function baseTerrain(x: number, z: number): number {
  // The land falls gently to the south, the way the river flows.
  let h = -0.012 * z;
  const n = fbm2(x / 230 + 3.1, z / 230 - 1.7, 4, 11);
  const rough = (n - 0.5) * 9 + (fbm2(x / 60, z / 60, 3, 12) - 0.5) * 1.6;
  h += rough * (1 - estateWeight(x, z) * 0.92);
  const r = Math.hypot(x - WALK_CENTER.x, z - WALK_CENTER.z);
  // Low rocky hills around the plain, then mountains on the horizon.
  h += smoothstep(380, 950, r) * ridged2(x / 420 + 7, z / 420 - 2, 5, 13) * 95;
  h += smoothstep(1500, 4200, r) * ridged2(x / 1300 - 3, z / 1300 + 5, 5, 14) * 520;
  // The overlook hill (a smooth dome with some rock).
  const dh = Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z) / OVERLOOK.radius;
  h += OVERLOOK.height * Math.exp(-dh * dh * 2.2) * (0.92 + 0.16 * fbm2(x / 30, z / 30, 2, 15));
  return h;
}

/** Height of the ground at the river banks for arc length u. */
function riverBankHeight(x: number, z: number): number {
  return baseTerrain(x, z);
}

/**
 * Terrain with the river valley cut in. The river's banks slope over a few
 * metres; the bed is RIVER_DEPTH below the natural ground.
 */
export function terrainHeight(x: number, z: number): number {
  const h = baseTerrain(x, z);
  const hit = closestOnPolyline(RIVER, x, z);
  if (hit.d > 16) return h;
  const hw = riverHalfWidth(hit.u);
  // Near the spring the channel starts shallow.
  const depth = RIVER_DEPTH * smoothstep(0, 22, hit.u);
  const k = 1 - smoothstep(hw * 0.55, hw + 4.5, hit.d);
  return h - depth * k;
}

/** Water surface of the full river at arc length u and position. */
export function riverWaterLevel(x: number, z: number): number {
  const hit = closestOnPolyline(RIVER, x, z);
  const bank = riverBankHeight(hit.x, hit.z);
  const depth = RIVER_DEPTH * smoothstep(0, 22, hit.u);
  return bank - Math.min(RIVER_FREEBOARD, depth * 0.6);
}

// ---------------------------------------------------------------------------
// Vines, arbor and palms (placements)
// ---------------------------------------------------------------------------

export interface VineRow {
  garden: GardenId;
  z: number;
  x0: number;
  x1: number;
}

/** Rows of trellised vines running east–west, split by the cross path. */
export function vineRows(): VineRow[] {
  const rows: VineRow[] = [];
  for (const g of GARDENS) {
    const r = g.rect;
    const xa = r.x0 + VINE_INSET;
    const xb = r.x1 - VINE_INSET;
    for (const side of [-1, 1]) {
      for (let k = 0; ; k++) {
        const z = side * (AVENUE_HALF + 3.2 + k * ROW_SPACING);
        if (z < r.z0 + VINE_INSET || z > r.z1 - VINE_INSET) break;
        rows.push({ garden: g.id, z, x0: xa, x1: g.crossX - 2.8 });
        rows.push({ garden: g.id, z, x0: g.crossX + 3.6, x1: xb });
      }
    }
  }
  return rows;
}

export interface Placement {
  x: number;
  z: number;
  rot: number;
  scale: number;
  /** 0..1 per-item random (staggers growth, ruin, sway). */
  r: number;
}

/** Posts along the vine rows (one every POST_SPACING metres). */
export function rowPosts(): Placement[] {
  const rng = createRng(301);
  const out: Placement[] = [];
  for (const row of vineRows()) {
    const n = Math.max(1, Math.round((row.x1 - row.x0) / POST_SPACING));
    for (let i = 0; i <= n; i++) {
      const x = row.x0 + ((row.x1 - row.x0) * i) / n;
      out.push({ x, z: row.z, rot: (rng() - 0.5) * 0.3, scale: 0.95 + rng() * 0.1, r: rng() });
    }
  }
  return out;
}

/** Posts of the arbor on both sides of each avenue. */
export function arborPosts(): Placement[] {
  const rng = createRng(302);
  const out: Placement[] = [];
  for (const g of GARDENS) {
    const n = Math.round((g.arborX1 - g.arborX0) / POST_SPACING);
    for (let i = 0; i <= n; i++) {
      const x = g.arborX0 + ((g.arborX1 - g.arborX0) * i) / n;
      for (const s of [-1, 1]) out.push({ x, z: s * ARBOR_HALF, rot: (rng() - 0.5) * 0.3, scale: 1, r: rng() });
    }
  }
  return out;
}

/** Date palms surrounding each garden (18:32), in one or two rows. */
export function palmPlacements(rows: number): Placement[] {
  const rng = createRng(303);
  const out: Placement[] = [];
  for (const g of GARDENS) {
    const r = g.rect;
    for (let ri = 0; ri < Math.min(2, rows); ri++) {
      const inset = PALM_INSETS[ri];
      const ring = rectLoop({ x0: r.x0 + inset, x1: r.x1 - inset, z0: r.z0 + inset, z1: r.z1 - inset }, 0);
      const pl = polyline('ring', 0, ring);
      const spacing = 7.6;
      const n = Math.floor(pl.length / spacing);
      for (let i = 0; i < n; i++) {
        const p = pointOnPolyline(pl, (i + (ri ? 0.5 : 0)) * spacing);
        // Keep the gateway and the far end of the avenue open.
        if (Math.abs(p.z) < GATE_HALF + 2.5 && Math.abs(p.x - g.gateX) < 16) continue;
        if (Math.abs(p.z) < AVENUE_HALF + 2) continue;
        if (Math.abs(p.x - g.crossX) < 2.4) continue;
        const jx = (rng() - 0.5) * 1.6;
        const jz = (rng() - 0.5) * 1.6;
        out.push({ x: p.x + jx, z: p.z + jz, rot: rng() * Math.PI * 2, scale: 0.82 + rng() * 0.36, r: rng() });
      }
    }
  }
  // A few palms along the river banks near the crossing and the spring.
  for (const [x, z] of [
    [-12, -30],
    [14, 28],
    [-10, 70],
    [16, -96],
    [-13, -150],
    [20, -236],
    [-2, -248],
    [24, -60],
  ] as XZ[]) {
    out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.9 + rng() * 0.3, r: rng() });
  }
  return out;
}

/** Crop tufts across the tillage (density per m², reduced by quality). */
export function cropPlacements(scale: number): Placement[] {
  const rng = createRng(304);
  const out: Placement[] = [];
  const step = 0.95 / Math.sqrt(Math.max(0.05, scale));
  for (let z = FIELD.z0 + 2; z < FIELD.z1 - 2; z += step) {
    for (let x = FIELD.x0 + 2; x < FIELD.x1 - 2; x += step) {
      const px = x + (rng() - 0.5) * step * 0.9;
      const pz = z + (rng() - 0.5) * step * 0.9;
      if (!isCropGround(px, pz)) {
        rng();
        continue;
      }
      out.push({ x: px, z: pz, rot: rng() * Math.PI * 2, scale: 0.8 + rng() * 0.45, r: rng() });
    }
  }
  return out;
}

/** True where crops grow: in the field, off the paths, river banks and channels. */
export function isCropGround(x: number, z: number): boolean {
  if (x < FIELD.x0 + 1 || x > FIELD.x1 - 1 || z < FIELD.z0 + 1 || z > FIELD.z1 - 1) return false;
  const rh = closestOnPolyline(RIVER, x, z);
  if (rh.d < riverHalfWidth(rh.u) + 5.5) return false;
  if (pathAt(x, z) || nearPath(x, z, 0.8)) return false;
  for (const c of CHANNELS) {
    if (c.garden) continue;
    if (closestOnPolyline(c, x, z).d < 1.3) return false;
  }
  return true;
}

function nearPath(x: number, z: number, margin: number): boolean {
  for (const p of PATHS) if (closestOnPolyline(p, x, z).d < p.width / 2 + margin) return true;
  return false;
}

/** Rocks and dry shrubs on the surrounding land (none inside the estate). */
export function scrubPlacements(scale: number): { shrubs: Placement[]; rocks: Placement[] } {
  const rng = createRng(305);
  const shrubs: Placement[] = [];
  const rocks: Placement[] = [];
  const nShrub = Math.round(1400 * scale);
  const nRock = Math.round(900 * scale);
  const place = (n: number, list: Placement[], minR: number, maxR: number, sMin: number, sMax: number) => {
    let guard = 0;
    while (list.length < n && guard++ < n * 20) {
      const a = rng() * Math.PI * 2;
      const rr = minR + Math.sqrt(rng()) * (maxR - minR);
      const x = WALK_CENTER.x + Math.cos(a) * rr;
      const z = WALK_CENTER.z + Math.sin(a) * rr;
      if (estateWeight(x, z) > 0.15) continue;
      if (nearPath(x, z, 1.5)) continue;
      const rh = closestOnPolyline(RIVER, x, z);
      if (rh.d < 9) continue;
      if (Math.hypot(x - SPRING.x, z - SPRING.z) < 8) continue;
      list.push({ x, z, rot: rng() * Math.PI * 2, scale: sMin + rng() * (sMax - sMin), r: rng() });
    }
  };
  place(nShrub, shrubs, 150, 900, 0.5, 1.4);
  place(nRock, rocks, 120, 1200, 0.3, 2.4);
  // The rocks around the spring.
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2;
    const rr = 3 + rng() * 6;
    const x = SPRING.x + Math.cos(a) * rr;
    const z = SPRING.z - 3 + Math.sin(a) * rr * 0.7;
    if (closestOnPolyline(RIVER, x, z).d < 2.4) continue;
    rocks.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.8 + rng() * 1.8, r: rng() });
  }
  return { shrubs, rocks };
}

// ---------------------------------------------------------------------------
// Named places
// ---------------------------------------------------------------------------

export const WEST = GARDENS[0];
export const EAST = GARDENS[1];

export const LOCATIONS = {
  crossing: { x: BRIDGE.x, z: BRIDGE.z },
  westGate: { x: WEST.gateX, z: 0 },
  eastGate: { x: EAST.gateX, z: 0 },
  /** Where the conversation is staged: inside the west garden, under the arbor. */
  talk: { x: WEST.gateX - 22, z: 0 },
  westCross: { x: WEST.crossX, z: 0 },
  eastCross: { x: EAST.crossX, z: 0 },
  overlookTop: { x: OVERLOOK.x, z: OVERLOOK.z + 6 },
  southPlain: { x: 70, z: 330 },
} as const;

/** The figures' workers in the gardens and field (reconstruction). */
export type WorkerTask = 'pick' | 'carry' | 'reap' | 'tend' | 'walkBasket';

export interface WorkerPlacement {
  x: number;
  z: number;
  yawDeg: number;
  task: WorkerTask;
}

export const WORKERS: readonly WorkerPlacement[] = [
  { x: WEST.gateX - 40, z: -5.4 + 0.9, yawDeg: 0, task: 'pick' },
  { x: WEST.gateX - 58, z: 8.6 - 0.9, yawDeg: 180, task: 'pick' },
  { x: WEST.crossX - 18, z: -27.8, yawDeg: 0, task: 'pick' },
  { x: EAST.gateX + 34, z: 5.4 - 0.9, yawDeg: 180, task: 'pick' },
  { x: EAST.crossX + 20, z: -18.2 + 0.9, yawDeg: 0, task: 'pick' },
  { x: -34, z: 24, yawDeg: 40, task: 'reap' },
  { x: -40, z: 30, yawDeg: 70, task: 'reap' },
  { x: 38, z: -38, yawDeg: -120, task: 'reap' },
  { x: -24, z: MAIN_CHANNEL_Z - 1.4, yawDeg: 180, task: 'tend' },
  { x: -50, z: 1.1, yawDeg: 90, task: 'carry' },
  { x: 46, z: -1.0, yawDeg: -90, task: 'carry' },
];

export type GroundKind =
  | 'river'
  | 'spring'
  | 'crossing'
  | 'entrance'
  | 'arbor'
  | 'grapevines'
  | 'datePalms'
  | 'channels'
  | 'tillage'
  | 'overlook'
  | 'surroundings';

/** What lies at a point (for picking, surfaces and footsteps). */
export function groundKind(x: number, z: number): GroundKind {
  if (Math.hypot(x - SPRING.x, z - SPRING.z) < 14) return 'spring';
  if (Math.abs(x - BRIDGE.x) < BRIDGE.halfLength + 2 && Math.abs(z - BRIDGE.z) < 5) return 'crossing';
  const rh = closestOnPolyline(RIVER, x, z);
  if (rh.d < riverHalfWidth(rh.u) + 1.2 && rh.u > 2) return 'river';
  for (const g of GARDENS) {
    if (Math.abs(x - g.gateX) < 7 && Math.abs(z) < GATE_HALF + 3) return 'entrance';
  }
  for (const c of CHANNELS) if (closestOnPolyline(c, x, z).d < 0.9) return 'channels';
  const g = gardenAt(x, z);
  if (g) {
    if (Math.abs(z) <= ARBOR_HALF + 0.6 && x >= g.arborX0 - 1 && x <= g.arborX1 + 1) return 'arbor';
    if (insetIn(g, x, z) < VINE_INSET - 2) return 'datePalms';
    return 'grapevines';
  }
  if (x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1) return 'tillage';
  if (Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z) < OVERLOOK.radius) return 'overlook';
  return 'surroundings';
}

/** Region painted by the ground-map texture. */
export const GROUND_MAP = { minX: -280, minZ: -400, size: 560 } as const;
