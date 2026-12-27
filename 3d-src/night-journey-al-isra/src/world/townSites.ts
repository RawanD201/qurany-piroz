/**
 * The towns of the time (around 620 CE) that lie on either side of the way, at
 * their true places. What is known of each, and how surely, is written in
 * src/i18n/<lang>/places.ts; its houses and trees are an artistic reconstruction.
 */
import { placeAt, toReal } from './geography';
import { routeAcross, routeAlong } from './layout';
import { broadAt, newBroad } from './relief';

export type TownId =
  | 'taif' | 'shuayba' | 'juhfa' | 'badr' | 'jar' | 'yanbu' | 'yathrib' | 'khaybar' | 'fadak' | 'wadi-al-qura' | 'hijr' | 'tayma' | 'tabuk' | 'dumat' | 'maqna'
  | 'ayla' | 'maan' | 'adhruh' | 'petra' | 'muta' | 'charachmoba' | 'areopolis' | 'zoara' | 'madaba' | 'philadelphia' | 'bosra' | 'sinai' | 'elusa' | 'gaza' | 'ascalon' | 'hebron' | 'bethlehem' | 'jericho';

export type TownManner =
  /** Mud houses among palm groves, with a few tower-houses. */
  | 'oasis'
  /** A few houses and tents by wells or a landing place. */
  | 'hamlet'
  /** Flat-roofed stone and plaster houses, close together. */
  | 'town'
  /** A stone town of southern Syria, with churches. */
  | 'roman'
  /** Empty tombs cut in sandstone. */
  | 'tombs'
  /** A walled monastery. */
  | 'monastery';

export interface TownSite {
  id: TownId;
  lat: number;
  lon: number;
  manner: TownManner;
  /** Radius of the built-up ground (m). */
  r: number;
  houses: number;
  palms: number;
  /** Height of the hill it stands on (m), if any. */
  hill?: number;
  /** A town wall, or a fort of this half size. */
  wall?: boolean;
  fort?: number;
  /** Standing on the shore. */
  port?: boolean;
  churches?: number;
  /** World position. */
  x: number;
  z: number;
}

type Plan = Omit<TownSite, 'x' | 'z'>;

const PLANS: readonly Plan[] = [
  { id: 'taif', lat: 21.275, lon: 40.406, manner: 'town', r: 120, houses: 90, palms: 0, wall: true },
  { id: 'shuayba', lat: 20.84, lon: 39.45, manner: 'hamlet', r: 45, houses: 9, palms: 4, port: true },
  { id: 'juhfa', lat: 22.7, lon: 39.15, manner: 'hamlet', r: 60, houses: 24, palms: 14 },
  { id: 'badr', lat: 23.78, lon: 38.79, manner: 'hamlet', r: 60, houses: 14, palms: 60 },
  { id: 'jar', lat: 23.6, lon: 38.53, manner: 'hamlet', r: 45, houses: 12, palms: 3, port: true },
  { id: 'yanbu', lat: 24.32, lon: 38.42, manner: 'oasis', r: 80, houses: 26, palms: 150 },
  { id: 'yathrib', lat: 24.4672, lon: 39.6112, manner: 'oasis', r: 330, houses: 330, palms: 3000 },
  { id: 'khaybar', lat: 25.6986, lon: 39.2925, manner: 'oasis', r: 150, houses: 80, palms: 620, fort: 15 },
  { id: 'fadak', lat: 25.9928, lon: 40.4667, manner: 'oasis', r: 80, houses: 30, palms: 160, fort: 10 },
  { id: 'wadi-al-qura', lat: 26.45, lon: 38.05, manner: 'oasis', r: 120, houses: 60, palms: 480 },
  { id: 'hijr', lat: 26.79, lon: 37.955, manner: 'tombs', r: 110, houses: 0, palms: 0 },
  { id: 'tayma', lat: 27.62, lon: 38.54, manner: 'oasis', r: 135, houses: 85, palms: 520, wall: true, fort: 13 },
  { id: 'tabuk', lat: 28.3972, lon: 36.5789, manner: 'hamlet', r: 55, houses: 12, palms: 70 },
  { id: 'dumat', lat: 29.81, lon: 39.87, manner: 'oasis', r: 100, houses: 50, palms: 380, fort: 18, wall: true },
  { id: 'maqna', lat: 28.396, lon: 34.745, manner: 'oasis', r: 55, houses: 18, palms: 80, port: true },
  { id: 'ayla', lat: 29.532, lon: 35.0056, manner: 'roman', r: 85, houses: 75, palms: 90, port: true, churches: 1, wall: true },
  { id: 'maan', lat: 30.1933, lon: 35.733, manner: 'roman', r: 62, houses: 40, palms: 30 },
  { id: 'adhruh', lat: 30.328, lon: 35.5986, manner: 'roman', r: 60, houses: 42, palms: 0, fort: 40, churches: 1 },
  { id: 'petra', lat: 30.3286, lon: 35.4419, manner: 'roman', r: 70, houses: 34, palms: 0, churches: 1 },
  { id: 'muta', lat: 31.1, lon: 35.7, manner: 'roman', r: 34, houses: 15, palms: 0 },
  { id: 'charachmoba', lat: 31.18, lon: 35.7, manner: 'roman', r: 52, houses: 48, palms: 0, hill: 26, wall: true, churches: 1 },
  { id: 'areopolis', lat: 31.267, lon: 35.733, manner: 'roman', r: 58, houses: 45, palms: 0, churches: 1 },
  { id: 'zoara', lat: 31.047, lon: 35.5025, manner: 'roman', r: 62, houses: 36, palms: 130, churches: 1 },
  { id: 'madaba', lat: 31.717, lon: 35.8, manner: 'roman', r: 75, houses: 62, palms: 0, churches: 2 },
  { id: 'philadelphia', lat: 31.954, lon: 35.934, manner: 'roman', r: 85, houses: 75, palms: 0, hill: 14, churches: 1 },
  { id: 'bosra', lat: 32.5183, lon: 36.4806, manner: 'roman', r: 110, houses: 110, palms: 0, wall: true, churches: 2 },
  { id: 'sinai', lat: 28.5556, lon: 33.9761, manner: 'monastery', r: 34, houses: 0, palms: 0 },
  { id: 'elusa', lat: 31.097, lon: 34.652, manner: 'roman', r: 70, houses: 45, palms: 0, churches: 1 },
  { id: 'gaza', lat: 31.5075, lon: 34.4597, manner: 'roman', r: 120, houses: 125, palms: 50, wall: true, churches: 2 },
  { id: 'ascalon', lat: 31.6619, lon: 34.5461, manner: 'roman', r: 100, houses: 95, palms: 30, port: true, wall: true, churches: 1 },
  { id: 'hebron', lat: 31.5286, lon: 35.0969, manner: 'roman', r: 70, houses: 55, palms: 0 },
  { id: 'bethlehem', lat: 31.7044, lon: 35.2064, manner: 'roman', r: 58, houses: 42, palms: 0, churches: 1 },
  // A little farther east than it lies, because the hills of Jerusalem are drawn larger.
  { id: 'jericho', lat: 31.86, lon: 35.487, manner: 'roman', r: 75, houses: 45, palms: 220, churches: 1 },
];

/** Moves a harbour town along the nearest way to the sea until it stands on the shore. */
function toShore(x: number, z: number, r: number): [number, number] {
  const b = newBroad();
  const sea = (px: number, pz: number): number => broadAt(...toReal(routeAlong(px, pz), routeAcross(px, pz)), b).sea;
  let best = Infinity;
  let to: [number, number] = [x, z];
  for (let a = 0; a < 72; a++) {
    const [dx, dz] = [Math.cos((a / 72) * Math.PI * 2), Math.sin((a / 72) * Math.PI * 2)];
    const wet = sea(x, z) > 0.5;
    for (let d = 0; d < 900; d += 6) {
      if (sea(x + dx * d, z + dz * d) > 0.5 === wet) continue;
      const back = wet ? d + r * 1.12 : d - r * 1.12;
      if (Math.abs(d) < best) {
        best = d;
        to = [x + dx * back, z + dz * back];
      }
      break;
    }
  }
  return to;
}

export const TOWN_SITES: readonly TownSite[] = PLANS.map((p) => {
  const at = placeAt(p.lat, p.lon);
  const [x, z] = p.port ? toShore(...at, p.r) : at;
  return { ...p, x, z };
});

export const TOWN_SITE = Object.fromEntries(TOWN_SITES.map((t) => [t.id, t])) as Readonly<Record<TownId, TownSite>>;
