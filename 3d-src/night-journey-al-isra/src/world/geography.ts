/**
 * Real geography, compressed.
 *
 * Places are given by latitude and longitude and laid out along the great circle
 * from the Kaaba to al-Masjid al-Aqsa: kilometres along it and across it (positive
 * to the right, east-north-east). One kilometre there is about ten metres here, so
 * towns drawn at their own size would swallow the country around them. Around the
 * three places seen from close by (Makkah, Yathrib, Jerusalem) the scale therefore
 * swells, like under a lens: directions stay true, distances near the middle grow,
 * and beyond the lens everything is back in its place.
 */
import { DEG } from '../core/math';
import { ROUTE_DIR, ROUTE_LENGTH, ROUTE_RIGHT, routeAcross, routeAlong } from './layout';

const EARTH_KM = 6371.0088;
const KAABA_AT = [21.4225, 39.8262] as const;
const AQSA_AT = [31.778, 35.2354] as const;

type LatLon = readonly [lat: number, lon: number];

function course(a: LatLon, b: LatLon): { angle: number; bearing: number } {
  const [p1, p2] = [a[0] * DEG, b[0] * DEG];
  const dl = (b[1] - a[1]) * DEG;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return { angle: Math.atan2(Math.hypot(x, y), Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)), bearing: Math.atan2(y, x) };
}

const WAY = course(KAABA_AT, AQSA_AT);
/** Real distance from the Kaaba to al-Masjid al-Aqsa in a straight line, in kilometres (about 1,238). */
export const ROUTE_KM = WAY.angle * EARTH_KM;
/** Metres here for each real kilometre, away from the lenses. */
export const METRES_PER_KM = ROUTE_LENGTH / ROUTE_KM;

/** Kilometres along the great circle and across it. */
export function alongAcross(lat: number, lon: number): [number, number] {
  const c = course(KAABA_AT, [lat, lon]);
  const turn = c.bearing - WAY.bearing;
  const across = Math.asin(Math.sin(c.angle) * Math.sin(turn));
  const along = Math.atan2(Math.sin(c.angle) * Math.cos(turn), Math.cos(c.angle));
  return [along * EARTH_KM, across * EARTH_KM];
}

interface Lens {
  /** Middle, in route metres. */
  s: number;
  c: number;
  radius: number;
}

const lenses: Lens[] = [
  { s: 0, c: 0, radius: 3400 },
  { s: ROUTE_LENGTH, c: 0, radius: 3800 },
];

/** Route metres of the scene → real kilometres along and across. */
export function toReal(s: number, c: number, out: [number, number] = [0, 0]): [number, number] {
  let rs = s;
  let rc = c;
  for (const l of lenses) {
    const ds = s - l.s;
    const dc = c - l.c;
    const d2 = ds * ds + dc * dc;
    if (d2 >= l.radius * l.radius) continue;
    const t = Math.sqrt(d2) / l.radius;
    const w = t * t * (3 - 2 * t) - 1;
    rs += w * ds;
    rc += w * dc;
  }
  out[0] = rs / METRES_PER_KM;
  out[1] = rc / METRES_PER_KM;
  return out;
}

/** Real kilometres along and across → route metres of the scene. */
function fromReal(along: number, across: number): [number, number] {
  const k = METRES_PER_KM;
  let s = along * k;
  let c = across * k;
  // Under a lens a place moves straight away from the middle: find how far.
  for (const l of lenses) {
    const [ds, dc] = [along * k - l.s, across * k - l.c];
    const far = Math.hypot(ds, dc);
    if (far >= l.radius || far < 1e-6) continue;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 40; i++) {
      const t = (lo + hi) / 2;
      if (l.radius * t * t * t * (3 - 2 * t) < far) lo = t;
      else hi = t;
    }
    s = l.s + (ds / far) * hi * l.radius;
    c = l.c + (dc / far) * hi * l.radius;
  }
  // Where two lenses meet, a few of Newton's steps settle it.
  const miss = (ps: number, pc: number): [number, number] => {
    const [a, b] = toReal(ps, pc);
    return [(along - a) * k, (across - b) * k];
  };
  let e = miss(s, c);
  for (let i = 0; i < 40 && Math.hypot(...e) > 0.001; i++) {
    const es = miss(s + 0.5, c);
    const ec = miss(s, c + 0.5);
    const [j11, j21, j12, j22] = [(e[0] - es[0]) * 2, (e[1] - es[1]) * 2, (e[0] - ec[0]) * 2, (e[1] - ec[1]) * 2];
    const det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-9) break;
    const [ps, pc] = [(e[0] * j22 - e[1] * j12) / det, (e[1] * j11 - e[0] * j21) / det];
    let step = 1;
    let next = miss(s + ps, c + pc);
    while (Math.hypot(...next) > Math.hypot(...e) && step > 1e-3) {
      step /= 2;
      next = miss(s + ps * step, c + pc * step);
    }
    s += ps * step;
    c += pc * step;
    e = next;
  }
  return [s, c];
}

/** Where a real place lies in the scene (world x, z). */
export function placeAt(lat: number, lon: number): [number, number] {
  const [s, c] = fromReal(...alongAcross(lat, lon));
  return [ROUTE_DIR.x * s + ROUTE_RIGHT.x * c, ROUTE_DIR.z * s + ROUTE_RIGHT.z * c];
}

/** Real kilometres along and across of a point of the scene. */
export function realAt(x: number, z: number, out?: [number, number]): [number, number] {
  return toReal(routeAlong(x, z), routeAcross(x, z), out);
}

/**
 * Yathrib, later called Madinah: the middle is where the Prophet's mosque was built
 * after the emigration. Its lens is added last, so that it sits at its true place.
 */
export const YATHRIB_AT = [24.4672, 39.6112] as const;
export const YATHRIB: { readonly x: number; readonly z: number } = (() => {
  const [s, c] = fromReal(...alongAcross(...YATHRIB_AT));
  lenses.push({ s, c, radius: 1900 });
  return { x: ROUTE_DIR.x * s + ROUTE_RIGHT.x * c, z: ROUTE_DIR.z * s + ROUTE_RIGHT.z * c };
})();
