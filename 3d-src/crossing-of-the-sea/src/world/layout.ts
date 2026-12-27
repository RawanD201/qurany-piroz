/**
 * WORLD LAYOUT — the single source of truth for the geography of the scene.
 *
 * Everything here is an ARTISTIC RECONSTRUCTION. The Quran does not specify
 * the crossing location, the width or length of the passage, the depth of the
 * water, the height of the parted water or the layout of the landscape.
 *
 * Coordinate system (metres, right-handed, three.js default):
 *   +y is up, sea level is y = 0.
 *   The passage runs from the departure shore at z = 0 to the far shore at
 *   z = -PASSAGE_LENGTH. We use the "along-passage" coordinate s = -z, so
 *   s = 0 is the departure shore and s = PASSAGE_LENGTH is the far shore.
 *   The departure land (camp, hills, the distant city) lies at s < 0 (z > 0).
 *   The far shore and its mountains lie at s > PASSAGE_LENGTH.
 *   The sea extends to the horizon along ±x.
 *
 * Pure functions only (no three.js) so they can run in tests and workers.
 */
import { clamp, lerp, smoothstep } from '../core/math';
import { fbm2 } from '../core/noise';
import { worldNoise } from '../core/simplex';

// ---------------------------------------------------------------------------
// Passage and sea constants (all artistic choices; see docs/CONTENT-SOURCES.md)
// ---------------------------------------------------------------------------

/** Distance from shore to shore along the passage. */
export const PASSAGE_LENGTH = 3000;
/** Half of the walkable width of the opened passage. */
export const PASSAGE_HALF_WIDTH = 36;
/** Lateral bow of the passage centre-line at mid-crossing. */
export const CORRIDOR_BEND = 70;
/** Height of the parted water above sea level at full opening (26:63 "as a mountain vast" — the number is artistic). */
export const WALL_HEIGHT = 40;
/**
 * Sea-bed depth. The Quran does not name the sea; the depths follow published figures
 * for the Gulf of Suez, the traditional identification ("Bahr al-Qulzum"): mean depth
 * about 40 m, maximum about 70 m. The real gulf is 19-32 km wide; the same cross-gulf
 * profile is compressed here into the 3 km crossing.
 */
export const SEA_MAX_DEPTH = 70;
/** Shape of the cross-gulf profile: depth = SEA_MAX_DEPTH * sin(pi t)^SEABED_SHAPE (mean ~0.59 x max = ~41 m). */
export const SEABED_SHAPE = 1.25;
/** Maximum depth of the passage floor below sea level (mid-crossing): the exposed sea bed. */
export const PATH_MAX_DEPTH = SEA_MAX_DEPTH;
/** The parted water stands at full height from this far out from each shoreline (s). */
export const WATER_EDGE_S = 34;
/**
 * Radius of the rounded ends of the parted water: the end faces stand END_ROUND metres
 * shoreward of WATER_EDGE_S, curve round into the passage walls, and roll over at the crest.
 */
export const END_ROUND = 24;
/** Distance over which the parted water rises to full height at its edge (kept short: a sheer face). */
export const SHORE_RAMP = 0.6;
/** Width (in s) of the soft opening front while the sea is parting. */
export const OPEN_BAND = 420;
/** Width (in s) of the soft closing front while the sea is closing. */
export const CLOSE_BAND = 520;
/** Broad crest of the raised water behind each wall face. */
export const RIDGE_PLATEAU = 26;
/** Distance over which the raised water slopes back down to the sea, like the flank of a mountain. */
export const RIDGE_FALLOFF = 104;
export const SEA_LEVEL = 0;

/** Horizontal half-extent of terrain and water meshes (beyond this, fog fully hides the world). */
export const WORLD_HALF_EXTENT = 12000;
/** Beyond this |x| the land gently sinks below the sea so coastlines never end in a cut edge. */
export const LAND_FADE_START = 6500;

/** Region in which the player may walk (x and s ranges). */
export const WALK_BOUNDS = {
  minX: -760,
  maxX: 760,
  minS: -980,
  maxS: PASSAGE_LENGTH + 640,
} as const;

/** Player eye height above the ground. */
export const EYE_HEIGHT = 1.7;
/** Ground below this height (outside the opened passage) counts as sea and is not walkable. */
export const WADE_LIMIT = -0.45;

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

export const toS = (z: number): number => -z;
export const toZ = (s: number): number => -s;

export interface XZ {
  x: number;
  z: number;
}

/** Named places. y is resolved from terrainHeight() at run time. */
export const LOCATIONS = {
  /** Centre of the encampment (artistic). */
  camp: { x: -70, z: 300 },
  /** The shoreline point where the striking of the sea is represented (no figure is depicted). */
  strikePoint: { x: 0, z: 4 },
  /** Departure shore at the mouth of the passage. */
  southShore: { x: 0, z: 0 },
  /** Elevated hill west of the departure shore — overview viewpoint. */
  southOverlook: { x: -265, z: 120 },
  /** Far shore at the exit of the passage. */
  northShore: { x: 0, z: -PASSAGE_LENGTH },
  /** Calm area on the far shore, used after the crossing. */
  restArea: { x: 55, z: -PASSAGE_LENGTH - 185 },
  /** Hill on the far shore — viewpoint for looking back over the sea. */
  northOverlook: { x: 250, z: -PASSAGE_LENGTH - 110 },
  /** Where the pursuing forces first appear (artistic). */
  pursuerStart: { x: -640, z: 860 },
  /** Pharaoh's city beside its river, far inland (artistic). */
  city: { x: -900, z: 2760 },
} as const satisfies Record<string, XZ>;

export const CAMP_RADIUS = 115;
export const CAMP_BASE_HEIGHT = 4.2;
export const REST_RADIUS = 95;
export const REST_BASE_HEIGHT = 5.5;

// ---------------------------------------------------------------------------
// Passage centre-line and floor
// ---------------------------------------------------------------------------

/** x of the passage centre-line at along-coordinate s (0 outside [0, L] extends straight). */
export function corridorCenterX(s: number): number {
  const t = clamp(s / PASSAGE_LENGTH, 0, 1);
  return CORRIDOR_BEND * Math.sin(Math.PI * t);
}

/** dx/ds of the centre-line (for orienting things along the passage). */
export function corridorSlopeX(s: number): number {
  if (s <= 0 || s >= PASSAGE_LENGTH) return 0;
  return CORRIDOR_BEND * (Math.PI / PASSAGE_LENGTH) * Math.cos((Math.PI * s) / PASSAGE_LENGTH);
}

/** Depth (positive metres) of the sea bed at fraction t (0..1) of the way across the gulf. */
export function gulfDepth(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  return SEA_MAX_DEPTH * Math.pow(Math.sin(Math.PI * t), SEABED_SHAPE);
}

/**
 * Height of the (smooth) passage floor at along-coordinate s: 0 at both shores,
 * shelving gently from each shore to about -PATH_MAX_DEPTH in the middle (see SEA_MAX_DEPTH).
 */
export function passageFloorY(s: number): number {
  if (s <= 0 || s >= PASSAGE_LENGTH) return 0;
  const base = -gulfDepth(s / PASSAGE_LENGTH);
  // Long, gentle undulations of the sea bed along the passage.
  const d = Math.min(s, PASSAGE_LENGTH - s);
  return base + (1.0 * Math.sin(s * 0.011 + 1.3) + 0.6 * Math.sin(s * 0.027)) * smoothstep(0, 400, d);
}

// ---------------------------------------------------------------------------
// Coastlines
// ---------------------------------------------------------------------------

/** Remembers the last few answers: the ground is worked out column by column. */
function remembered(f: (x: number) => number): (x: number) => number {
  const keys = new Float64Array(8).fill(NaN);
  const values = new Float64Array(8);
  let next = 0;
  return (x) => {
    for (let i = 0; i < 8; i++) if (keys[i] === x) return values[i];
    const v = f(x);
    keys[next] = x;
    values[next] = v;
    next = (next + 1) & 7;
    return v;
  };
}

/** s-position of the departure coastline at a given x. Exactly 0 near the passage. */
export const southCoastS = remembered((x: number): number => {
  const w = smoothstep(90, 420, Math.abs(x));
  if (w <= 0) return 0;
  return w * (300 * (fbm2(x * 0.0021 + 3.1, 0.5, 4, 11) - 0.5) + 80 * (fbm2(x * 0.0093 + 11.0, 2.5, 3, 12) - 0.5));
});

/** s-position of the far coastline at a given x. Exactly PASSAGE_LENGTH near the passage. */
export const northCoastS = remembered((x: number): number => {
  const w = smoothstep(90, 420, Math.abs(x));
  if (w <= 0) return PASSAGE_LENGTH;
  return PASSAGE_LENGTH + w * (320 * (fbm2(x * 0.0019 + 7.7, 4.5, 4, 21) - 0.5) + 70 * (fbm2(x * 0.011 + 1.0, 6.5, 3, 22) - 0.5));
});

// ---------------------------------------------------------------------------
// Paths on land (used for terrain smoothing, crowd routes and camera framing)
// ---------------------------------------------------------------------------

/** Footpath from the camp down to the departure shore (x, z pairs). */
export const CAMP_PATH: ReadonlyArray<XZ> = [
  { x: -70, z: 300 },
  { x: -58, z: 230 },
  { x: -38, z: 165 },
  { x: -18, z: 100 },
  { x: -6, z: 45 },
  { x: 0, z: 8 },
];

/** Path from the far shore up to the rest area. */
export const FAR_PATH: ReadonlyArray<XZ> = [
  { x: 0, z: -PASSAGE_LENGTH - 6 },
  { x: 12, z: -PASSAGE_LENGTH - 60 },
  { x: 35, z: -PASSAGE_LENGTH - 125 },
  { x: 55, z: -PASSAGE_LENGTH - 185 },
];

/** Approach of the pursuing forces from the hills to the departure shore. */
export const PURSUER_APPROACH: ReadonlyArray<XZ> = [
  { x: -640, z: 860 },
  { x: -480, z: 650 },
  { x: -330, z: 450 },
  { x: -210, z: 262 },
  { x: -80, z: 100 },
  { x: 0, z: 10 },
];

/** Samples of the passage centre-line (every `step` metres) as x/z points. */
export function passageCenterline(step = 20): XZ[] {
  const pts: XZ[] = [];
  for (let s = 0; s <= PASSAGE_LENGTH + 1e-6; s += step) {
    pts.push({ x: corridorCenterX(s), z: toZ(s) });
  }
  return pts;
}

/** Full route of the Children of Israel: camp -> shore -> passage -> far shore -> rest area. */
export function israeliteRoute(step = 20): XZ[] {
  return [...CAMP_PATH.slice(0, -1), ...passageCenterline(step), ...FAR_PATH.slice(1)];
}

/** Route of the pursuing forces: hills -> shore -> into the passage (up to 70% of its length). */
export function pursuerRoute(step = 20): XZ[] {
  const inside = passageCenterline(step).filter((p) => toS(p.z) <= PASSAGE_LENGTH * 0.7);
  return [...PURSUER_APPROACH.slice(0, -1), ...inside];
}

/** Distance from point to polyline (2D, x/z). */
export function distanceToPolyline(x: number, z: number, pts: ReadonlyArray<XZ>): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const len2 = abx * abx + abz * abz;
    const t = len2 > 0 ? clamp(((x - a.x) * abx + (z - a.z) * abz) / len2, 0, 1) : 0;
    const dx = x - (a.x + abx * t);
    const dz = z - (a.z + abz * t);
    const d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// ---------------------------------------------------------------------------
// Terrain
// ---------------------------------------------------------------------------

/** A rocky headland: broken outline, steep and ledged on its sides, level enough on top to stand on. */
function headland(x: number, z: number, c: XZ, radius: number, height: number): number {
  const dx = x - c.x;
  const dz = z - c.z;
  const d = Math.hypot(dx, dz);
  if (d > radius * 2.6) return 0;
  const warp = 1 + 0.34 * worldNoise.fbm(x * 0.011 + 3, z * 0.011 - 7, 3);
  const r = d / (radius * warp);
  const top = 1 - smoothstep(0.32, 1.45, r);
  // Beds of harder rock stand out as steps.
  const level = top * 5 + worldNoise.noise(x * 0.02, z * 0.02) * 0.35;
  const step = Math.floor(level) + smoothstep(0.25, 0.8, level - Math.floor(level));
  const ledged = lerp(top, clamp(step / 5, 0, 1), 0.55 * smoothstep(0, 0.2, top) * (1 - smoothstep(0.86, 1, top)));
  return height * ledged;
}

// ---------------------------------------------------------------------------
// The valley of the city (ARTISTIC; the passages speak of Pharaoh's rivers
// flowing beneath him, 43:51, and of the gardens, springs, crops and splendid
// dwellings that his people left behind, 26:57-58 and 44:25-27)
// ---------------------------------------------------------------------------

export const PLAIN_Y = 9;
/** Water level of the river. */
export const RIVER_Y = 5.2;
export const RIVER_HALF_WIDTH = 92;

/** z of the middle of the river at a given x; it runs along the coast, far inland. */
export const riverZ = (x: number): number => 3040 + 52 * Math.sin(x / 520 + 0.6) + 16 * Math.sin(x / 170 + 2.0);

/** 0 in the desert .. 1 on the level floor of the valley. */
export function valleyFloor(x: number, z: number): number {
  if (z < 1500) return 0;
  const d = z - riverZ(x);
  const wide = 90 * worldNoise.noise(x * 0.0016, d * 0.0011 + 4);
  return smoothstep(-900 + wide, -540 + wide, d) * (1 - smoothstep(560 + wide, 980 + wide, d));
}

/** 0 on dry land .. 1 in the bed of the river. */
export function riverBed(x: number, z: number): number {
  if (z < 2700 || z > 3400) return 0;
  const d = Math.abs(z - riverZ(x)) + 5 * worldNoise.noise(x * 0.013, z * 0.013);
  return 1 - smoothstep(RIVER_HALF_WIDTH - 16, RIVER_HALF_WIDTH + 12, d);
}

function plainHeight(x: number, z: number): number {
  // Level where the city stands.
  const away = Math.max(Math.abs(x - LOCATIONS.city.x) - 330, Math.abs(z - LOCATIONS.city.z) - 150, 0);
  return PLAIN_Y + (0.12 + 0.78 * smoothstep(0, 90, away)) * worldNoise.fbm(x * 0.0042, z * 0.0042, 3);
}

/** Natural sea-bed height (negative): the cross-gulf profile plus gentle relief. dS, dN = distances to each coast. */
function seabed(x: number, s: number, dS: number, dN: number): number {
  let h = -gulfDepth(dS / (dS + dN));
  h -= 5 * (fbm2(x * 0.004, s * 0.004, 4, 31) - 0.5) * smoothstep(0, 150, Math.min(dS, dN));
  return Math.min(h, 0);
}

function beach(landD: number): number {
  return 2.6 * smoothstep(0, 80, landD) + landD * 0.008;
}

/** Adds the gullies that water has cut into the slopes of a broad shape. */
function eroded(shape: (x: number, y: number) => number, x: number, s: number, h: number, wavelength: number, octaves: number, amount: number): number {
  if (amount < 0.02) return h;
  const e = wavelength * 0.06;
  const gx = (shape(x + e, s) - h) / e;
  const gs = (shape(x, s + e) - h) / e;
  return h + worldNoise.erosion(x, s, gx, gs, wavelength, octaves) * amount;
}

/** Desert hills behind the departure shore. */
const southHills = (x: number, s: number): number => 128 * Math.pow(worldNoise.crests(x * 0.00082 + 2.4, s * 0.00082, 4), 1.35);
/** The mountains beyond the far shore. */
const northHills = (x: number, s: number): number => 66 * worldNoise.crests(x * 0.0019 + 1.3, s * 0.0019, 3);
const northMountains = (x: number, s: number): number => 520 * Math.pow(worldNoise.crests(x * 0.00036 + 5.1, s * 0.00036, 5), 1.7);

function southLand(x: number, z: number, s: number, landD: number): number {
  let h = beach(landD);
  const pathD = distanceToPolyline(x, z, CAMP_PATH);
  const pathSmooth = 0.25 + 0.75 * smoothstep(5, 32, pathD);
  // Long dunes lying across the wind, each with a gentle and a steep side.
  const across = (x * 0.55 - z * 0.83) * 0.021 + 1.7 * worldNoise.noise(x * 0.0031, z * 0.0031);
  const f = across - Math.floor(across);
  const dune = (f < 0.7 ? smoothstep(0, 0.7, f) : 1 - smoothstep(0.7, 1, f)) * (0.5 + 0.5 * worldNoise.noise(x * 0.0048 + 9, z * 0.0048));
  h += (4.6 * dune + 2.2 * (0.6 + worldNoise.fbm(x * 0.0055, s * 0.0055, 3))) * smoothstep(40, 230, landD) * pathSmooth;
  // Hills further inland
  const inland = smoothstep(300, 1050, landD);
  if (inland > 0) h += eroded(southHills, x, s, southHills(x, s), 210, 3, 1.3) * inland;
  // Small-scale undulation
  h += 0.32 * worldNoise.fbm(x * 0.031, s * 0.031, 2) * smoothstep(5, 40, landD) * pathSmooth;
  // Overlook hill
  h += headland(x, z, LOCATIONS.southOverlook, 92, 52) * smoothstep(0, 60, landD);
  // The valley of the city
  const floor = valleyFloor(x, z);
  if (floor > 0) {
    h = lerp(h, plainHeight(x, z), floor);
    const bed = riverBed(x, z);
    if (bed > 0) h = lerp(h, RIVER_Y - 5, bed);
  }
  // Encampment plateau
  const dc = Math.hypot(x - LOCATIONS.camp.x, z - LOCATIONS.camp.z);
  const level = 1 - smoothstep(CAMP_RADIUS * 0.85, CAMP_RADIUS * 1.7, dc);
  if (level > 0) h = lerp(h, CAMP_BASE_HEIGHT + 0.5 * worldNoise.fbm(x * 0.02, z * 0.02, 3), level);
  return h;
}

function northLand(x: number, z: number, s: number, landD: number): number {
  let h = beach(landD);
  const pathD = distanceToPolyline(x, z, FAR_PATH);
  const pathSmooth = 0.3 + 0.7 * smoothstep(5, 30, pathD);
  h += 4.5 * (0.5 + worldNoise.fbm(x * 0.0052 + 20, s * 0.0052, 4)) * smoothstep(25, 220, landD) * pathSmooth;
  // Foothills, then the mountains
  const foot = smoothstep(230, 900, landD);
  if (foot > 0) h += eroded(northHills, x, s, northHills(x, s), 150, 3, 1.2) * foot;
  const high = smoothstep(700, 2600, landD);
  if (high > 0) h += eroded(northMountains, x, s, northMountains(x, s), 760, 3, 1.25) * high;
  h += 0.32 * worldNoise.fbm(x * 0.03, s * 0.03, 2) * smoothstep(5, 40, landD) * pathSmooth;
  h += headland(x, z, LOCATIONS.northOverlook, 84, 50) * smoothstep(0, 60, landD);
  const dr = Math.hypot(x - LOCATIONS.restArea.x, z - LOCATIONS.restArea.z);
  const f = 1 - smoothstep(REST_RADIUS * 0.8, REST_RADIUS * 1.7, dr);
  if (f > 0) h = lerp(h, REST_BASE_HEIGHT + 0.5 * worldNoise.fbm(x * 0.02, z * 0.02, 3), f);
  return h;
}

/**
 * Terrain height (metres) at world x/z. Covers land, beaches and sea bed,
 * including the smooth floor of the passage (the "dry path", 20:77, whose
 * exact form is an artistic reconstruction).
 */
export function terrainHeight(x: number, z: number): number {
  const s = toS(z);
  const dS = s - southCoastS(x);
  const dN = northCoastS(x) - s;

  if (dS > 0 && dN > 0) {
    // Sea bed
    const d = Math.min(dS, dN);
    let h = seabed(x, s, dS, dN);
    const lateral = Math.abs(x - corridorCenterX(s));
    const k = 1 - smoothstep(PASSAGE_HALF_WIDTH + 3, PASSAGE_HALF_WIDTH + 40, lateral);
    if (k > 0) {
      const floor = passageFloorY(s) + 0.3 * (fbm2(x * 0.06, s * 0.06, 3, 61) - 0.5) * smoothstep(0, 30, d);
      h = lerp(h, floor, k);
    }
    return h;
  }
  const land = dS <= 0 ? southLand(x, z, s, -dS) : northLand(x, z, s, -dN);
  const ax = Math.abs(x);
  if (ax <= LAND_FADE_START) return land;
  return lerp(land, Math.min(land, -6), smoothstep(LAND_FADE_START, LAND_FADE_START + 3500, ax));
}

/** Approximate surface normal from central differences. */
export function terrainNormal(x: number, z: number, eps = 0.75): { x: number; y: number; z: number } {
  const hl = terrainHeight(x - eps, z);
  const hr = terrainHeight(x + eps, z);
  const hd = terrainHeight(x, z - eps);
  const hu = terrainHeight(x, z + eps);
  const nx = hl - hr;
  const nz = hd - hu;
  const ny = 2 * eps;
  const len = Math.hypot(nx, ny, nz);
  return { x: nx / len, y: ny / len, z: nz / len };
}

/** True if (x, z) is in the sea area between the two coastlines (regardless of depth). */
export function isSeaArea(x: number, z: number): boolean {
  const s = toS(z);
  return s > southCoastS(x) && s < northCoastS(x);
}

/** Classifies a ground location, used by picking, footsteps and audio. */
export type GroundKind = 'sea' | 'passage' | 'beach' | 'camp' | 'land' | 'hills';

export function groundKind(x: number, z: number): GroundKind {
  const s = toS(z);
  if (isSeaArea(x, z)) {
    const lateral = Math.abs(x - corridorCenterX(s));
    return lateral < PASSAGE_HALF_WIDTH + 2 ? 'passage' : 'sea';
  }
  const h = terrainHeight(x, z);
  if (Math.hypot(x - LOCATIONS.camp.x, z - LOCATIONS.camp.z) < CAMP_RADIUS) return 'camp';
  if (h < 3.2) return 'beach';
  if (h > 25) return 'hills';
  return 'land';
}

// ---------------------------------------------------------------------------
// Encampment layout (deterministic; shared by rendering, collision, effects, audio)
// ---------------------------------------------------------------------------

export interface TentPlacement {
  x: number;
  z: number;
  /** Rotation about y (radians). */
  rotation: number;
  /** Footprint radius used for collision (metres). */
  radius: number;
  /** Overall scale multiplier (1 ~ a tent of about 6 by 4 m). */
  scale: number;
  /** 0..1 used to pick a cloth colour. */
  tint: number;
}

/** Campfire positions (x, z). Fires are lit only at night/dusk. */
export const CAMPFIRES: ReadonlyArray<XZ> = [
  { x: -78, z: 292 },
  { x: -32, z: 330 },
  { x: -112, z: 340 },
  { x: -50, z: 262 },
];

let tentCache: TentPlacement[] | null = null;

/**
 * Tents arranged in loose clusters around the camp centre, leaving the camp
 * path and the fires clear. Deterministic (seeded).
 */
export function campTentLayout(): readonly TentPlacement[] {
  if (tentCache) return tentCache;
  const tents: TentPlacement[] = [];
  let seed = 1234567;
  const rnd = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const { x: cx, z: cz } = LOCATIONS.camp;
  let attempts = 0;
  while (tents.length < 54 && attempts < 4000) {
    attempts++;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * CAMP_RADIUS * 0.95;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    if (distanceToPolyline(x, z, CAMP_PATH) < 10) continue;
    if (CAMPFIRES.some((f) => Math.hypot(f.x - x, f.z - z) < 10)) continue;
    const scale = 0.8 + rnd() * 0.6;
    const radius = 3.1 * scale;
    if (tents.some((t) => Math.hypot(t.x - x, t.z - z) < t.radius + radius + 2.5)) continue;
    tents.push({ x, z, rotation: rnd() * Math.PI * 2, radius, scale, tint: rnd() });
  }
  tentCache = tents;
  return tents;
}
