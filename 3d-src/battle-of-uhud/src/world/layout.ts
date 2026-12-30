/**
 * Everything placed in the world, as pure functions (tested, no three.js).
 *
 * Metres, +y up, north = -z, east = +x. The origin is the small hill where
 * the archers were posted (Jabal al-Rumāh, also called ʿAynayn).
 *
 * The land is the one of "Madinah (Yathrib)", in true size: Mount Uhud, the lava,
 * the bed of Qanat and the other valleys, the quarters with their houses, gardens and
 * roads come from ./yathrib (see shared-madinah/ in 3d-src). What is placed here, on that
 * map, is the event: the believers' ranks before the mountain, the archers on the hill,
 * the Quraysh camped on the plain across the valley, and the ways they took. Heights and
 * landmarks are measured; where exactly the ranks and the camp stood, and every
 * house and garden, is reconstruction.
 */
import { clamp, smoothstep } from '../core/math';
import { createRng, ridged2 } from '../core/noise';
import { apart } from '../controls/solid/throng';
import { VALLEYS } from './yathrib/geography';
import { bedAt, curve, gardenAt, landHeight, lavaAt, quarterAt, riseAt, wayEdge } from './yathrib/land';
import { WAYS } from './yathrib/plan';

export type XZ = [number, number];

export const EYE_HEIGHT = 1.65;

/** The archers' hill on the map of Madinah, whose own origin is the site of the Prophet's Mosque. */
export const ORIGIN: XZ = [106, -3895];
/** A point of the map in the metres of this simulation. */
export const here = ([x, z]: readonly [number, number]): XZ => [x - ORIGIN[0], z - ORIGIN[1]];
/** The plain before Uhud lies about 9 m lower than the site of the mosque: raised by this much, it is near 0. */
export const RAISE = 9;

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

/** Placements are deterministic and used by several modules: compute each once. */
const memo = new Map<string, unknown>();
export function once<T>(key: string, make: () => T): T {
  if (!memo.has(key)) memo.set(key, make());
  return memo.get(key) as T;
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
  gorgeMouth: { x: -30, z: -470 },
  gorgeHigh: { x: -195, z: -770 },
  /** Resting place of the fallen (between the hill and the mountain). */
  martyrs: { x: -16, z: -86 },
  qurayshLine: { x: -380, z: -80 },
  qurayshCamp: { x: -830, z: 345 },
  /** Al-Shawt, where about a third turned back (reports cited by Ibn Kathir): on the road just beyond al-Shaykhan. */
  shawt: { x: -328, z: 1355 },
  /** The quarter around the Prophet's Mosque. */
  medina: { x: -106, z: 3895 },
  /** A slope of Uhud above the battlefield (overview). */
  uhudSlope: { x: 230, z: -640 },
} as const;

/** The part of a road of the map that leads from one place on it to another. */
function road(from: XZ, to: XZ): XZ[] {
  for (const w of WAYS) {
    if (!w.road) continue;
    const line = w.line.map(here);
    const at = (p: XZ): number => line.findIndex(([x, z]) => Math.hypot(x - p[0], z - p[1]) < 26);
    const [i, j] = [at(from), at(to)];
    if (i >= 0 && j >= 0 && i !== j) return i < j ? line.slice(i, j + 1) : line.slice(j, i + 1).reverse();
  }
  throw new Error(`no road from ${from.join(',')} to ${to.join(',')}`);
}
/** Where the road to Uhud leaves the one to Syria: the farewell pass (Thaniyyat al-Wadaʿ). */
const FAREWELL = here([-560, -960]);
/** The middle of two quarters south-west of the mosque. */
const ZURAYQ = here([-405, 130]);
const DINAR = here([-700, 800]);

/**
 * From Medina to the foot of Uhud: by the road of the map past the farewell pass and al-Shaykhan, then
 * east of the hill, away from the Quraysh (this last part is a reconstructed line).
 */
export const MARCH_ROUTE = polyline([
  ...road([-124, 3871], FAREWELL),
  ...road(FAREWELL, [-344, 890]).slice(1),
  [-292, 800],
  [-170, 660],
  [-10, 480],
  [120, 320],
  [186, 170],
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

/** The road the Quraysh took away from Uhud: over the plain to the bed of al-ʿAqiq and south along it, towards Mecca (reconstruction). */
export const DEPART_ROUTE = polyline([
  [-830, 345],
  [-1180, 430],
  [-1700, 640],
  [-2300, 1000],
  [-2800, 1500],
  [-3500, 2200],
]);

/** The road out of Medina to the south-west, towards Hamraʾ al-Asad and Mecca: the roads of the map through the quarters of Zurayq and Dinar. */
export const HAMRA_ROAD = polyline(
  ([[-128, 3907], ZURAYQ, DINAR, here([-4600, 1500])] as const).flatMap((p, i, all) => (i ? road(all[i - 1] as XZ, p as XZ).slice(i > 1 ? 1 : 0) : [])),
);

/** The gorge (shiʿb) that opens in the south face of Uhud north of the hill. */
export const GORGE = polyline([
  [-30, -470],
  [-60, -545],
  [-115, -620],
  [-165, -690],
  [-195, -770],
  [-205, -860],
]);

/** The battlefield, from the ranks before the mountain to the camp of the Quraysh. */
export const FIELD = polyline([
  [-20, -200],
  [-380, -80],
  [-830, 330],
]);

const QANAT = VALLEYS.find((v) => v.id === 'qanat')!;
/** Wadi Qanat: the dry, sandy bed that crosses the plain south of the hill, as on the map. */
export const WADI = polyline(curve(QANAT.line, 45, QANAT.half).map(here));

/** Map painted onto the ground (the tracks of the event and trampled earth). */
export const GROUND_MAP = { minX: -1300, minZ: -700, size: 2300 } as const;

/** Free exploration area: an ellipse from the crest of Uhud to Medina. */
export const WALK_AREA = { cx: -100, cz: 1350, rx: 1750, rz: 3050 } as const;
export function insideWalkArea(x: number, z: number): boolean {
  const u = (x - WALK_AREA.cx) / WALK_AREA.rx;
  const v = (z - WALK_AREA.cz) / WALK_AREA.rz;
  return u * u + v * v < 1;
}
/** About how far a place lies beyond it (m); less than 0 within it. */
export function outsideWalkArea(x: number, z: number): number {
  const u = x - WALK_AREA.cx;
  const v = z - WALK_AREA.cz;
  const k = Math.hypot(u / WALK_AREA.rx, v / WALK_AREA.rz);
  return k < 1e-6 ? -WALK_AREA.rx : Math.hypot(u, v) * (1 - 1 / k);
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** How far bare rock rises above the plain at its foot: Uhud, Salʿ, ʿAyr and the mountains around (m). */
export const rockHeight = (x: number, z: number): number => Math.max(0, riseAt(x + ORIGIN[0], z + ORIGIN[1]) - 3.5);

/** Mount Uhud: how far it rises above the plain before it; 0 elsewhere. */
export const uhudHeight = (x: number, z: number): number => (z > -150 ? 0 : rockHeight(x, z) * smoothstep(-150, -260, z));

const FOOT = { from: -3000, step: 25, n: 281 };
/** The southern foot of Mount Uhud (z as a function of x). */
export function uhudFootZ(x: number): number {
  const foot = once('foot', () =>
    Array.from({ length: FOOT.n }, (_, i) => {
      let z = -170;
      while (z > -2400 && uhudHeight(FOOT.from + i * FOOT.step, z) < 3) z -= 15;
      return z;
    }),
  );
  const u = clamp((x - FOOT.from) / FOOT.step, 0, FOOT.n - 1.001);
  const i = Math.floor(u);
  return foot[i] + (foot[i + 1] - foot[i]) * (u - i);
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

/** Metres to the bed of the nearest valley, less than 0 within it. */
export const bedEdge = (x: number, z: number): number => bedAt(x + ORIGIN[0], z + ORIGIN[1]);
/** Metres to the nearest trodden way of the map, less than 0 on it. */
export const wayAt = (x: number, z: number): number => wayEdge(x + ORIGIN[0], z + ORIGIN[1]);
/** 0..1 how much of the ground is a garden or a field. */
export const groveMask = (x: number, z: number): number => gardenAt(x + ORIGIN[0], z + ORIGIN[1]);
/** Metres to the nearest quarter of Medina, less than 0 within it. */
export const quarterEdge = (x: number, z: number): number => quarterAt(x + ORIGIN[0], z + ORIGIN[1]).edge;

/** Depth of the wadi bed below the plain at (x, z), and the distance to its axis. */
export function wadiDepth(x: number, z: number): { depth: number; d: number } {
  const { d } = closestOnPolyline(WADI, x, z);
  return { depth: d > QANAT.half + 30 ? 0 : QANAT.deep * (1 - smoothstep(-2.5, 8, bedEdge(x, z))), d };
}

/** Lava fields (ḥarrāt): rough, dark basalt. */
export const harraMask = (x: number, z: number): number => lavaAt(x + ORIGIN[0], z + ORIGIN[1]);

/** Terrain height (m) at (x, z): the measured land of Medina, with the archers' hill as it is modelled here. */
export const terrainHeight = (x: number, z: number): number => landHeight(x + ORIGIN[0], z + ORIGIN[1], false) + RAISE + hillHeight(x, z);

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
  if (u > 0.5 && u < 30) {
    const g = closestOnPolyline(GORGE, x, z);
    if (g.d < 60) return 'gorge';
  }
  if (u > 5) return 'mountUhud';
  if (hillHeight(x, z) > 1.2) return 'archersHill';
  if (Math.hypot(x - LOCATIONS.qurayshCamp.x, z - LOCATIONS.qurayshCamp.z) < 150) return 'qurayshCamp';
  if (Math.hypot(x - LOCATIONS.shawt.x, z - LOCATIONS.shawt.z) < 70) return 'shawt';
  if (z > 900 && (quarterEdge(x, z) < 0 || groveMask(x, z) > 0.3 || Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z) < 500)) return 'medina';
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

/** Places in the gorge and on its lower western slope (where many gathered, 3:153). */
export function gorgeSlots(n: number): XZ[] {
  const rng = createRng(707);
  const out: XZ[] = [];
  let tries = 0;
  while (out.length < n && tries++ < n * 120) {
    const u = (0.16 + rng() * 0.45) * GORGE.length;
    const p = pointOnPolyline(GORGE, u);
    const lat = (rng() * 1.6 - 1.25) * (26 + 60 * (u / GORGE.length));
    const x = p.x - p.tz * lat;
    const z = p.z + p.tx * lat;
    // Avoid the steepest ground, and what is not on the mountain yet.
    const h0 = terrainHeight(x - 2, z);
    const h1 = terrainHeight(x + 2, z);
    const h2 = terrainHeight(x, z - 2);
    const h3 = terrainHeight(x, z + 2);
    if (Math.hypot(h1 - h0, h3 - h2) / 4 > 0.6 || uhudHeight(x, z) < 1) continue;
    if (out.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 1.6)) continue;
    out.push([x, z]);
  }
  while (out.length < n) out.push([GORGE.pts[1][0] + (rng() - 0.5) * 30, GORGE.pts[1][1] - rng() * 40]);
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

export interface Placement {
  x: number;
  z: number;
  rot: number;
  scale: number;
}

/** Keep scenery off the tracks, the ranks, the houses and gardens, and the steep mountain. */
function clearForScenery(x: number, z: number): boolean {
  if (uhudHeight(x, z) > 40) return false;
  if (wayAt(x, z) < 3 || closestOnPolyline(MARCH_ROUTE, x, z).d < 6) return false;
  if (z > 1000 && (groveMask(x, z) > 0.02 || quarterEdge(x, z) < 12)) return false;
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
        const lat = (rng() < 0.5 ? -1 : 1) * (QANAT.half + rng() * 26);
        x = p.x - p.tz * lat;
        z = p.z + p.tx * lat;
        if (Math.abs(x) > 2200) continue;
      } else {
        x = -1700 + rng() * 3400;
        z = -450 + rng() * 3200;
      }
      if (!clearForScenery(x, z) || harraMask(x, z) > 0.4 || hillHeight(x, z) > 0.5) continue;
      const p = { x, z, rot: rng() * Math.PI * 2, scale: 0.75 + rng() * 0.6 };
      out.push(besideCamp(p, 0.6));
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
      const p = { x, z, rot: rng() * Math.PI * 2, scale: 0.5 + rng() * 0.8 };
      out.push(besideCamp(p, 1.1 * p.scale));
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
        x = -900 + rng() * 2000;
        z = uhudFootZ(x) + (rng() - 0.6) * 200;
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
      const p = { x, z, rot: rng() * Math.PI * 2, scale: (basalt ? 0.6 : 0.8) + rng() * (basalt ? 1.0 : 2.2) };
      out.push({ ...besideCamp(p, 1.4 * p.scale), basalt });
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

interface Taken {
  x: number;
  z: number;
  r: number;
}

/** Tents and camels of the camp, with the room they take up (as many camels as there ever are). */
function campTaken(): Taken[] {
  return once('taken', (): Taken[] => [...campTents().map((t) => ({ x: t.x, z: t.z, r: 3.9 * t.scale })), ...campAnimals(48, 1711).map((a) => ({ x: a.x, z: a.z, r: 2.2 }))]);
}

/** The same with its fires and horses. */
function campAll(): Taken[] {
  return once('all of the camp', (): Taken[] => [...campTaken(), ...campFires().map(([x, z]) => ({ x, z, r: 1 })), ...campHorses(18).map((h) => ({ x: h.x, z: h.z, r: 1.8 }))]);
}

/** Horses tethered at the camp, beside the tents, the camels and the fires. */
export function campHorses(n: number): Placement[] {
  return once(`horses:${n}`, (): Placement[] => {
    const taken = [...campTaken(), ...campFires().map(([x, z]) => ({ x, z, r: 1 }))].map((t) => ({ ...t, rot: 0, scale: 1 }));
    const horses = campAnimals(n, 1712).map((p) => ({ ...p, x: p.x + 30, z: p.z - 40, r: 1.8 }));
    return apart([...taken, ...horses], 1.8, () => false).slice(taken.length);
  });
}

/** Whatever would grow or lie in a tent, or where an animal is tethered, stands beside it. `r`: its half-width. */
function besideCamp(p: Placement, r: number): Placement {
  const c = LOCATIONS.qurayshCamp;
  if (Math.hypot(p.x - c.x, p.z - c.z) > 260) return p;
  let { x, z } = p;
  for (let tries = 0; tries < 30; tries++) {
    const t = campAll().find((o) => Math.hypot(o.x - x, o.z - z) < o.r + r);
    if (!t) break;
    const l = Math.hypot(x - t.x, z - t.z) || 1;
    x = t.x + ((x - t.x) / l) * (t.r + r + 0.3);
    z = t.z + ((z - t.z) / l) * (t.r + r + 0.3);
  }
  return { ...p, x, z };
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
    // Not in a tent, nor under an animal.
    const taken = campTaken();
    return apart([...taken, ...out.map(([x, z]) => ({ x, z, r: 1 }))], 1, () => false)
      .slice(taken.length)
      .map(({ x, z }): XZ => [x, z]);
  });
}
