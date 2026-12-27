/**
 * Everything placed in the story, in one file (metres, north = -Z, east = +X,
 * origin = middle of the valley floor).
 *
 * The valley is an artistic reconstruction INSPIRED by descriptions of Badr —
 * a plain with wells, enclosed by hills, on the route between Mecca (south)
 * and Syria (north), with the coastal plain to the west — and is compressed:
 * it does not reproduce the real site's distances or shapes.
 *
 *   - North ("the near bank", 8:42; al-ʿUdwa al-Dunyā in Ibn Ishaq): the road
 *     from Medina, the believers' camp, the shelter on a low rise, the main well.
 *   - South ("the yonder bank"; al-ʿUdwa al-Quṣwā): the dune (al-ʿAqanqal in
 *     Ibn Ishaq), the Meccan camp behind it, the road from Mecca.
 *   - West: a gap in the hills opening onto the lower coastal plain, where the
 *     caravan passes ("the caravan was below you (on the coast plain)", 8:42).
 */
import { PathXZ, type XZ } from './path';

export const WORLD = {
  /** Detailed terrain disc. */
  terrainRadius: 780,
  /** Mid ring (the hills) and far ring (distant mountains, coastal plain). */
  midRadius: 2600,
  farRadius: 7000,
  /** Free exploration stops here. */
  playRadius: 640,
  /** Seed for every random placement. */
  seed: 624,
} as const;

/** Where the hills begin (distance from the origin), varying a little with direction. */
export const RIM = { radius: 600, wobble: 70 } as const;

/** Gaps in the ring of hills (directions are atan2(z, x)). */
export const PASSES = {
  /** Toward Medina, north-north-east. */
  north: { angle: Math.atan2(-0.87, 0.5), width: 0.22 },
  /** Toward Mecca, south-south-east. */
  south: { angle: Math.atan2(0.97, 0.26), width: 0.22 },
  /** Toward the coastal plain and the sea. */
  west: { angle: Math.PI, width: 0.42 },
} as const;

/** The low rise overlooking the field on which the shelter stands. */
export const RISE = { center: [-95, -262] as XZ, radius: 38, height: 5 } as const;

/** The shelter (ʿarīsh) of palm trunks and fronds; faces south over the field. */
export const SHELTER = { center: [-95, -262] as XZ, halfX: 2.6, halfZ: 2.2, height: 2.6, yaw: 0 } as const;

/** The dune between the field and the Meccan camp (al-ʿAqanqal in Ibn Ishaq's account). */
export const DUNE = { a: [-90, 214] as XZ, b: [330, 192] as XZ, halfWidth: 42, height: 14 } as const;

/** A shallow dry wash crossing the valley toward the coast. */
export const WASH: readonly XZ[] = [
  [700, -10], [420, 40], [220, 18], [60, 48], [-120, 22], [-320, 60], [-560, 34], [-900, 70], [-1300, 60],
];

export interface WellDef {
  x: number;
  z: number;
  /** The well the believers camped by, with its basin. */
  main: boolean;
}

export const WELLS: readonly WellDef[] = [
  { x: -12, z: -205, main: true },
  { x: 128, z: -58, main: false },
  { x: -138, z: -16, main: false },
  { x: 182, z: 96, main: false },
];

/** The basin (ḥawḍ) beside the main well. */
export const BASIN = { center: [10, -212] as XZ, halfX: 4.2, halfZ: 2.6, yaw: 0.15 } as const;

/** The believers' camp on the northern side. */
export const NEAR_CAMP = { center: [-30, -305] as XZ, radius: 62 } as const;
/** The Meccan camp on the southern side, behind the dune. */
export const FAR_CAMP = { center: [130, 300] as XZ, radius: 110 } as const;

export interface TentDef {
  x: number;
  z: number;
  yaw: number;
  /** Footprint half sizes. */
  halfX: number;
  halfZ: number;
  height: number;
  /** 0 = believers (small, plain), 1 = Quraysh (larger, some coloured). */
  side: 0 | 1;
  /** Cloth colour (sRGB hex). */
  color: number;
}

export interface FireDef {
  x: number;
  z: number;
  side: 0 | 1;
}

function makeTents(): { tents: TentDef[]; fires: FireDef[] } {
  const tents: TentDef[] = [];
  const fires: FireDef[] = [];
  // Believers: few small tents of dark goat-hair cloth and hide.
  const nearSpots: Array<[number, number, number]> = [
    [-76, -312, 0.2], [-54, -336, -0.1], [-24, -343, 0.05], [8, -333, -0.25], [32, -312, 0.3],
    [-98, -288, 0.4], [44, -286, -0.4], [-6, -281, 0.1],
  ];
  const nearCols = [0x3b322b, 0x4a3f34, 0x6d5c48, 0x3f362e];
  nearSpots.forEach(([x, z, yaw], i) =>
    tents.push({ x, z, yaw, halfX: 2.1, halfZ: 1.6, height: 1.9, side: 0, color: nearCols[i % nearCols.length] }),
  );
  fires.push({ x: -32, z: -308, side: 0 }, { x: 18, z: -300, side: 0 });
  // Quraysh: a larger camp, some tents of dyed cloth.
  const farCols = [0x7a3b2a, 0x5a4636, 0x8c6a3e, 0x3e3a46, 0x6b2f2f, 0x9a7b55, 0x4b3a2c];
  let k = 0;
  for (let ring = 0; ring < 3; ring++) {
    const n = [7, 9, 10][ring];
    const rad = [36, 64, 92][ring];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.37;
      const x = FAR_CAMP.center[0] + Math.cos(a) * rad * 1.25;
      const z = FAR_CAMP.center[1] + Math.sin(a) * rad * 0.7;
      const big = ring === 0 && i % 2 === 0;
      tents.push({
        x,
        z,
        yaw: -a + Math.PI / 2,
        halfX: big ? 3.6 : 2.7,
        halfZ: big ? 2.8 : 2.0,
        height: big ? 2.9 : 2.3,
        side: 1,
        color: farCols[k++ % farCols.length],
      });
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    fires.push({ x: FAR_CAMP.center[0] + Math.cos(a) * 58, z: FAR_CAMP.center[1] + Math.sin(a) * 34, side: 1 });
  }
  return { tents, fires };
}

const camps = makeTents();
export const TENTS: readonly TentDef[] = camps.tents;
export const FIRES: readonly FireDef[] = camps.fires;

/** Lines facing each other on the morning of the battle. */
export const LINES = {
  /** Believers: rows along x, facing south (+Z). */
  near: { center: [0, -122] as XZ, rows: 3, spacing: 1.55, rowGap: 1.9, advanceTo: -82 },
  /** Quraysh: a deeper, wider body facing north (-Z), horsemen on the flanks. */
  far: { center: [24, 38] as XZ, rows: 6, spacing: 1.45, rowGap: 1.6, advanceTo: -62 },
} as const;

/** Where the ranks meet (dust rises here). */
export const FIELD = { center: [10, -72] as XZ, halfX: 70, halfZ: 24 } as const;

/** Road from Medina (north-north-east) through the northern pass to the believers' camp. */
export const MEDINA_ROAD = new PathXZ([
  [860, -1500], [610, -1060], [410, -730], [240, -560], [96, -440], [-14, -352],
]);
/** Road from Mecca (south-south-east) through the southern pass to the Meccan camp. */
export const MECCA_ROAD = new PathXZ([
  [470, 1700], [380, 1180], [300, 830], [250, 610], [210, 450], [172, 352],
]);

/**
 * How the columns are staged along the roads: `prog` (env.march / env.qMarch)
 * moves the head of the column from `approach` metres before the end of the
 * road to beyond it, so that the whole column has arrived at prog = 1. Figures
 * are spaced so that a column has the same length at every quality level.
 */
export const COLUMNS = {
  believers: { gap: 2.0, approach: 230, tail: 40, perSlot: 2 },
  quraysh: { gap: 1.6, approach: 190, tail: 40, perSlot: 3 },
} as const;

/** Distance along the road of the column's head for progress `prog`, given the column's full length. */
export function columnHead(road: PathXZ, approach: number, colLen: number, tail: number, prog: number): number {
  const start = road.length - approach;
  return start + (road.length + colLen + tail - start) * Math.min(1, Math.max(0, prog));
}
/** Route of the Meccan force withdrawing south (from the field, past the dune, out of the pass). */
export const ROUT_ROUTE = new PathXZ([
  [20, -60], [90, 70], [200, 180], [262, 300], [330, 520], [420, 800], [520, 1150],
]);
/** The caravan's coastal route, below the valley to the west, north to south. */
export const CARAVAN_ROUTE = new PathXZ([
  [-1250, -3200], [-1320, -1900], [-1390, -900], [-1450, -150], [-1560, 700], [-1800, 1600], [-2150, 2700], [-2500, 3600],
]);

/** Where the hills drop to the coastal plain (x below this is lower ground). */
export const COAST = {
  /** West of x = -plainStart the hills give way to the coastal plain (fully by -plainEnd). */
  plainStart: 880,
  plainEnd: 1220,
  dropStart: 760,
  dropEnd: 2300,
  depth: 26,
  /** The sea's shore line (x), far to the west. */
  seaX: -5200,
} as const;
