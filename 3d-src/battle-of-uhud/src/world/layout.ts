/**
 * Everything placed in the world, as pure functions (tested, no three.js).
 *
 * Metres, +y up, north = -z, east = +x. The origin is the small hill where
 * the archers were posted (Jabal al-Rumāh, also called ʿAynayn).
 *
 * The arrangement follows the general outline of the reports — Mount Uhud to
 * the north with the believers' ranks before it and the mountain at their
 * back, the archers on a small hill nearby, the Quraysh camped on the plain
 * across the valley, Medina to the south — but every distance, angle and
 * landform here is an artistic reconstruction, not a survey.
 */
import { clamp, clamp01, smoothstep } from '../core/math';
import { createRng, fbm2, ridged2, valueNoise2 } from '../core/noise';

export type XZ = [number, number];

export const EYE_HEIGHT = 1.65;

// ---------------------------------------------------------------------------
// Polylines
// ---------------------------------------------------------------------------

export interface Polyline {
  pts: XZ[];
  /** Cumulative arc length at each point. */
  cum: number[];
  length: number;
}

export function polyline(pts: XZ[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, cum, length: cum[cum.length - 1] };
}

/** Point at arc length u (clamped), with the unit tangent. */
export function pointOnPolyline(pl: Polyline, u: number): { x: number; z: number; tx: number; tz: number } {
  const uu = clamp(u, 0, pl.length);
  let i = 1;
  while (i < pl.pts.length - 1 && pl.cum[i] < uu) i++;
  const a = pl.pts[i - 1];
  const b = pl.pts[i];
  const seg = pl.cum[i] - pl.cum[i - 1] || 1;
  const t = clamp((uu - pl.cum[i - 1]) / seg, 0, 1);
  const tx = (b[0] - a[0]) / seg;
  const tz = (b[1] - a[1]) / seg;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, tx, tz };
}

/** Closest point: distance d, arc length u. */
export function closestOnPolyline(pl: Polyline, x: number, z: number): { d: number; u: number } {
  let best = Infinity;
  let bestU = 0;
  for (let i = 1; i < pl.pts.length; i++) {
    const [ax, az] = pl.pts[i - 1];
    const [bx, bz] = pl.pts[i];
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / len2, 0, 1);
    const px = ax + dx * t;
    const pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best) {
      best = d;
      bestU = pl.cum[i - 1] + Math.sqrt(len2) * t;
    }
  }
  return { d: best, u: bestU };
}

/** Sub-path between arc lengths a and b (either direction), offset sideways by `lateral` metres. */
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
// Named places
// ---------------------------------------------------------------------------

/** The archers' hill: a low, elongated rocky hill (reconstructed size). */
export const HILL = { x: 0, z: 0, rot: 0.14, halfLen: 84, halfWidth: 27, height: 15 };

/** Direction the believers faced (towards the Quraysh); the Quraysh faced the opposite way. */
export const FACING: XZ = (() => {
  const dx = -310;
  const dz = 110;
  const l = Math.hypot(dx, dz);
  return [dx / l, dz / l];
})();
/** Unit vector along the ranks (to the believers' left). */
export const ALONG: XZ = [FACING[1], -FACING[0]];

export const LOCATIONS = {
  hill: { x: HILL.x, z: HILL.z },
  /** Centre of the believers' ranks at the foot of Uhud. */
  believers: { x: -70, z: -190 },
  /** Behind the ranks: where the symbolic light is shown during the battle (3:153 "the messenger, in your rear"). */
  command: { x: -42, z: -201 },
  /** Ranks pressed forward during the first encounter. */
  advance: { x: -252, z: -126 },
  /** Mouth and upper end of the gorge (shiʿb) of Uhud. */
  gorgeMouth: { x: -40, z: -286 },
  gorgeHigh: { x: -96, z: -470 },
  /** Resting place of the fallen (between the hill and the mountain). */
  martyrs: { x: -16, z: -86 },
  qurayshLine: { x: -380, z: -80 },
  qurayshCamp: { x: -830, z: 345 },
  /** Al-Shawt, where about a third turned back (reports cited by Ibn Kathir). */
  shawt: { x: 190, z: 760 },
  medina: { x: 430, z: 2980 },
  /** A slope of Uhud above the battlefield (overview). */
  uhudSlope: { x: 210, z: -420 },
} as const;

/** From Medina to the foot of Uhud (reconstructed line). */
export const MARCH_ROUTE = polyline([
  [440, 2720],
  [390, 2220],
  [300, 1650],
  [235, 1160],
  [190, 760],
  [198, 430],
  [214, 170],
  [176, -40],
  [92, -138],
  [-6, -186],
]);
export const U_SHAWT = closestOnPolyline(MARCH_ROUTE, LOCATIONS.shawt.x, LOCATIONS.shawt.z).u;

/** The horsemen's ride round the far side of the hill to the believers' rear (reconstruction). */
export const CAVALRY_ROUTE = polyline([
  [-300, 128],
  [-150, 166],
  [-10, 128],
  [112, 78],
  [150, -18],
  [112, -122],
  [36, -204],
  [-48, -246],
  [-128, -238],
]);

/** The road the Quraysh took away from Uhud (towards Mecca; reconstruction). */
export const DEPART_ROUTE = polyline([
  [-830, 345],
  [-1180, 430],
  [-1700, 520],
  [-2400, 610],
  [-3300, 690],
]);

/** The road out of Medina towards Hamraʾ al-Asad (direction only; reconstruction). */
export const HAMRA_ROAD = polyline([
  [330, 2920],
  [60, 3120],
  [-380, 3420],
  [-980, 3800],
  [-1800, 4300],
  [-2800, 4900],
]);

/** The gorge (shiʿb) cut into the south face of Uhud. */
export const GORGE = polyline([
  [-40, -262],
  [-52, -330],
  [-74, -400],
  [-104, -480],
  [-150, -580],
  [-200, -700],
]);

/** Wadi Qanat: a dry, sandy watercourse across the plain (course reconstructed). */
export const WADI = polyline([
  [2200, 260],
  [1400, 175],
  [820, 150],
  [430, 122],
  [170, 96],
  [-60, 108],
  [-270, 152],
  [-520, 208],
  [-760, 236],
  [-1060, 214],
  [-1500, 152],
  [-2300, 86],
  [-3400, 40],
]);

/** Map painted onto the ground (tracks, sand, trampled earth). */
export const GROUND_MAP = { minX: -1300, minZ: -700, size: 2300 } as const;

/** Free exploration area: an ellipse from the crest of Uhud to Medina. */
export const WALK_AREA = { cx: 0, cz: 950, rx: 1750, rz: 2750 } as const;
export function insideWalkArea(x: number, z: number): boolean {
  const u = (x - WALK_AREA.cx) / WALK_AREA.rx;
  const v = (z - WALK_AREA.cz) / WALK_AREA.rz;
  return u * u + v * v < 1;
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

const UHUD_WEST = -3500;
const UHUD_EAST = 3700;
const UHUD_PEAK = 320;

/** The southern foot of Mount Uhud (z as a function of x). */
export function uhudFootZ(x: number): number {
  const bend = 150 * (1 - Math.cos(clamp(x / 1700, -1.9, 1.9)));
  return -300 - bend + 26 * Math.sin(x / 210 + 0.6) + 14 * Math.sin(x / 87 + 2.1);
}

/** Height of the floor of the gorge at fraction t (0 mouth .. 1 top). */
function gorgeFloor(t: number): number {
  return 3 + 150 * Math.pow(t, 1.35);
}

/** Mount Uhud: a long granite massif with a steep, gullied southern face. */
export function uhudHeight(x: number, z: number): number {
  const foot = uhudFootZ(x);
  const d = foot - z; // metres north of the foot (inside the massif)
  if (d < -70) return 0;
  const ex = smoothstep(UHUD_WEST, UHUD_WEST + 1400, x) * (1 - smoothstep(UHUD_EAST - 1400, UHUD_EAST, x));
  if (ex <= 0) return 0;
  const depth = 1750 + 280 * Math.sin(x / 900 + 0.4);
  const u = d / depth;
  const south = smoothstep(0.0, 0.3, u);
  const north = 1 - smoothstep(0.6, 1.02, u);
  const prof = Math.pow(south, 1.2) * north;
  const peaks = 0.5 + 0.65 * fbm2(x / 950 + 3.1, z / 950 - 1.7, 3, 21);
  const crags = ridged2(x / 260, z / 260, 5, 22);
  const spurs = ridged2(x / 110 + 0.4 * Math.sin(z / 190), z / 430, 4, 23);
  let h = UHUD_PEAK * ex * prof * peaks;
  h += 80 * ex * prof * (crags - 0.42);
  // Spurs and gullies on the lower south face.
  h += 30 * ex * smoothstep(0.0, 0.1, u) * (1 - smoothstep(0.28, 0.6, u)) * (spurs - 0.38);
  // Talus apron at the foot.
  h += 9 * ex * smoothstep(-70, 70, d);
  // The gorge.
  const g = closestOnPolyline(GORGE, x, z);
  if (g.d < 160) {
    const t = clamp(g.u / GORGE.length, 0, 1);
    const w = 26 + 34 * t;
    const valley = gorgeFloor(t) + 16 * (g.d / w) * (g.d / w);
    const k = 1 - smoothstep(w * 1.6, w * 3.4, g.d);
    if (valley < h) h = h + (valley - h) * k;
  }
  return Math.max(0, h);
}

/** The archers' hill. */
export function hillHeight(x: number, z: number): number {
  const c = Math.cos(HILL.rot);
  const s = Math.sin(HILL.rot);
  const dx = x - HILL.x;
  const dz = z - HILL.z;
  const lx = dx * c + dz * s;
  const lz = -dx * s + dz * c;
  const q = (lx / HILL.halfLen) ** 2 + (lz / HILL.halfWidth) ** 2;
  if (q >= 2.2) return 0;
  const core = Math.pow(Math.max(0, 1 - q), 1.25);
  const skirt = 0.16 * Math.max(0, 1 - q / 2.2) ** 2;
  const rough = (ridged2(x / 18, z / 18, 3, 31) - 0.4) * 2.2 * Math.max(0, 1 - q);
  // A slightly flatter top where the archers stood.
  return HILL.height * (Math.min(core, 0.85 + core * 0.15) + skirt) + rough;
}

/** Depth of the wadi bed below the plain at (x, z), and the distance to its axis. */
export function wadiDepth(x: number, z: number): { depth: number; d: number } {
  const { d } = closestOnPolyline(WADI, x, z);
  const w = 15 + 8 * valueNoise2(x / 300, z / 300, 41);
  const depth = 2.3 * (1 - smoothstep(w * 0.7, w * 1.6, d));
  return { depth, d };
}

/** Lava fields (ḥarrāt) east and west of the plain: rough, dark basalt. */
export function harraMask(x: number, z: number): number {
  const east = smoothstep(1250, 1550, x + 220 * Math.sin(z / 640 + 1.2) + 120 * fbm2(x / 400, z / 400, 2, 51)) * smoothstep(-260, 100, z);
  const west = smoothstep(1700, 2050, -x + 200 * Math.sin(z / 560) + 120 * fbm2(x / 380, z / 380, 2, 52)) * smoothstep(500, 900, z);
  return clamp01(Math.max(east, west));
}

/** Low granite outcrops on the plain (centre, radius, height). */
export const OUTCROPS: ReadonlyArray<[number, number, number, number]> = [
  [560, 430, 70, 16],
  [-1280, -110, 90, 24],
  [960, -120, 60, 14],
  [-620, 980, 80, 12],
  [-1050, 1650, 120, 18],
  [880, 1900, 90, 10],
];

function outcropHeight(x: number, z: number): number {
  let h = 0;
  for (const [cx, cz, r, hh] of OUTCROPS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d > r * 1.6) continue;
    const k = Math.max(0, 1 - (d / (r * (0.85 + 0.3 * valueNoise2(x / 40, z / 40, 61)))) ** 2);
    h = Math.max(h, hh * k * (0.7 + 0.6 * ridged2(x / 30, z / 30, 3, 62)));
  }
  return h;
}

/** Distant ranges on the horizon. */
function horizonHeight(x: number, z: number): number {
  const r = Math.hypot(x - 0, z - 1300);
  if (r < 4200) return 0;
  const k = smoothstep(4200, 6400, r);
  return k * (120 + 260 * ridged2(x / 950, z / 950, 4, 71));
}

/** Flattening around the oasis of Medina. */
function medinaFlat(x: number, z: number): number {
  return 1 - smoothstep(700, 1200, Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z));
}

/** Terrain height (m) at (x, z). */
export function terrainHeight(x: number, z: number): number {
  // The plain: gentle undulation, rising slightly towards the mountain (alluvial fans).
  const foot = uhudFootZ(x);
  const toFoot = z - foot; // metres south of the foot
  let h = 2.6 * fbm2(x / 320, z / 320, 3, 11) + 1.2 * fbm2(x / 90, z / 90, 2, 12);
  h += 9 * (1 - smoothstep(0, 520, toFoot)) * smoothstep(-3600, -2400, x) * (1 - smoothstep(2600, 3800, x));
  const wd = wadiDepth(x, z);
  h -= wd.depth;
  const flat = medinaFlat(x, z);
  h += (1 - flat) * outcropHeight(x, z);
  const harra = harraMask(x, z) * (1 - flat * 0.8);
  if (harra > 0) h += harra * (3.5 + 5 * fbm2(x / 55, z / 55, 3, 81) + 2.5 * ridged2(x / 14, z / 14, 2, 82));
  h += hillHeight(x, z);
  h += uhudHeight(x, z);
  h += horizonHeight(x, z);
  return h;
}

/** Which kind of ground is at (x, z) — for picking and footstep sounds. */
export type GroundKind =
  | 'mountUhud'
  | 'gorge'
  | 'archersHill'
  | 'wadi'
  | 'qurayshCamp'
  | 'route'
  | 'shawt'
  | 'medina'
  | 'hamraRoad'
  | 'martyrs'
  | 'believersPosition'
  | 'cavalryRoute'
  | 'battlePlain';

export function groundKind(x: number, z: number, memorial = false): GroundKind {
  if (memorial && Math.hypot(x - LOCATIONS.martyrs.x, z - LOCATIONS.martyrs.z) < 26) return 'martyrs';
  const u = uhudHeight(x, z);
  if (u > 6) {
    const g = closestOnPolyline(GORGE, x, z);
    return g.d < 55 && g.u < GORGE.length * 0.85 ? 'gorge' : 'mountUhud';
  }
  if (hillHeight(x, z) > 1.2) return 'archersHill';
  if (Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z) < 900) return 'medina';
  if (Math.hypot(x - LOCATIONS.qurayshCamp.x, z - LOCATIONS.qurayshCamp.z) < 150) return 'qurayshCamp';
  if (Math.hypot(x - LOCATIONS.shawt.x, z - LOCATIONS.shawt.z) < 70) return 'shawt';
  if (wadiDepth(x, z).depth > 0.8) return 'wadi';
  if (closestOnPolyline(MARCH_ROUTE, x, z).d < 7) return 'route';
  if (closestOnPolyline(HAMRA_ROAD, x, z).d < 9) return 'hamraRoad';
  const b = LOCATIONS.believers;
  const lx = (x - b.x) * ALONG[0] + (z - b.z) * ALONG[1];
  const lf = (x - b.x) * FACING[0] + (z - b.z) * FACING[1];
  if (Math.abs(lx) < 95 && lf > -40 && lf < 25) return 'believersPosition';
  if (closestOnPolyline(CAVALRY_ROUTE, x, z).d < 14) return 'cavalryRoute';
  return 'battlePlain';
}

// ---------------------------------------------------------------------------
// Formations (deterministic slot generators)
// ---------------------------------------------------------------------------

/** Faces direction (dx, dz): heading for a model whose forward is -z. */
export function headingFor(dx: number, dz: number): number {
  return Math.atan2(-dx, -dz);
}

/**
 * Jittered positions filling a rectangle centred on (cx, cz), `width` along
 * the ranks and `depth` front to back, for `n` people.
 */
export function rankSlots(n: number, cx: number, cz: number, width: number, depth: number, seed: number): XZ[] {
  const rng = createRng(seed);
  const out: XZ[] = [];
  if (n <= 0) return out;
  const aspect = width / Math.max(1, depth);
  const cols = Math.max(1, Math.round(Math.sqrt(n * aspect)));
  const rows = Math.max(1, Math.ceil(n / cols));
  const sx = width / cols;
  const sz = depth / rows;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const a = -width / 2 + (c + 0.5 + (rng() - 0.5) * 0.55) * sx;
    const f = depth / 2 - (r + 0.5 + (rng() - 0.5) * 0.45) * sz;
    out.push([cx + ALONG[0] * a + FACING[0] * f, cz + ALONG[1] * a + FACING[1] * f]);
  }
  return out;
}

/** Random positions in an ellipse (stratified), avoiding the hill and the steep mountain. */
export function scatterSlots(n: number, cx: number, cz: number, rx: number, rz: number, seed: number, minGap = 1.2): XZ[] {
  const rng = createRng(seed);
  const out: XZ[] = [];
  let tries = 0;
  while (out.length < n && tries++ < n * 80) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng());
    const x = cx + Math.cos(a) * r * rx;
    const z = cz + Math.sin(a) * r * rz;
    if (hillHeight(x, z) > 4 || uhudHeight(x, z) > 14) continue;
    if (out.some(([ox, oz]) => Math.abs(ox - x) < minGap && Math.abs(oz - z) < minGap)) continue;
    out.push([x, z]);
  }
  while (out.length < n) out.push([cx + (rng() - 0.5) * rx, cz + (rng() - 0.5) * rz]);
  return out;
}

/** Places on the hill's crest for the archers, facing the plain. */
export function hillSlots(n: number): XZ[] {
  const rng = createRng(505);
  const out: XZ[] = [];
  const c = Math.cos(HILL.rot);
  const s = Math.sin(HILL.rot);
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const lx = (t - 0.5) * HILL.halfLen * 1.3 + (rng() - 0.5) * 3;
    const lz = -HILL.halfWidth * 0.18 + (rng() - 0.5) * HILL.halfWidth * 0.5;
    out.push([HILL.x + lx * c - lz * s, HILL.z + lx * s + lz * c]);
  }
  return out;
}

/** Places on the lower slopes either side of the gorge (where many gathered, 3:153). */
export function gorgeSlots(n: number): XZ[] {
  const rng = createRng(707);
  const out: XZ[] = [];
  let tries = 0;
  while (out.length < n && tries++ < n * 120) {
    const u = (0.12 + rng() * 0.45) * GORGE.length;
    const p = pointOnPolyline(GORGE, u);
    const lat = (rng() - 0.5) * 2 * (18 + 40 * (u / GORGE.length));
    const x = p.x - p.tz * lat;
    const z = p.z + p.tx * lat;
    // Avoid the steepest ground.
    const h0 = terrainHeight(x - 2, z);
    const h1 = terrainHeight(x + 2, z);
    const h2 = terrainHeight(x, z - 2);
    const h3 = terrainHeight(x, z + 2);
    if (Math.hypot(h1 - h0, h3 - h2) / 4 > 0.75) continue;
    if (out.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 1.6)) continue;
    out.push([x, z]);
  }
  while (out.length < n) out.push([LOCATIONS.gorgeMouth.x + (rng() - 0.5) * 30, LOCATIONS.gorgeMouth.z - rng() * 40]);
  return out;
}

/** People standing in a loose arc facing the resting place of the fallen. */
export function gatheredSlots(n: number): XZ[] {
  const rng = createRng(909);
  const out: XZ[] = [];
  const m = LOCATIONS.martyrs;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 0.95 + (i / Math.max(1, n - 1)) * Math.PI * 0.9 + (rng() - 0.5) * 0.05;
    const r = 24 + (i % 3) * 2.2 + rng() * 1.6;
    out.push([m.x + Math.cos(a) * r, m.z + Math.sin(a) * r * 0.85 - 6]);
  }
  return out;
}

/** Column positions: arc length behind the head and sideways offset, three abreast. */
export function columnSlot(index: number, abreast = 3, rowGap = 2.1, colGap = 1.15): { back: number; lateral: number } {
  const row = Math.floor(index / abreast);
  const col = index % abreast;
  return { back: row * rowGap, lateral: (col - (abreast - 1) / 2) * colGap };
}

// ---------------------------------------------------------------------------
// Scenery placements
// ---------------------------------------------------------------------------

/** Placements are deterministic and used by several modules: compute each once. */
const memo = new Map<string, unknown>();
function once<T>(key: string, make: () => T): T {
  if (!memo.has(key)) memo.set(key, make());
  return memo.get(key) as T;
}

export interface Placement {
  x: number;
  z: number;
  rot: number;
  scale: number;
}

/** Keep scenery off the tracks, the ranks and the steep mountain. */
function clearForScenery(x: number, z: number): boolean {
  if (uhudHeight(x, z) > 40) return false;
  if (closestOnPolyline(MARCH_ROUTE, x, z).d < 6) return false;
  if (closestOnPolyline(HAMRA_ROAD, x, z).d < 6) return false;
  const b = LOCATIONS.believers;
  if (Math.hypot(x - b.x, z - b.z) < 110) return false;
  if (Math.hypot(x - LOCATIONS.qurayshLine.x, z - LOCATIONS.qurayshLine.z) < 200) return false;
  if (Math.hypot(x - LOCATIONS.advance.x, z - LOCATIONS.advance.z) < 90) return false;
  if (Math.hypot(x - LOCATIONS.qurayshCamp.x, z - LOCATIONS.qurayshCamp.z) < 130) return false;
  if (Math.hypot(x - LOCATIONS.martyrs.x, z - LOCATIONS.martyrs.z) < 40) return false;
  if (closestOnPolyline(CAVALRY_ROUTE, x, z).d < 12) return false;
  return true;
}

/** Umbrella acacias: sparse on the plain, more along the wadi. */
export function acaciaPlacements(scale: number): Placement[] {
  return once(`acacia:${scale}`, (): Placement[] => {
    const rng = createRng(1201);
    const out: Placement[] = [];
    const target = Math.round(260 * scale);
    let tries = 0;
    while (out.length < target && tries++ < target * 40) {
      const nearWadi = rng() < 0.55;
      let x: number;
      let z: number;
      if (nearWadi) {
        const p = pointOnPolyline(WADI, rng() * WADI.length);
        const lat = (rng() - 0.5) * 70;
        x = p.x - p.tz * lat;
        z = p.z + p.tx * lat;
      } else {
        x = -1700 + rng() * 3400;
        z = -450 + rng() * 2600;
      }
      if (!clearForScenery(x, z) || harraMask(x, z) > 0.4 || hillHeight(x, z) > 0.5) continue;
      if (Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z) < 700) continue;
      out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.75 + rng() * 0.6 });
    }
    return out;
  });
}

/** Low desert shrubs. */
export function shrubPlacements(scale: number): Placement[] {
  return once(`shrub:${scale}`, (): Placement[] => {
    const rng = createRng(1301);
    const out: Placement[] = [];
    const target = Math.round(1500 * scale);
    let tries = 0;
    while (out.length < target && tries++ < target * 20) {
      const r = Math.pow(rng(), 0.8) * 1500;
      const a = rng() * Math.PI * 2;
      const x = -150 + Math.cos(a) * r * 1.3;
      const z = 300 + Math.sin(a) * r;
      if (!clearForScenery(x, z) || uhudHeight(x, z) > 12) continue;
      out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.5 + rng() * 0.8 });
    }
    return out;
  });
}

/** Boulders: granite at the foot of Uhud and on the hill, basalt in the lava fields. */
export function boulderPlacements(scale: number): Array<Placement & { basalt: boolean }> {
  return once(`boulder:${scale}`, (): Array<Placement & { basalt: boolean }> => {
    const rng = createRng(1401);
    const out: Array<Placement & { basalt: boolean }> = [];
    const target = Math.round(700 * scale);
    let tries = 0;
    while (out.length < target && tries++ < target * 30) {
      const k = rng();
      let x: number;
      let z: number;
      if (k < 0.55) {
        x = -1400 + rng() * 2600;
        z = uhudFootZ(x) + (rng() - 0.25) * 200;
      } else if (k < 0.7) {
        x = HILL.x + (rng() - 0.5) * HILL.halfLen * 2.2;
        z = HILL.z + (rng() - 0.5) * HILL.halfWidth * 2.4;
      } else {
        x = -1800 + rng() * 3600;
        z = -200 + rng() * 2600;
        if (harraMask(x, z) < 0.5) continue;
      }
      if (!clearForScenery(x, z)) continue;
      if (Math.hypot(x - HILL.x, z - HILL.z) < 30 && rng() < 0.7) continue; // keep the crest open
      const basalt = harraMask(x, z) > 0.5;
      out.push({ x, z, rot: rng() * Math.PI * 2, scale: (basalt ? 0.6 : 0.8) + rng() * (basalt ? 1.0 : 2.2), basalt });
    }
    return out;
  });
}

/** Date palms in the oasis of Medina. */
export function palmPlacements(scale: number): Placement[] {
  return once(`palm:${scale}`, (): Placement[] => {
    const rng = createRng(1501);
    const out: Placement[] = [];
    const target = Math.round(900 * scale);
    const m = LOCATIONS.medina;
    let tries = 0;
    while (out.length < target && tries++ < target * 20) {
      const a = rng() * Math.PI * 2;
      const r = 140 + Math.sqrt(rng()) * 760;
      const x = m.x + Math.cos(a) * r * 1.25;
      const z = m.z + Math.sin(a) * r * 0.9;
      // Groves come in clusters.
      if (valueNoise2(x / 160, z / 160, 1502) < 0.42) continue;
      if (closestOnPolyline(MARCH_ROUTE, x, z).d < 10 || closestOnPolyline(HAMRA_ROAD, x, z).d < 10) continue;
      out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.8 + rng() * 0.45 });
    }
    return out;
  });
}

/** Houses of Medina (reconstruction: low mud-brick houses and a few tower-houses). */
export interface HousePlacement {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rot: number;
  tower: boolean;
}

export function medinaHouses(): HousePlacement[] {
  return once(`houses`, (): HousePlacement[] => {
    const rng = createRng(1601);
    const out: HousePlacement[] = [];
    const m = LOCATIONS.medina;
    let tries = 0;
    while (out.length < 170 && tries++ < 6000) {
      // Several hamlets rather than one walled town.
      const cluster = Math.floor(rng() * 6);
      const ca = (cluster / 6) * Math.PI * 2 + 0.4;
      const cr = cluster === 0 ? 0 : 330 + rng() * 140;
      const cx = m.x + Math.cos(ca) * cr;
      const cz = m.z + Math.sin(ca) * cr * 0.8;
      const x = cx + (rng() - 0.5) * 130;
      const z = cz + (rng() - 0.5) * 110;
      if (closestOnPolyline(MARCH_ROUTE, x, z).d < 12 || closestOnPolyline(HAMRA_ROAD, x, z).d < 12) continue;
      const tower = rng() < 0.08;
      const w = tower ? 7 : 6 + rng() * 9;
      const d = tower ? 7 : 5 + rng() * 8;
      if (out.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 + 3 && Math.abs(o.z - z) < (o.d + d) / 2 + 3)) continue;
      out.push({ x, z, w, d, h: tower ? 9 + rng() * 3 : 2.8 + rng() * 1.2, rot: (rng() - 0.5) * 0.5, tower });
    }
    return out;
  });
}

/** Tents of the Quraysh camp (reconstruction). */
export function campTents(): Placement[] {
  return once(`tents`, (): Placement[] => {
    const rng = createRng(1701);
    const out: Placement[] = [];
    const c = LOCATIONS.qurayshCamp;
    let tries = 0;
    while (out.length < 34 && tries++ < 2000) {
      const a = rng() * Math.PI * 2;
      const r = 20 + Math.sqrt(rng()) * 105;
      const x = c.x + Math.cos(a) * r * 1.2;
      const z = c.z + Math.sin(a) * r * 0.8;
      if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 13)) continue;
      out.push({ x, z, rot: rng() * 0.6 - 0.3 + (rng() < 0.5 ? 0 : Math.PI / 2), scale: 0.85 + rng() * 0.4 });
    }
    return out;
  });
}

/** Camels and horses tethered at the camp. */
export function campAnimals(n: number, seed: number): Placement[] {
  return once(`animals:${n}:${seed}`, (): Placement[] => {
    const rng = createRng(seed);
    const out: Placement[] = [];
    const c = LOCATIONS.qurayshCamp;
    const tents = campTents();
    let tries = 0;
    while (out.length < n && tries++ < n * 60) {
      const a = rng() * Math.PI * 2;
      const r = 60 + Math.sqrt(rng()) * 120;
      const x = c.x - 40 + Math.cos(a) * r * 1.3;
      const z = c.z + 30 + Math.sin(a) * r * 0.8;
      if (tents.some((t) => Math.hypot(t.x - x, t.z - z) < 8)) continue;
      if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 3.5)) continue;
      out.push({ x, z, rot: rng() * Math.PI * 2, scale: 0.9 + rng() * 0.2 });
    }
    return out;
  });
}

/** Simple, unmarked stones where the fallen were buried (number and arrangement not represented). */
export function memorialStones(): Placement[] {
  return once(`stones`, (): Placement[] => {
    const rng = createRng(1801);
    const out: Placement[] = [];
    const m = LOCATIONS.martyrs;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        if (rng() < 0.12) continue;
        const lx = (c - 3) * 3.2 + (rng() - 0.5) * 0.8;
        const lz = (r - 1.5) * 3.4 + (rng() - 0.5) * 0.6;
        out.push({ x: m.x + lx, z: m.z + lz, rot: 0.2 + (rng() - 0.5) * 0.25, scale: 0.8 + rng() * 0.4 });
      }
    }
    return out;
  });
}

/** Campfire positions at the Quraysh camp (night only). */
export function campFires(): XZ[] {
  return once(`fires`, (): XZ[] => {
    const rng = createRng(1901);
    const c = LOCATIONS.qurayshCamp;
    const out: XZ[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rng() * 0.4;
      const r = 30 + rng() * 80;
      out.push([c.x + Math.cos(a) * r * 1.2, c.z + Math.sin(a) * r * 0.8]);
    }
    return out;
  });
}
