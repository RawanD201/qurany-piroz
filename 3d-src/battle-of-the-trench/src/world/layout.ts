/**
 * Everything placed in the story, in one file (metres; +Y up; north = -Z; east = +X;
 * origin = the middle of the trench line, north of Mount Sal').
 *
 * The geography is an ARTISTIC RECONSTRUCTION, compressed to a walkable size
 * (real distances are several times larger). It follows the general picture
 * given by the early biographers and later historians of Madinah: the trench
 * across the open northern side of the city between the eastern and western
 * lava fields (harra); the believers' camp with its back to Mount Sal'; the
 * Quraysh camped on the lower, western side and Ghatafan on the upper, eastern
 * side toward Mount Uhud; the strongholds of Banu Qurayza to the south-east.
 * The exact line, length and size of the trench are not known.
 */
import { mulberry32 } from '../core/math';
import { PathXZ, type XZ } from './path';

export const WORLD = {
  /** Detailed terrain disc radius. */
  terrainRadius: 1250,
  /** Low-detail terrain ring out to here. */
  farRadius: 5600,
  /** Free exploration is limited to this distance from the origin. */
  playRadius: 1060,
} as const;

// ---------------------------------------------------------------------------
// The trench
// ---------------------------------------------------------------------------

/**
 * The trench runs west → east along z = trenchZ(x), from the western lava field
 * to the eastern one. North of it is the open plain; south of it (+Z) Madinah.
 */
export const TRENCH = {
  x0: -690,
  x1: 700,
  /** Half width at the rim (m). */
  rim: 4.6,
  /** Half width of the floor (m). */
  floor: 2.6,
  /** Depth at full dig (m). */
  depth: 4.4,
  /** Spoil bank on the south side: inner/outer edge (signed distance, m) and crest height. */
  bankIn: 5.6,
  bankOut: 12.5,
  bankHeight: 1.5,
  /** Length over which the trench shallows out into the lava field at each end. */
  endTaper: 26,
  /** Half width of the corridor covered by the trench mesh (terrain is cut away inside). */
  corridor: 40,
} as const;

/** Centre line of the trench (z) at x. */
export function trenchZ(x: number): number {
  return -40 - 0.00006 * x * x + 10 * Math.sin(x / 170 + 0.6);
}

/** Slope dz/dx of the centre line. */
export function trenchSlope(x: number): number {
  return -0.00012 * x + (10 / 170) * Math.cos(x / 170 + 0.6);
}

/**
 * Ramps cut into the south wall where the diggers climbed out (and where the
 * visitor can walk down). Each is also an inspectable section of the trench.
 */
export const RAMPS: ReadonlyArray<{ x: number; halfLen: number; id: 'trench-rock' | 'trench-earth' | 'trench-guard' }> = [
  { x: -280, halfLen: 7, id: 'trench-rock' },
  { x: 40, halfLen: 7, id: 'trench-earth' },
  { x: 390, halfLen: 7, id: 'trench-guard' },
];

/** Where the hard rock of Sahih al-Bukhari 4101 is placed (a reconstruction). */
export const TRENCH_ROCK: XZ = [-268, trenchZ(-268)];

// ---------------------------------------------------------------------------
// Landforms
// ---------------------------------------------------------------------------

/** Mount Sal' (Sala'): a basalt hill behind the believers' camp. */
export const SAL = { center: [-40, 235] as XZ, rx: 115, rz: 160, height: 64 } as const;

/** Mount Uhud, on the northern horizon. */
export const UHUD = { center: [180, -2150] as XZ, halfLength: 1650, halfDepth: 380, height: 310 } as const;

/** Mount 'Ayr, low on the southern horizon. */
export const AYR = { center: [-200, 3300] as XZ, halfLength: 900, halfDepth: 260, height: 190 } as const;

/** Edge of the eastern lava field (x) at z: east of this is basalt. */
export function harraEastEdge(z: number): number {
  return 700 + 0.22 * Math.max(0, z - 150);
}

/** Edge of the western lava field (x) at z: west of this is basalt. */
export function harraWestEdge(z: number): number {
  return -690 - 0.18 * Math.max(0, z - 150);
}

/** The lava fields reach north as far as this (the plain opens toward Uhud beyond). */
export const HARRA_NORTH = -620;

/** A dry watercourse crossing the plain north of the trench (only a shallow depression). */
export const WADI: readonly XZ[] = [
  [1300, -1150], [800, -980], [420, -930], [80, -820], [-240, -720], [-470, -660], [-760, -640], [-1300, -700],
];

// ---------------------------------------------------------------------------
// Madinah
// ---------------------------------------------------------------------------

export const SETTLEMENT = { center: [70, 560] as XZ, radius: 175 } as const;

/** The mosque: a walled courtyard of mud brick with a shaded area of palm trunks and fronds. */
export const MOSQUE = { center: [52, 548] as XZ, halfX: 17, halfZ: 18 } as const;

export interface HouseDef {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  yaw: number;
  /** Storeys (1 or 2). */
  floors: number;
  /** Has a walled yard. */
  yard: boolean;
  /** Variation seed. */
  seed: number;
}

/** Fortified houses (utum): tall stone towers where families sheltered. */
export const FORTS: ReadonlyArray<{ x: number; z: number; size: number; height: number; yaw: number }> = [
  { x: -150, z: 470, size: 7, height: 11, yaw: 0.2 },
  { x: 250, z: 470, size: 6.5, height: 10, yaw: -0.3 },
  { x: 205, z: 705, size: 7.5, height: 12, yaw: 0.5 },
  { x: -70, z: 720, size: 6.5, height: 10.5, yaw: -0.1 },
  { x: 320, z: 600, size: 6, height: 9.5, yaw: 0.9 },
  { x: -205, z: 610, size: 6.8, height: 11, yaw: 0.35 },
];

/** Tracks (worn paths). */
export const PATHS: ReadonlyArray<readonly XZ[]> = [
  // Settlement → the camp at Sal' (passing east of the hill) → the trench.
  [[60, 520], [95, 410], [100, 300], [80, 130], [55, 40], [40, -14]],
  // Settlement → west of Sal' → the western end.
  [[0, 520], [-170, 400], [-230, 230], [-250, 60], [-280, -12]],
  // Settlement → east → the eastern part of the trench.
  [[130, 540], [300, 380], [380, 160], [390, 5]],
  // Settlement → the strongholds to the south-east.
  [[150, 600], [330, 640], [470, 690], [560, 705]],
  // Settlement → south.
  [[60, 600], [40, 800], [20, 1100]],
  // The northern road across the plain toward Uhud (unused during the siege).
  [[20, -90], [40, -500], [120, -1000], [200, -1500]],
];

/** Houses of the settlement, generated deterministically around the centre and in hamlets. */
export const HOUSES: readonly HouseDef[] = (() => {
  const rand = mulberry32(4151);
  const out: HouseDef[] = [];
  const clusters: Array<{ c: XZ; r: number; n: number }> = [
    { c: SETTLEMENT.center, r: 150, n: 78 },
    { c: [-130, 560], r: 60, n: 14 },
    { c: [250, 560], r: 65, n: 14 },
    { c: [120, 760], r: 60, n: 12 },
    { c: [-60, 680], r: 45, n: 9 },
  ];
  const near = (x: number, z: number, r: number) => out.some((h) => Math.hypot(h.x - x, h.z - z) < r + Math.max(h.halfX, h.halfZ));
  for (const cl of clusters) {
    let placed = 0;
    for (let i = 0; i < cl.n * 40 && placed < cl.n; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * cl.r;
      const x = cl.c[0] + Math.cos(a) * r;
      const z = cl.c[1] + Math.sin(a) * r * 0.85;
      const halfX = 3 + rand() * 3.5;
      const halfZ = 3 + rand() * 3;
      if (Math.abs(x - MOSQUE.center[0]) < MOSQUE.halfX + halfX + 14 && Math.abs(z - MOSQUE.center[1]) < MOSQUE.halfZ + halfZ + 14) continue;
      if (FORTS.some((f) => Math.hypot(f.x - x, f.z - z) < f.size + 12)) continue;
      if (near(x, z, Math.max(halfX, halfZ) + 6)) continue;
      if (onPath(x, z, Math.max(halfX, halfZ) + 3)) continue;
      out.push({ x, z, halfX, halfZ, yaw: (rand() - 0.5) * 0.5 + (rand() < 0.3 ? Math.PI / 2 : 0), floors: rand() < 0.22 ? 2 : 1, yard: rand() < 0.45, seed: Math.floor(rand() * 1e6) });
      placed++;
    }
  }
  return out;
})();

function onPath(x: number, z: number, clearance: number): boolean {
  for (const p of PATHS) {
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i];
      const [bx, bz] = p[i + 1];
      const abx = bx - ax;
      const abz = bz - az;
      const len2 = abx * abx + abz * abz;
      const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / len2));
      if (Math.hypot(x - (ax + abx * t), z - (az + abz * t)) < clearance) return true;
    }
  }
  return false;
}

/** Palm groves (orchards) around the settlement and the strongholds: centre, radii. */
export const GROVES: ReadonlyArray<{ c: XZ; rx: number; rz: number; density: number }> = [
  { c: [70, 560], rx: 330, rz: 260, density: 1 },
  { c: [560, 700], rx: 170, rz: 140, density: 1.2 },
  { c: [-330, 380], rx: 150, rz: 160, density: 0.8 },
  { c: [380, 330], rx: 170, rz: 140, density: 0.8 },
  { c: [100, 900], rx: 300, rz: 160, density: 0.9 },
];

// ---------------------------------------------------------------------------
// The strongholds to the south-east (Quran 33:26)
// ---------------------------------------------------------------------------

export const STRONGHOLDS = {
  center: [565, 705] as XZ,
  /** Enclosure wall half-extents. */
  halfX: 46,
  halfZ: 34,
  yaw: 0.25,
  towers: [
    [-30, -18, 12],
    [26, -20, 14],
    [-28, 20, 11],
    [30, 16, 12.5],
    [0, 2, 15],
  ] as ReadonlyArray<readonly [number, number, number]>,
  /** Gate in the west wall (local x = -halfX). */
  gateLocalZ: 4,
} as const;

// ---------------------------------------------------------------------------
// The camps
// ---------------------------------------------------------------------------

/** The believers' camp between Mount Sal' and the trench. */
export const BELIEVERS_CAMP = { center: [-15, 38] as XZ, halfX: 150, halfZ: 26 } as const;

/** The Quraysh and their allies on the lower (western) side of the plain. */
export const QURAYSH_CAMP = { center: [-470, -560] as XZ, radius: 120 } as const;

/** Ghatafan and their allies on the upper (eastern) side, toward Uhud. */
export const GHATAFAN_CAMP = { center: [430, -700] as XZ, radius: 110 } as const;

/** Routes by which the confederates arrive (and later leave): far end → camp centre. */
export const QURAYSH_ROUTE = new PathXZ([
  [-1350, -1650], [-1100, -1250], [-850, -950], [-640, -720], [-470, -560],
]);
export const GHATAFAN_ROUTE = new PathXZ([
  [1300, -1900], [1080, -1500], [820, -1150], [600, -880], [430, -700],
]);

/** Where the horsemen ride along the far side of the trench, looking for a way across. */
export const PROBE_LINE = { x0: -420, x1: 380, offset: -16 } as const;

/** The small group who turned back toward their homes (33:13): from the bank along the track to the town. */
export const LEAVE_ROUTE = new PathXZ([
  [60, -8], [64, 20], [74, 60], [88, 100], [97, 128],
]);

// ---------------------------------------------------------------------------
// Inspectable places that are not tied to a specific mesh
// ---------------------------------------------------------------------------

export const SPOTS = {
  sal: [SAL.center[0], SAL.center[1] - 20] as XZ,
  harraEast: [790, -200] as XZ,
  harraWest: [-780, -150] as XZ,
  uhud: [UHUD.center[0], UHUD.center[1] + 250] as XZ,
} as const;

/**
 * The direction the great wind blows FROM, as an angle in the XZ plane
 * (radians, 0 = +X, east). The reports call the wind of the Trench al-ṣabā,
 * an easterly wind (Sahih al-Bukhari 1035, 4105), so it blows toward the west.
 */
export const WIND_ANGLE = 0.08;
