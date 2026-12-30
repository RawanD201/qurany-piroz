/**
 * Where the sun, the moon and the stars stand over Madinah at any moment, after
 * Jean Meeus, "Astronomical Algorithms" (2nd ed., chapters 12, 25, 40, 47 and 48).
 * Good to about a hundredth of a degree for the sun and a twentieth for the moon
 * within a few centuries of today, far finer than the eye can tell.
 */
import { DEG, TAU } from '../core/math';

/** The Prophet's Mosque. */
export const PLACE = { lat: 24.4672, lon: 39.6111 } as const;
/** Madinah keeps UTC+3 all year. */
export const UTC_OFFSET = 3;

const norm = (deg: number): number => ((deg % 360) + 360) % 360;
/** Earth's clock runs a little behind the even time of the planets' motions. */
const DELTA_T = 70 / 86400;

/** Days since noon of 1 January 2000 (UT). */
export const daysOf = (ms: number): number => ms / 86400000 - 10957.5;

/** Position on the sphere of the stars: right ascension and declination in radians, distance in km. */
export interface Equatorial {
  ra: number;
  dec: number;
  dist: number;
}

const obliquity = (T: number): number => (23.4392911 - 0.0130042 * T + 0.00256 * Math.cos((125.04 - 1934.136 * T) * DEG)) * DEG;

function toEquatorial(lon: number, lat: number, T: number, dist: number): Equatorial {
  const e = obliquity(T);
  return {
    ra: Math.atan2(Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lon)),
    dec: Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon)),
    dist,
  };
}

export function sunAt(d: number): Equatorial {
  const T = (d + DELTA_T) / 36525;
  const L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const e = 0.016708634 - 0.000042037 * T;
  const lon = L + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * DEG);
  const dist = (149597870.7 * 1.000001018 * (1 - e * e)) / (1 + e * Math.cos(M + C * DEG));
  return toEquatorial(lon * DEG, 0, T, dist);
}

/** Largest terms of the moon's longitude (1e-6 degrees) and distance (metres): multiples of D, M, M', F. */
const LON: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
];
/** Largest terms of its latitude. */
const LAT: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463],
  [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794],
];

export function moonAt(d: number): Equatorial {
  const T = (d + DELTA_T) / 36525;
  const Lp = (218.3164477 + 481267.88123421 * T - 0.0015786 * T * T) * DEG;
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG;
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG;
  const E = 1 - 0.002516 * T;
  const A1 = (119.75 + 131.849 * T) * DEG;
  let l = 3958 * Math.sin(A1) + 1962 * Math.sin(Lp - F) + 318 * Math.sin((53.09 + 479264.29 * T) * DEG);
  let r = 0;
  let b = -2235 * Math.sin(Lp) + 382 * Math.sin((313.45 + 481266.484 * T) * DEG) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(Lp - Mp) - 115 * Math.sin(Lp + Mp);
  for (const [cD, cM, cMp, cF, sl, sr] of LON) {
    const a = cD * D + cM * M + cMp * Mp + cF * F;
    const k = cM ? E : 1;
    l += sl * k * Math.sin(a);
    r += sr * k * Math.cos(a);
  }
  for (const [cD, cM, cMp, cF, sb] of LAT) b += sb * (cM ? E : 1) * Math.sin(cD * D + cM * M + cMp * Mp + cF * F);
  // The slow nodding of the Earth's axis.
  const nod = -0.00478 * Math.sin((125.04 - 1934.136 * T) * DEG);
  return toEquatorial(Lp + (l * 1e-6 + nod) * DEG, b * 1e-6 * DEG, T, 385000.56 + r / 1000);
}

/** Star time over Madinah (radians): the right ascension that stands in the south. */
export function starTime(d: number, lon: number = PLACE.lon): number {
  const T = d / 36525;
  return norm(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T + lon) * DEG;
}

/** Bearing (radians from north through east) and height above the horizon. */
export interface Horizontal {
  az: number;
  alt: number;
}

/** From the stars' sphere to Madinah's horizon. */
export function horizontal(p: { ra: number; dec: number }, lst: number, lat: number = PLACE.lat): Horizontal {
  const ha = lst - p.ra;
  const phi = lat * DEG;
  const alt = Math.asin(Math.sin(p.dec) * Math.sin(phi) + Math.cos(p.dec) * Math.cos(phi) * Math.cos(ha));
  const az = Math.atan2(-Math.cos(p.dec) * Math.sin(ha), Math.sin(p.dec) * Math.cos(phi) - Math.cos(p.dec) * Math.sin(phi) * Math.cos(ha));
  return { az: (az + TAU) % TAU, alt };
}

/** The moon is near enough that, seen from the ground, it stands lower than from the middle of the Earth. */
export const parallax = (alt: number, dist: number): number => Math.asin((6378.14 / dist) * Math.cos(alt));

/** Air lifts what stands low: by half a degree at the horizon. */
export function refraction(alt: number): number {
  const h = Math.max(alt / DEG, -1.2);
  return alt / DEG < -4 ? 0 : (1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG) / 60) * DEG * Math.min(1, (alt / DEG + 4) / 2.8);
}

export interface Heavens {
  sun: Horizontal;
  moon: Horizontal;
  /** Share of the moon's face that is lit. */
  lit: number;
  /** True while it grows toward full. */
  waxing: boolean;
  lst: number;
}

export function heavensAt(ms: number): Heavens {
  const d = daysOf(ms);
  const lst = starTime(d);
  const [s, m] = [sunAt(d), moonAt(d)];
  const sun = horizontal(s, lst);
  const moon = horizontal(m, lst);
  moon.alt -= parallax(moon.alt, m.dist);
  sun.alt += refraction(sun.alt);
  moon.alt += refraction(moon.alt);
  const apart = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const phase = Math.atan2(s.dist * Math.sin(apart), m.dist - s.dist * Math.cos(apart));
  return { sun, moon, lit: (1 + Math.cos(phase)) / 2, waxing: Math.sin(m.ra - s.ra) > 0, lst };
}

/** Hour of the day in Madinah, 0..24. */
export const hourOf = (ms: number): number => (((ms / 3600000 + UTC_OFFSET) % 24) + 24) % 24;

/** The moment of the same Madinah day at another hour. */
export const atHour = (ms: number, hour: number): number => ms + (hour - hourOf(ms)) * 3600000;

/** Sunrise, highest point and sunset of the Madinah day around `ms`, as moments. */
export function sunTimes(ms: number): { rise: number; noon: number; set: number } {
  const start = atHour(ms, 0);
  const alt = (h: number): number => heavensAt(start + h * 3600000).sun.alt;
  const cross = (a: number, b: number): number => {
    const up = alt(a) < alt(b);
    for (let i = 0; i < 22; i++) {
      const m = (a + b) / 2;
      if (alt(m) + 0.2667 * DEG > 0 === up) b = m;
      else a = m;
    }
    return start + ((a + b) / 2) * 3600000;
  };
  let [lo, hi] = [9.5, 15];
  for (let i = 0; i < 40; i++) {
    const [p, q] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3];
    if (alt(p) < alt(q)) lo = p;
    else hi = q;
  }
  return { rise: cross(3, 10), noon: start + ((lo + hi) / 2) * 3600000, set: cross(15, 22) };
}

/** When the moon rises and sets on the day of `ms` in Madinah; null when it does not on that day. */
export function moonTimes(ms: number): { rise: number | null; set: number | null } {
  const from = atHour(ms, 0);
  const high = (t: number): number => heavensAt(t).moon.alt + 0.0045;
  const out: { rise: number | null; set: number | null } = { rise: null, set: null };
  const step = 1200000;
  let was = high(from);
  for (let t = from + step; t <= from + 86400000; t += step) {
    const is = high(t);
    if (was < 0 !== is < 0) {
      let [a, b] = [t - step, t];
      for (let i = 0; i < 12; i++) {
        const m = (a + b) / 2;
        if (high(m) < 0 === was < 0) a = m;
        else b = m;
      }
      out[was < 0 ? 'rise' : 'set'] = b;
    }
    was = is;
  }
  return out;
}
