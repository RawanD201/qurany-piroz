/**
 * The oasis of Yathrib shortly before the Hijrah and, where marked, some years after it
 * (core/era.ts), in metres from the drying floor of dates where the Prophet's Mosque was
 * later built (+x east, -z north), at true scale.
 *
 * Mountains, the beds of al-Aqiq and Qanat and the places that are still known (Quba,
 * Sal', the mosque of the two qiblas and others) stand where they are today
 * (OpenStreetMap). The older courses of the valleys inside the oasis, the edge of the
 * lava and the quarters of the clans were read from several scholars' maps and compared
 * with each other: they are right to about 150 m at best, and much of it is judgement.
 * Which maps, and how sure each place is: README.md and `sure` below.
 */
import { era } from '../../core/era';

export type XZ = readonly [number, number];

/** Where the distances are measured from: the site of the Prophet's Mosque. */
export const ORIGIN = { lat: 24.4672, lon: 39.6111 } as const;

/** The land one can walk over. */
export const WORLD = { x0: -4600, x1: 3900, z0: -5400, z1: 4600 } as const;

export interface Valley {
  id: 'aqiq' | 'qanat' | 'buthan' | 'mahzur' | 'mudhaynib' | 'ranuna';
  /** Half the width of its bed, and how deep it is cut. */
  half: number;
  deep: number;
  line: readonly XZ[];
}

/** Dry for most of the year; water runs after rain. Each from its upper end down. */
export const VALLEYS: readonly Valley[] = [
  { id: 'aqiq', half: 38, deep: 3.2, line: [[-7145, 7404], [-6985, 6496], [-6495, 5592], [-6055, 4993], [-5155, 4708], [-5031, 4014], [-4432, 3336], [-3795, 2636], [-3230, 2151], [-3327, 1627], [-3510, 1003], [-3441, 520], [-3440, -53], [-3648, -498], [-4144, -892], [-4373, -1440], [-4326, -1769], [-4008, -2471], [-3749, -3098], [-3611, -3424], [-3496, -3788], [-3273, -4173], [-3064, -4578], [-3030, -4846], [-3058, -5318], [-3091, -6059], [-3004, -6496], [-2897, -7220], [-2646, -7989], [-2582, -8113], [-2850, -9000], [-3200, -9600]] },
  { id: 'qanat', half: 32, deep: 3, line: [[8816, -6907], [8111, -6792], [7384, -6627], [6943, -6212], [6509, -5812], [6200, -5320], [5613, -5192], [5461, -4706], [5050, -4641], [4777, -4208], [4477, -3636], [4173, -3530], [3718, -3377], [3308, -2799], [2940, -2610], [2510, -2835], [2176, -2912], [1809, -2951], [1310, -3224], [855, -3651], [448, -3790], [217, -3790], [-70, -3733], [-664, -3692], [-1154, -3843], [-1621, -4271], [-1884, -4671], [-2147, -5324], [-2388, -6198], [-2263, -6823], [-2080, -7518], [-2285, -7823], [-2582, -8113]] },
  { id: 'buthan', half: 19, deep: 2.3, line: [[2000, 9000], [1840, 7200], [1760, 5900], [1675, 4683], [1573, 4017], [1375, 3388], [1370, 2684], [1276, 2118], [1013, 1657], [591, 1268], [138, 893], [-314, 571], [-638, 267], [-897, 53], [-1144, -187], [-1400, -470], [-1640, -760], [-1720, -1150], [-1620, -1650], [-1650, -2285], [-1720, -2819], [-1900, -3249], [-2334, -3560], [-2700, -4155], [-3030, -4846]] },
  { id: 'mahzur', half: 10, deep: 1.6, line: [[6200, 2600], [4400, 2350], [3500, 2300], [2900, 2090], [2300, 1650], [1960, 1490], [1700, 1210], [1465, 1060], [940, 950], [560, 880], [250, 850], [110, 868]] },
  { id: 'mudhaynib', half: 9, deep: 1.5, line: [[4800, 4300], [3600, 3420], [2900, 2790], [2300, 2400], [1800, 2170], [1430, 2030], [1235, 2045]] },
  { id: 'ranuna', half: 10, deep: 1.5, line: [[-2600, 5700], [-1500, 4900], [-820, 4415], [-300, 4020], [190, 3700], [350, 3300], [400, 2980], [545, 2700], [575, 2400], [700, 2050], [880, 1720], [985, 1625]] },
];

/** Fields of black lava around the oasis: to the west and south, to the east, and a tongue in the north-east. */
export const LAVA: ReadonlyArray<{ id: 'wabara' | 'waqim' | 'urayd'; edge: readonly XZ[] }> = [
  {
    id: 'wabara',
    edge: [[-2516, -1318], [-2229, -1293], [-2065, -1064], [-2123, -794], [-1960, -532], [-2112, -192], [-2266, 80], [-1911, 337], [-1937, 673], [-1551, 862], [-1765, 1337], [-1289, 1223], [-1020, 1380], [-700, 1770], [-330, 1928], [-251, 2196], [150, 2316], [130, 2619], [-239, 2832], [170, 2830], [120, 3150], [-516, 3342], [-701, 3682], [-441, 3942], [-129, 3700], [40, 3560], [270, 3560], [497, 3440], [877, 3330], [1130, 3440], [1480, 3990], [1560, 4700], [1640, 5900], [1700, 7200], [1850, 9000], [-1500, 9000], [-2600, 7200], [-3200, 5900], [-4300, 5000], [-4350, 4300], [-3519, 2894], [-2921, 2510], [-2647, 1832], [-2843, 1570], [-2985, 771], [-2653, -177], [-2724, -542], [-3231, -394], [-3145, -898]],
  },
  {
    id: 'waqim',
    edge: [[1790, 4016], [1776, 3241], [2156, 3163], [2054, 2831], [2683, 2378], [2610, 1911], [3020, 1732], [2758, 1338], [2363, 680], [2067, 167], [1783, 296], [1517, -299], [1541, -702], [932, -918], [731, -1414], [315, -1535], [273, -2036], [-40, -2256], [-40, -2850], [80, -2890], [230, -2566], [525, -2211], [1033, -2260], [1933, -1851], [2101, -1387], [2486, -1264], [2396, -961], [2840, -1074], [3648, -442], [5200, -500], [7200, 200], [9000, 1500], [9000, 9000], [2150, 9000], [1990, 7200], [1900, 5900], [1810, 4700]],
  },
  { id: 'urayd', edge: [[2917, -2047], [3138, -2141], [3676, -1982], [5200, -2300], [6600, -1700], [6200, -700], [3703, -564], [3413, -1092], [3532, -1529]] },
];

/** How sure it is that a place lay there. */
export type Sure = 'known' | 'near' | 'guess';

export interface Settlement {
  id: string;
  x: number;
  z: number;
  r: number;
  houses: number;
  /** Tower-houses: how many, or where. */
  towers: number | readonly XZ[];
  sure: Sure;
}

/** The quarters: each clan lived apart, with its towers, its wells and its palms. */
export const SETTLEMENTS: readonly Settlement[] = [
  { id: 'malik', x: 0, z: 0, r: 215, houses: 58, towers: [[-88, -34], [120, -150]], sure: 'near' },
  { id: 'adi', x: -110, z: 345, r: 120, houses: 28, towers: 1, sure: 'near' },
  { id: 'mazin', x: 300, z: 560, r: 130, houses: 28, towers: 1, sure: 'near' },
  { id: 'dinar', x: -700, z: 800, r: 130, houses: 28, towers: 1, sure: 'near' },
  { id: 'zurayq', x: -405, z: 130, r: 115, houses: 26, towers: 1, sure: 'near' },
  { id: 'saida', x: -470, z: -640, r: 150, houses: 36, towers: 2, sure: 'near' },
  { id: 'muawiya', x: 720, z: -470, r: 115, houses: 24, towers: 1, sure: 'known' },
  { id: 'ashhal', x: 1130, z: -770, r: 150, houses: 36, towers: 2, sure: 'near' },
  { id: 'ratij', x: 400, z: -1100, r: 85, houses: 16, towers: 1, sure: 'near' },
  { id: 'haritha', x: 600, z: -1900, r: 150, houses: 38, towers: 2, sure: 'near' },
  { id: 'shaykhayn', x: -210, z: -2360, r: 70, houses: 9, towers: [[-222, -2392], [-190, -2330]], sure: 'near' },
  { id: 'zafar', x: 1000, z: 30, r: 125, houses: 28, towers: 1, sure: 'near' },
  { id: 'khudra', x: 760, z: 700, r: 105, houses: 20, towers: 1, sure: 'near' },
  { id: 'harith', x: 1420, z: 1420, r: 150, houses: 38, towers: 1, sure: 'guess' },
  { id: 'umayya', x: 930, z: 2330, r: 95, houses: 18, towers: 1, sure: 'guess' },
  { id: 'khatma', x: 2010, z: 1860, r: 105, houses: 20, towers: 1, sure: 'guess' },
  { id: 'waqif', x: 1720, z: 2560, r: 105, houses: 20, towers: 1, sure: 'guess' },
  { id: 'nadir', x: 2010, z: 3010, r: 165, houses: 46, towers: 3, sure: 'near' },
  { id: 'qurayza', x: 2790, z: 1760, r: 180, houses: 52, towers: 4, sure: 'near' },
  { id: 'qaynuqa', x: 330, z: 1360, r: 135, houses: 38, towers: [[262, 1322], [398, 1436]], sure: 'guess' },
  { id: 'bayada', x: -610, z: 1260, r: 130, houses: 32, towers: 1, sure: 'near' },
  { id: 'hubla', x: 330, z: 1930, r: 110, houses: 24, towers: [[400, 1890]], sure: 'near' },
  { id: 'salim', x: 380, z: 2520, r: 95, houses: 22, towers: 1, sure: 'known' },
  { id: 'quba', x: 730, z: 2960, r: 225, houses: 70, towers: [[640, 2890], [905, 3010], [760, 3150]], sure: 'known' },
  { id: 'unayf', x: 560, z: 3300, r: 75, houses: 13, towers: [[610, 3330]], sure: 'guess' },
  { id: 'asaba', x: -120, z: 3480, r: 105, houses: 22, towers: [[-60, 3440]], sure: 'near' },
  { id: 'salima', x: -3230, z: -1900, r: 150, houses: 38, towers: 1, sure: 'known' },
  { id: 'haram', x: -1930, z: -1330, r: 90, houses: 20, towers: [[-1985, -1370]], sure: 'near' },
  { id: 'yathrib', x: -1120, z: -2080, r: 130, houses: 30, towers: 1, sure: 'near' },
  { id: 'zubala', x: -780, z: -2720, r: 90, houses: 18, towers: 2, sure: 'guess' },
  { id: 'husayka', x: -2420, z: -2470, r: 90, houses: 18, towers: 1, sure: 'guess' },
  { id: 'jurf', x: -3080, z: -3560, r: 80, houses: 10, towers: 0, sure: 'near' },
  { id: 'urayd', x: 2360, z: -2120, r: 85, houses: 15, towers: 1, sure: 'near' },
];

/** The fort of Ka'b ibn al-Ashraf, whose ruins still stand on the lava south-east of the oasis. */
export const KAB_FORT: XZ = [2698, 3529];
/** The drying floor of dates that belonged to two orphans of Banu al-Najjar. */
export const DRYING_FLOOR = { x: 0, z: 0, half: [19, 16], yaw: 0.12 } as const;
/**
 * After the Hijrah the Prophet's Mosque stood there, with the rooms of his family beside
 * it. Neither is drawn: their ground is left open, and nothing stands on it.
 */
export const MOSQUE_GROUND = { x: 0, z: 0, half: [20, 17], yaw: DRYING_FLOOR.yaw } as const;
/** The field of boxthorn that became the cemetery. */
export const BAQI = { x: 415, z: 5, rx: 165, rz: 105 } as const;
/** The roofed place where Banu Sa'ida met. */
export const SAQIFA: XZ = [-330, -285];
/** The bridge over Buthan beside the market of Banu Qaynuqa'. */
export const BRIDGE = { x: 455, z: 1152 } as const;

/** Wells that are named in the sources; `garden` marks those that stood among the palms of a garden. */
export const WELLS: ReadonlyArray<{ id: string; x: number; z: number; sure: Sure; garden?: true }> = [
  { id: 'ruma', x: -3560, z: -2990, sure: 'known' },
  { id: 'aris', x: 548, z: 3098, sure: 'known' },
  { id: 'ghars', x: 1130, z: 2800, sure: 'near', garden: true },
  { id: 'budaa', x: -300, z: -520, sure: 'near' },
  { id: 'ha', x: 70, z: -245, sure: 'near', garden: true },
  { id: 'suqya', x: -1090, z: 700, sure: 'known' },
  { id: 'bussa', x: 470, z: 290, sure: 'near', garden: true },
];

export interface Market {
  id: string;
  x: number;
  z: number;
  stalls: number;
  sure: Sure;
}

/** Markets before Islam, after Ibn Shabba. */
export const MARKETS: readonly Market[] = [
  { id: 'suq-qaynuqa', x: 425, z: 1210, stalls: 16, sure: 'guess' },
  { id: 'suq-zubala', x: -905, z: -2560, stalls: 9, sure: 'guess' },
  { id: 'suq-safasif', x: 30, z: 3370, stalls: 7, sure: 'guess' },
  { id: 'suq-muzahim', x: 235, z: 1850, stalls: 7, sure: 'guess' },
];

/**
 * The market that the Prophet gave to the Muslims: open ground without buildings, west of
 * the mosque and beside the shelter of Banu Sa'ida (Ibn Shabba).
 */
export const NEW_MARKET: Market = { id: 'suq-madina', x: -440, z: -318, stalls: 22, sure: 'near' };
/** How far its open ground reaches from its middle. */
export const NEW_MARKET_HALF: XZ = [40, 52];

/** The markets of the time that is shown. */
export const markets = (): readonly Market[] => (era() === 'before' ? MARKETS : [...MARKETS.map((m) => (m.id === 'suq-qaynuqa' ? { ...m, stalls: 6 } : m)), NEW_MARKET]);

/**
 * The trench of 627 CE, from east to west. It ran from Ratij past Dhubab and around Sal'
 * to the land of Banu Salima (al-Waqidi); its line between them is judgement. It ends at
 * the bed of Buthan and goes on beyond it toward the tower of al-Madhad.
 */
export const TRENCH: ReadonlyArray<readonly XZ[]> = [
  [[352, -1238], [240, -1290], [60, -1362], [-130, -1428], [-330, -1492], [-540, -1532], [-740, -1550], [-930, -1546], [-1120, -1532], [-1320, -1520], [-1490, -1484], [-1588, -1436]],
  [[-1722, -1452], [-1800, -1462], [-1880, -1458], [-1945, -1440]],
];

/** Mountains and hills; those marked `far` stand beyond the land one can walk over. */
export const HILLS: ReadonlyArray<{ id: string; x: number; z: number; far?: true }> = [
  { id: 'uhud', x: 1542, z: -6015 },
  { id: 'rumah', x: 106, z: -3895 },
  { id: 'sal', x: -1240, z: -1000 },
  { id: 'dhubab', x: -774, z: -1465 },
  { id: 'jamma', x: -4932, z: -390 },
  { id: 'ayr', x: -2984, z: 10346, far: true },
];

/** Where the way from the north comes in between two rises. */
export const WADA: XZ = [-560, -960];

const at = (id: string): XZ => {
  const s = SETTLEMENTS.find((q) => q.id === id)!;
  return [s.x, s.z];
};

/** Where the great roads leave the land one can walk over. */
export const LEAVES = { syria: [-3230, -5400], makkah: [-4600, 4600] } as const satisfies Record<string, XZ>;

/** Trodden ways between the quarters, and the roads that lead away. */
export const ROADS: ReadonlyArray<readonly XZ[]> = (
  [
    // To the north: past al-Wada' to Zubala, to Uhud and to Syria.
    ['malik', [-250, -290], 'saida', WADA, [-690, -1360], [-900, -1750], 'yathrib'],
    ['yathrib', [-905, -2520], 'zubala'],
    [WADA, [-420, -1450], [-330, -1950], 'shaykhayn', [-250, -2900], [-120, -3560], [-60, -4060]],
    ['yathrib', [-1500, -2700], [-2300, -3330], 'jurf', [-3180, -4300], LEAVES.syria],
    ['yathrib', [-1700, -2360], 'husayka', [-2900, -2200], 'salima'],
    // Around Sal' to the west.
    ['malik', 'zurayq', [-860, -210], [-1290, -270], [-1620, -640], 'haram', [-2330, -1600], 'salima', [-3480, -2500], [-3480, -2930], 'jurf'],
    // East and north-east.
    ['malik', [170, -250], [420, -380], 'muawiya', 'ashhal', [1620, -1330], [2050, -1800], 'urayd', [2850, -2300], [3900, -3000]],
    ['muawiya', 'ratij', [420, -1500], 'haritha', [330, -2700], [-120, -3560]],
    ['malik', [190, 165], [520, 170], 'zafar', [1720, 60], [2600, 300], [3900, 640]],
    // South through the palms.
    ['malik', 'adi', [140, 640], [330, 960], [BRIDGE.x, BRIDGE.z - 62], [BRIDGE.x, BRIDGE.z], [BRIDGE.x, BRIDGE.z + 62], [420, 1290], 'qaynuqa', 'hubla', 'salim', 'quba'],
    ['malik', [170, 300], 'mazin', 'khudra', [1000, 1130], 'harith', 'khatma', [2430, 1880], 'qurayza', [3900, 1700]],
    ['zurayq', [-560, 480], 'dinar', 'bayada', [-250, 1500], [20, 1800], 'hubla'],
    ['dinar', [-1090, 740], [-1700, 1000], [-2700, 1150], [-3300, 1200], [-4600, 1500]],
    ['qaynuqa', [760, 1520], [930, 1900], 'umayya', 'quba'],
    ['khatma', [1900, 2250], 'waqif', 'nadir', [2400, 3320], [KAB_FORT[0] - 11.5, KAB_FORT[1] - 8]],
    ['umayya', [1330, 2480], 'waqif'],
    ['quba', 'unayf', [260, 3420], 'asaba'],
    // The road to Makkah.
    ['asaba', [-800, 3560], [-1900, 3700], [-3200, 4100], LEAVES.makkah],
  ] as ReadonlyArray<ReadonlyArray<string | XZ>>
).map((r) => r.map((p) => (typeof p === 'string' ? at(p) : p)));
