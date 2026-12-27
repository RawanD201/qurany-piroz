/**
 * World layout — the single source of truth for where things are.
 *
 * EVERYTHING HERE IS AN ARTISTIC RECONSTRUCTION. The Quran does not describe the
 * settlement, its geography, the distances involved, or the ark's dimensions.
 * Mount al-Judi is named in Quran 11:44, but its identification is debated; it is
 * placed close by here purely so that it can be seen.
 *
 * Conventions: metres, +Y up, north = -Z, east = +X.
 */

export type XZ = readonly [number, number];

export const WORLD = {
  /** Radius of the detailed terrain disc. */
  terrainRadius: 800,
  /** Radius of the far terrain ring / horizon. */
  farRadius: 4500,
  /** Radius of the water surface (horizon). */
  waterRadius: 6000,
  /** The free-exploration player cannot go further than this from the origin. */
  playRadius: 660,
  /** Water level of the river before the flood. */
  riverLevel: 1.0,
  /** Highest flood level used by the timeline. */
  maxFloodLevel: 140,
} as const;

/** The settlement of Noah's people (reconstruction). */
export const SETTLEMENT = {
  center: [60, 40] as XZ,
  /** Houses are scattered within this radius. */
  radius: 120,
  /** Terrain is flattened to this height near the centre. */
  groundY: 7,
  /** Central open gathering area. */
  plaza: { center: [60, 40] as XZ, radius: 22 },
  /** Five plain standing stones, abstract stand-ins for the idols named in Quran 71:23. */
  idols: { center: [60, 26] as XZ, radius: 7 },
} as const;

/** A river south of the settlement (the only water before the flood). */
export const RIVER = {
  /** Polyline of the river centre, west to east. */
  points: [
    [-820, 230], [-520, 210], [-320, 170], [-160, 150], [-20, 175],
    [120, 160], [260, 190], [420, 250], [620, 260], [820, 300],
  ] as XZ[],
  halfWidth: 16,
  bedY: -2.5,
  bankY: 3,
} as const;

/** Length of a cubit in metres (the common 18-inch cubit; estimates range ~0.44–0.52 m). */
export const CUBIT = 0.4572;

/**
 * The ark, in ark-local space (origin = centre of the hull bottom, +Z = bow end,
 * +Y = up). With yaw θ, local +X maps to world (cos θ, 0, -sin θ); the door and
 * boarding ramp are on local -X.
 *
 * The Quran gives no dimensions or design (it calls the ark "a thing of planks
 * and nails", 54:13). Proportions and features follow Genesis 6:14–16:
 * 300 × 50 × 30 cubits, rooms, pitch within and without, a window finished a
 * cubit from the top, a door in the side, and lower, second and third storeys.
 * Everything else (box form, flat roof walkway, ramps, room layout) is
 * artistic reconstruction.
 */
const L = 300 * CUBIT; // 137.16 m
const B = 50 * CUBIT; // 22.86 m
const H = 30 * CUBIT; // 13.716 m

export const ARK = {
  length: L,
  beam: B,
  height: H,
  /** Top of the roof (walkable). Kept as `deckY` for code that means "the top you stand on". */
  deckY: H,
  roofY: H,
  /** Depth of hull below the waterline when floating (loaded box barge). */
  draft: 6,
  /** Hull wall thickness. */
  wall: 0.45,
  /** Inner half extents of the storeys. */
  innerHalfX: B / 2 - 0.45,
  innerHalfZ: L / 2 - 0.45,
  /** Floor (walking) heights of the lower, second and third storeys. */
  floors: [0.6, 4.8, 9.0] as const,
  /** Top of the side walls; the window gap of one cubit runs above it, under the roof. */
  wallTop: H - CUBIT - 0.36,
  windowTop: H - 0.36,
  /** Door in the side (local -X) at second-storey level. */
  door: { z0: -4, z1: 4, sill: 4.8, height: 3.6 },
  /** Boarding ramp alongside the hull on local -X: y = 0 at zLow → y = door sill at zHigh. */
  ramp: { xInner: -B / 2 - 0.4, xOuter: -B / 2 - 3.9, zLow: 24, zHigh: 4 },
  /** Landing in front of the door, at sill height. */
  landing: { x0: -B / 2 - 3.9, x1: -B / 2 + 0.2, z0: -4, z1: 4 },
  /** Interior ramps (centre aisle): lower → second, second → third. */
  rampLow: { x0: -1.6, x1: 1.6, zTop: -20, zBottom: -38 },
  rampMid: { x0: -1.6, x1: 1.6, zBottom: 20, zTop: 38 },
  /** Steep stair from the third storey up through a hatch to the roof. */
  hatch: { x0: -1.3, x1: 1.3, zBottom: 46, zTop: 54 },
  /** Rooms (Genesis 6:14) along both sides of every storey. */
  rooms: { depth: 4.2, pitch: 5 * CUBIT * 2 },
} as const;

/**
 * The construction site. The terrace is flattened to `groundY` in a rectangle
 * aligned with the ark's heading at the start of its path.
 */
export const ARK_SITE = {
  center: [-150, -10] as XZ,
  groundY: 11,
  /** Heading of the ark on site (radians, see ArkPose.yaw). Bow points north-east. */
  yaw: Math.atan2(0.75, -0.66),
  /** Half extents of the flattened terrace along the ark's length / width. */
  terraceHalfLength: 92,
  terraceHalfWidth: 40,
} as const;

/** The hill to which Noah's son went (Quran 11:43). Reconstruction of placement. */
export const SON_HILL = {
  center: [170, -170] as XZ,
  peakY: 48,
  radius: 85,
  /** Where the son's silhouette stands (near the top). */
  standPoint: [168, -172] as XZ,
} as const;

/** Mount al-Judi (Quran 11:44) — placement and shape are reconstruction. */
export const JUDI = {
  peak: [110, -690] as XZ,
  peakY: 250,
  radius: 420,
  /** Flat terrace where the ark comes to rest. */
  ledge: {
    center: [110, -478] as XZ,
    y: 100,
    /** Ark heading on the ledge: bow toward +X (east). */
    yaw: Math.PI / 2,
    halfLength: 96,
    halfWidth: 36,
  },
} as const;

/**
 * The ark's drift path in XZ (arc-length parameterised by EnvState.arkPath).
 * Starts on the construction site heading north-east, passes west of the son's
 * hill, and ends on the ledge heading east.
 */
export const ARK_PATH: XZ[] = [
  [-150, -10],
  [-120, -36],
  [-60, -90],
  [10, -160],
  [40, -215],
  [30, -300],
  [-30, -400],
  [0, -470],
  [60, -478],
  [110, -478],
];

/** arkPath value at which the ark is beside the son's hill (chapter "son"). */
export const ARK_PATH_AT_SON = 0.42;

/** Points where water gushes from the ground at the onset (reconstruction of 54:12 / 11:40). */
export const SPRINGS: XZ[] = [
  [20, 70],
  [105, 15],
  [-40, 25],
  [70, 110],
  [-80, 70],
  [140, 85],
];

/**
 * Open ground kept clear of buildings: the free-exploration spawn points on the
 * ground (content/chapters.ts) and a view across the plaza.
 */
export const OPEN_SPOTS: XZ[] = [
  [15, 70],
  [40, 62],
];

/** Gathering point of the believers before boarding (edge of the settlement). */
export const BOARDING_STAGING: XZ = [-60, 10];

/**
 * The great wave of Quran 11:43 ("the wave came in between them").
 * It rises between the ark (at ARK_PATH_AT_SON) and the son's hill, then rolls
 * toward the hill. `origin` is where it rises; it travels along `direction`.
 */
export const BIG_WAVE = {
  origin: [100, -195] as XZ,
  /** Unit vector from the ark (at ARK_PATH_AT_SON) toward the son's stand point. */
  direction: [0.948, 0.318] as XZ,
  travel: 190,
  crestLength: 320,
  height: 22,
} as const;
