/**
 * The single ground function of the world: terrainHeight(x, z).
 *
 *   - Makkah: mountains, valleys and lanes traced from a map (makkahGround.ts).
 *   - The way north: broad heights, coasts and the Dead Sea from a real relief
 *     model, lava fields, sands and sandstone country at their places (relief.ts);
 *     ridges and gullies are drawn, as high as the real land is rugged there.
 *   - Yathrib between its two lava tracts, with Mount Uhud to the north, and level
 *     ground under every other town (townSites.ts).
 *   - Jerusalem: the sanctuary platform (exactly flat), the shallow valley to its
 *     west, the deep Kidron valley to its east and the Mount of Olives beyond,
 *     the Hinnom valley to the south-west and the higher western hill.
 * Everything is deterministic (seeded noise) so every module and test agrees.
 */
import { clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { worldNoise as relief } from '../core/simplex';
import {
  JERUSALEM,
  OVERLOOK,
  PLATFORM,
  RAMP,
  ROCK,
  platformDistance,
  routeAcross,
  routeAlong,
  worldToPlatform,
} from './layout';
import { YATHRIB, placeAt, realAt } from './geography';
import { jordanAt } from './jordan';
import { makkahHeight, makkahOutside } from './makkahGround';
import { HEIGHT_SCALE, SEA_LEVEL, broadAt, lakeLevel, madeOf, newBroad, sceneHeight, type Broad } from './relief';
import { TOWN_SITES, type TownSite } from './townSites';

export { DEAD_SEA_LEVEL, SEA_LEVEL } from './relief';

const noise = new SimplexNoise2D(1715);
const detail = new SimplexNoise2D(3391);

type Shape = (x: number, z: number) => number;

/** Cuts gullies into a smooth shape whose height at (x, z) is h. */
function eroded(shape: Shape, x: number, z: number, h: number, wavelength: number, octaves: number, amount: number): number {
  const e = wavelength * 0.05;
  return h + amount * relief.erosion(x, z, (shape(x + e, z) - h) / e, (shape(x, z + e) - h) / e, wavelength, octaves);
}

// ---------------------------------------------------------------------------
// The country between: broad heights from a real relief model, ridges and gullies drawn
// ---------------------------------------------------------------------------

const broad: Broad = newBroad();
const km: [number, number] = [0, 0];
const river: [number, number] = [0, 0];

/** Rock ridges between the points of the relief model, as high as the land is rugged there: about 0 in the valleys. */
let swell = 0;
function ridges(x: number, z: number): number {
  return swell * (1.95 * Math.pow(relief.crests(x * 0.0015 + 7.1, z * 0.0015 - 3.3, 4), 1.4) - 0.46);
}

/** Old volcanoes on the lava fields, at their places: latitude, longitude, radius, height here. */
const CONES: ReadonlyArray<readonly [number, number, number, number]> = (
  [
    [25.72, 39.94, 105, 40], // Jabal Qidr
    [25.65, 39.97, 120, 34], // Jabal Abyad
    [25.68, 40.03, 100, 28], // Jabal Bayda
    [25.35, 39.72, 110, 34],
    [26.12, 39.95, 120, 36],
    [26.35, 40.15, 105, 32],
    [27.25, 37.2, 150, 54], // Hala-'l Badr
    [27.72, 36.75, 120, 36],
    [23.95, 39.87, 120, 34],
    [23.35, 40.02, 140, 44],
    [22.85, 40.12, 120, 38],
    [22.35, 40.1, 105, 30],
    [25.17, 37.75, 105, 34],
  ] as const
).map(([lat, lon, r, h]) => {
  const [x, z] = placeAt(lat, lon);
  return [x, z, r, h] as const;
});

/** Edges of lava fields and sands wander: where to look them up, in kilometres. */
function frayed(x: number, z: number): [number, number] {
  km[0] += 9 * noise.fbm(x / 330, z / 330, 3);
  km[1] += 9 * noise.fbm(x / 330 + 40, z / 330 - 17, 3);
  return km;
}

/** How far (0..1) a point lies on a lava field. */
export function lavaAt(x: number, z: number): number {
  realAt(x, z, km);
  return madeOf('lava', ...frayed(x, z));
}

/** 0..1 where wind-blown sand or red sandstone covers the ground. */
export function duneZone(x: number, z: number): number {
  realAt(x, z, km);
  frayed(x, z);
  return Math.max(madeOf('dunes', km[0], km[1]), 0.92 * madeOf('sandstone', km[0], km[1]));
}

/** 0..1 where the ground is pale limestone: the hills of Syria. */
export function limestoneAt(x: number, z: number): number {
  realAt(x, z, km);
  return madeOf('limestone', ...frayed(x, z));
}

function lavaField(x: number, z: number, lava: number): number {
  if (lava <= 0) return 0;
  let h = 9 + 5 * noise.ridged(x / 130, z / 130, 3) + 3 * noise.noise(x / 340, z / 340);
  for (const [cx, cz, r, top] of CONES) {
    const d = Math.hypot(x - cx, z - cz) / (r * (1 + 0.08 * noise.noise(x / 60 + cx, z / 60)));
    if (d >= 1) continue;
    const flank = top * Math.pow(1 - d, 1.25) * 1.28;
    const crater = top * (0.62 + 1.5 * Math.max(0, d - 0.1));
    h += Math.min(flank, crater);
  }
  return h * lava;
}

/** Dunes: a long slope up from the west, a steep slip face to the east. */
function dunes(x: number, z: number, zone: number): number {
  if (zone <= 0) return 0;
  const s = routeAlong(x, z);
  const c = routeAcross(x, z);
  const warp = noise.fbm(x / 760, z / 760, 2);
  const height = 22 * (0.35 + 0.65 * smoothstep(-0.5, 0.6, noise.noise(x / 1150 + 8, z / 1150)));
  const p = (c * 0.86 + s * 0.32) / 190 + warp * 2.1;
  const t = p - Math.floor(p);
  const crest = 0.74;
  const face = t < crest ? Math.pow(t / crest, 1.35) : 1 - smoothstep(crest, 1, t);
  // Crests rise and fall along their length.
  const along = 0.62 + 0.38 * Math.sin((s * 0.86 - c * 0.32) / 210 + warp * 5);
  return zone * height * (face * along + 0.18 * noise.noise(x / 60, z / 60) * face);
}

/** Towers and walls of sandstone standing in the sand. */
function sandstone(x: number, z: number, zone: number): number {
  if (zone <= 0) return 0;
  const clear = smoothstep(560, 900, Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z));
  if (clear <= 0) return 0;
  const n = noise.noise(x / 420 + 3.3, z / 420 - 1.2) + 0.36 * noise.noise(x / 150, z / 150) + 0.1 * noise.noise(x / 52, z / 52);
  const wall = smoothstep(0.42, 0.56, n);
  if (wall <= 0) return 0;
  // Ledges on the way up, a gently domed top.
  const steps = wall < 0.55 ? 0.42 * smoothstep(0, 0.4, wall) : 0.42 + 0.58 * smoothstep(0.58, 0.9, wall);
  return zone * clear * steps * (74 + 40 * noise.noise(x / 900, z / 900 + 7) + 10 * noise.noise(x / 90, z / 90));
}

/** The regional landscape (no local shaping). */
function regional(x: number, z: number): number {
  realAt(x, z, km);
  const at = km[0];
  broadAt(at, km[1], broad);
  const [along, across] = frayed(x, z);
  const { sea, lake } = broad;
  const base = sceneHeight(broad.h);
  const lava = madeOf('lava', along, across);
  const sand = madeOf('dunes', along, across);
  const stone = madeOf('sandstone', along, across);
  // Lava and sand have buried the lower hills.
  swell = HEIGHT_SCALE * 1.55 * Math.max(0, broad.rough - 8) * (1 - 0.55 * lava) * (1 - 0.8 * sand) * (1 - 0.25 * stone);
  let h = ridges(x, z);
  if (swell > 2) h = eroded(ridges, x, z, h, 340, 4, 0.8);
  h += base + (3 + 0.05 * swell) * noise.fbm(x / 420, z / 420, 3);
  h += lavaField(x, z, lava) + dunes(x, z, sand) + sandstone(x, z, stone);
  // The mountains of Anatolia beyond the sea are drawn lower, or they would stand there like a wall.
  if (at > 1480 && h > SEA_LEVEL) h = SEA_LEVEL + (h - SEA_LEVEL) * (1 - 0.6 * smoothstep(1480, 1800, at));
  if (sea > 0.02) h = shoreline(x, z, h, sea, SEA_LEVEL);
  if (lake > 0.02) h = shoreline(x, z, h, lake, lakeLevel(at));
  return h;
}

/** Lowers the land to a shore where the map says half the ground is water. */
function shoreline(x: number, z: number, h: number, wet: number, level: number): number {
  const w = shoreAt(x, z, wet);
  // The last stretch before the water is flat.
  const near = smoothstep(0.02, 0.44, w);
  const land = level + 1.6 + Math.max(0, h - level - 1.6) * (1 - near) ** 1.4;
  // Shallows first, then the edge of the reef.
  return land - 4.6 * smoothstep(0.42, 0.62, w) - 22 * smoothstep(0.64, 0.96, w);
}

/** Share of water at a place, with the small bays and points of its shore; the waterline lies near 0.49. */
export function shoreAt(x: number, z: number, wet: number): number {
  return wet + 0.13 * noise.fbm(x / 170, z / 170, 4) * smoothstep(0.02, 0.2, wet) * (1 - smoothstep(0.8, 0.98, wet));
}

// ---------------------------------------------------------------------------
// Yathrib
// ---------------------------------------------------------------------------

/** Turned so that u runs along Mount Uhud, which lies from west-north-west to east-south-east. */
const UHUD = { x: YATHRIB.x + 60, z: YATHRIB.z - 640, turn: 0.3, long: 390, wide: 132, top: 112 } as const;

/** Mount Uhud: a long wall of bare rock, cut by ravines, highest in the middle. */
function uhud(x: number, z: number): number {
  const [dx, dz] = [x - UHUD.x, z - UHUD.z];
  const [c, s] = [Math.cos(UHUD.turn), Math.sin(UHUD.turn)];
  const u = (dx * c + dz * s) / UHUD.long;
  const v = (-dx * s + dz * c) / (UHUD.wide * (1 + 0.16 * noise.noise(x / 170, z / 170)));
  // The bend in its southern face, where the battle of the year 3 AH was fought.
  const bay = 0.34 * Math.exp(-(((u - 0.16) / 0.17) ** 2)) * smoothstep(0, 1, v);
  const d = Math.sqrt(u ** 4 + (v + bay) ** 2 + 0.4 * u * u);
  if (d >= 1) return 0;
  return UHUD.top * Math.pow(1 - d * d, 0.8) * (0.72 + 0.5 * relief.crests(x / 240 + 1.4, z / 240, 3, 0.45));
}

function hillock(x: number, z: number, dx: number, dz: number, r: number, h: number): number {
  const d = Math.hypot(x - YATHRIB.x - dx, z - YATHRIB.z - dz) / (r * (1 + 0.2 * noise.noise(x / 60, z / 60)));
  return d >= 1 ? 0 : h * (1 - d * d) ** 1.1;
}

/** The mountains around the oasis: Uhud in the north, Sal' beside the middle, Ayr in the south-west. */
function yathribMountains(x: number, z: number): number {
  return uhud(x, z) + hillock(x, z, -96, -112, 66, 24) + hillock(x, z, 24, -470, 30, 9) + hillock(x, z, -330, 820, 250, 84) + hillock(x, z, -470, 700, 170, 60);
}

/** How far a point of Yathrib's plain lies on the lava to its east and west. */
export function yathribLava(x: number, z: number): number {
  const [dx, dz] = [x - YATHRIB.x, z - YATHRIB.z];
  if (Math.hypot(dx, dz) > 1500) return 0;
  const rag = 74 * noise.fbm(x / 190, z / 190, 5);
  const far = 190 * noise.fbm(x / 210 + 13, z / 210, 5);
  const span = smoothstep(-450, -330, dz + far) * (1 - smoothstep(500, 800, dz + far));
  const east = smoothstep(308, 336, dx + rag - 0.08 * dz);
  const west = smoothstep(-312, -340, dx + rag + 0.05 * dz) * (1 - smoothstep(-428, -470, dx + far));
  return span * Math.max(east, west);
}

function yathribLocal(x: number, z: number, base: number): number {
  const m = yathribMountains(x, z);
  const lava = yathribLava(x, z);
  let h = m > 0.8 ? eroded(yathribMountains, x, z, m, 170, 4, 0.95) + smoothstep(4, 30, m) * 4 * noise.ridged(x / 44, z / 44, 2) : m;
  h += lava * (7 + 4 * noise.ridged(x / 70, z / 70, 3) + 1.6 * detail.noise(x / 12, z / 12));
  // The valley of al-Aqiq beyond the western lava.
  h -= 6 * Math.exp(-(((x - YATHRIB.x + 610 + 40 * Math.sin(z / 190)) / 42) ** 2));
  // The south, al-Aliyah, lies a little higher.
  return base + 0.016 * (z - YATHRIB.z) + 0.8 * detail.fbm(x / 80, z / 80, 2) + h;
}

let yathribBase = Number.NaN;
function yathribFloor(): number {
  if (Number.isNaN(yathribBase)) {
    broadAt(...realAt(YATHRIB.x, YATHRIB.z), broad);
    yathribBase = sceneHeight(608) * 0.7 + sceneHeight(broad.h) * 0.3;
  }
  return yathribBase;
}

// ---------------------------------------------------------------------------
// Other towns: level ground to build on
// ---------------------------------------------------------------------------

const LEVELLED = TOWN_SITES.filter((t) => t.id !== 'yathrib');
const floors = new Map<TownSite, number>();

/** Height of the ground a town stands on. */
export function townFloor(t: TownSite): number {
  let y = floors.get(t);
  if (y === undefined) {
    // Settlements sit in the lower ground, where the water is.
    const hs: number[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = t.r * (0.3 + 0.9 * ((i * 7) % 24) / 24);
      hs.push(regional(t.x + Math.cos(a) * r, t.z + Math.sin(a) * r));
    }
    hs.sort((a, b) => a - b);
    y = t.port ? SEA_LEVEL + 3.2 : hs[8];
    floors.set(t, y);
  }
  return y;
}

function townGround(x: number, z: number, h: number): number {
  for (const t of LEVELLED) {
    const reach = t.r * 2.3;
    const [dx, dz] = [x - t.x, z - t.z];
    if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
    const r = Math.hypot(dx, dz);
    if (r >= reach) continue;
    const y = townFloor(t) + 0.7 * detail.fbm(x / 60, z / 60, 2) + (t.hill ?? 0) * (1 - smoothstep(t.r * 0.86, t.r * 1.5, r)) + (h - townFloor(t)) * 0.04;
    if (t.port && h < SEA_LEVEL) continue;
    h += (y - h) * (1 - smoothstep(t.r * (t.hill ? 1.55 : 1.06), reach, r));
  }
  return h;
}

// ---------------------------------------------------------------------------
// Jerusalem
// ---------------------------------------------------------------------------

/** Distance from (u, v) to the Hinnom valley curve (platform coordinates). */
function hinnomDistance(u: number, v: number): number {
  // A curve from the west of the city, south around it, to meet the Kidron.
  const pts: ReadonlyArray<readonly [number, number]> = [
    [-620, -60], [-560, 220], [-420, 420], [-160, 520], [120, 520], [330, 430],
  ];
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const abx = bx - ax;
    const abz = bz - az;
    const t = clamp01(((u - ax) * abx + (v - az) * abz) / (abx * abx + abz * abz));
    const d = Math.hypot(u - ax - abx * t, v - az - abz * t);
    if (d < best) best = d;
  }
  return best;
}

/** Natural ground around the platform, before the platform and ramp are cut in. */
function jerusalemNatural(u: number, v: number): number {
  const P = PLATFORM.y;
  let h = P - 18;
  h += 34 * smoothstep(180, 760, -u) * (1 - 0.4 * smoothstep(200, 600, v)); // western hill
  h += 14 * smoothstep(250, 700, -v); // the northern hill
  h -= 9 * Math.exp(-(((u + 205) / 55) ** 2)) * smoothstep(-450, 0, v); // the shallow valley west of the platform
  h -= 58 * Math.exp(-(((u - 330) / 115) ** 2)) * (0.8 + 0.2 * smoothstep(-400, 400, v)); // the Kidron
  h += 96 * Math.exp(-(((u - 790) / (u < 790 ? 270 : 190)) ** 2)); // the Mount of Olives
  h -= 40 * Math.exp(-((hinnomDistance(u, v) / 75) ** 2)); // the Hinnom valley
  h -= 14 * smoothstep(200, 520, v) * smoothstep(-100, 200, u); // the slope south of the platform
  h += 4 * detail.fbm(u / 110, v / 110, 3) + 2 * detail.fbm(u / 30, v / 30, 2);
  // Away from the city: hills rounded by water, and their lower slopes in terraces.
  const far = smoothstep(330, 760, Math.hypot(u, v * 0.7));
  if (far > 0) h += far * 62 * (relief.crests(u / 760 + 4.2, v / 760 - 6.4, 3, 0.4) - 0.45);
  const terraced = smoothstep(250, 420, Math.abs(u)) * (1 - smoothstep(1000, 1500, Math.abs(u)));
  if (terraced > 0) {
    const rise = 2.6;
    const k = h / rise;
    const f = k - Math.floor(k);
    h += terraced * 0.72 * rise * (Math.floor(k) + smoothstep(0.62, 1, f) - k + 0.31);
  }
  // Keep the ground clearly below the platform near its walls.
  const d = platformDistance(u, v);
  const cap = P - 9 - 0.12 * Math.max(0, d - 6);
  if (d < 90) h = Math.min(h, cap + (h - cap) * smoothstep(40, 90, d));
  return h;
}

function jerusalemLocal(u: number, v: number): number {
  const P = PLATFORM.y;
  const natural = jerusalemNatural(u, v);
  const d = platformDistance(u, v);
  // The ramp: climbs from the street to the platform level through the west wall.
  const inRampBand = Math.abs(v - RAMP.v) < RAMP.halfWidth + 1.5;
  const rampStart = -PLATFORM.halfU - RAMP.length;
  if (inRampBand && u < -PLATFORM.halfU + 1 && u > rampStart - 10) {
    // An even slope from the street to the platform, like a causeway over the valley.
    const foot = jerusalemNatural(rampStart, RAMP.v);
    const t = clamp01((u - rampStart) / (-PLATFORM.halfU - PLATFORM.wall - rampStart));
    const ramp = foot + (P - foot) * t;
    const surface = natural + (ramp - natural) * smoothstep(rampStart - 10, rampStart, u);
    const edge = smoothstep(RAMP.halfWidth, RAMP.halfWidth + 1.5, Math.abs(v - RAMP.v));
    return surface + (Math.min(natural, surface) - surface) * edge;
  }
  if (d <= 0.5) {
    // The rock outcrop is a separate mesh; the platform itself is level.
    return P;
  }
  // Inside the thickness of the retaining wall the ground drops (hidden by the wall).
  const k = smoothstep(0.5, PLATFORM.wall - 0.5, d);
  return P + (natural - P) * k;
}

// ---------------------------------------------------------------------------
// The overlook
// ---------------------------------------------------------------------------

/** The knoll's summit: above all the ground within 700 m, so its view is open. */
let overlookTop = Number.NaN;
function overlookSummit(): number {
  if (Number.isNaN(overlookTop)) {
    let m = -Infinity;
    for (let r = 0; r <= 700; r += 70) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        m = Math.max(m, regional(OVERLOOK.x + Math.cos(ang) * r, OVERLOOK.z + Math.sin(ang) * r));
      }
    }
    overlookTop = m + 22;
  }
  return overlookTop;
}

function overlookLocal(x: number, z: number, base: number): number {
  const r = Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z);
  const top = Math.max(base + OVERLOOK.top, overlookSummit());
  const k = 1 - smoothstep(28, OVERLOOK.radius, r);
  const rough = 3.5 * detail.ridged(x / 22, z / 22, 2) * smoothstep(20, 60, r);
  return base + (top - base) * Math.pow(k, 1.15) + rough * k;
}

// ---------------------------------------------------------------------------

/** Height of the ground at (x, z) in metres. */
export function terrainHeight(x: number, z: number): number {
  const out = makkahOutside(x, z);
  if (out <= 0) return makkahHeight(x, z);
  let h = townGround(x, z, regional(x, z));
  if (out < 380) h += (makkahHeight(x, z) - h) * (1 - smoothstep(0, 380, out));

  const ry = Math.hypot(x - YATHRIB.x, (z - YATHRIB.z) * 0.86);
  if (ry < 1350) h += (yathribLocal(x, z, yathribFloor()) - h) * (1 - smoothstep(880, 1350, ry));

  const rj = Math.hypot(x - JERUSALEM.x, z - JERUSALEM.z);
  if (rj < 1500) {
    const [u, v] = worldToPlatform(x, z);
    // East of the Mount of Olives the land falls away to the Jordan.
    // down to the shore of the Dead Sea.
    const w = (1 - smoothstep(1000, 1500, rj)) * (1 - smoothstep(820, 1180, u + 90 * noise.noise(x / 260, z / 260)));
    if (w > 0) {
      // Its hills, drawn larger than they are, end where the real land goes down into the rift.
      broadAt(...realAt(x, z), broad);
      const high = smoothstep(-260, 180, broad.h) * (1 - smoothstep(0, 0.25, broad.lake));
      h += (jerusalemLocal(u, v) - h) * w * (rj < 900 ? 1 : 1 + (high - 1) * smoothstep(900, 1100, rj));
    }
  }

  // The Jordan in its level valley floor.
  const [away, water] = jordanAt(x, z, river);
  if (away < 120) h += (water + 1.6 - 3.6 * (1 - smoothstep(8, 38, away)) - h) * (1 - smoothstep(42, 120, away));

  const ro = Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z);
  if (ro < OVERLOOK.radius + 10) h = overlookLocal(x, z, h);
  return h;
}

/** Broad level of the land, without its hills: where mist would gather. */
export function baseLevel(x: number, z: number): number {
  broadAt(...realAt(x, z), broad);
  const base = broad.sea > 0.3 ? SEA_LEVEL : sceneHeight(broad.h);
  const mk = 1 - smoothstep(700, 2600, Math.hypot(x, z));
  const jr = 1 - smoothstep(900, 2000, Math.hypot(x - JERUSALEM.x, z - JERUSALEM.z));
  return base + (0 - base) * mk + (PLATFORM.y - 55 - base) * jr;
}

/** Approximate slope (rise over run) at (x, z). */
export function terrainSlope(x: number, z: number, eps = 2): number {
  const hx = terrainHeight(x + eps, z) - terrainHeight(x - eps, z);
  const hz = terrainHeight(x, z + eps) - terrainHeight(x, z - eps);
  return Math.hypot(hx, hz) / (2 * eps);
}

/** Height of the top of the rock outcrop at platform coordinates (u, v), or -Infinity outside it. */
export function rockHeight(u: number, v: number): number {
  const du = (u - ROCK.u) / ROCK.rx;
  const dv = (v - ROCK.v) / ROCK.rz;
  const d2 = du * du + dv * dv;
  if (d2 >= 1) return -Infinity;
  return PLATFORM.y + ROCK.height * Math.sqrt(1 - d2) * (0.85 + 0.15 * detail.noise(u / 3, v / 3));
}
