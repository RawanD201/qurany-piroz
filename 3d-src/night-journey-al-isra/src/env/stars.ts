/**
 * The real stars, and where a star or a point on the Milky Way stands on the sphere of the sky, carried
 * back to about 620 CE by the slow turning of the Earth's axis. The date of the journey is not known, so
 * which stars were overhead at which hour is an artistic choice.
 */
import type { Vector3 } from 'three';
import { DEG, smoothstep } from '../core/math';
import { STAR_COUNT, STAR_ROWS } from './starData';

/** One star: right ascension in hours, declination in degrees, magnitude, colour index B-V (null: not known). */
export interface Star {
  ra: number;
  dec: number;
  mag: number;
  bv: number | null;
}

/** Every star the naked eye can see, brightest first. */
export function readStars(): Star[] {
  const text = atob(STAR_ROWS);
  const bytes = new DataView(Uint8Array.from(text, (c) => c.charCodeAt(0)).buffer);
  return Array.from({ length: STAR_COUNT }, (_, i) => {
    const at = i * 6;
    const colour = bytes.getUint8(at + 5);
    return {
      ra: (bytes.getUint16(at, true) / 65536) * 24,
      dec: (bytes.getInt16(at + 2, true) / 32767) * 90,
      mag: bytes.getUint8(at + 4) / 30 - 1.5,
      bv: colour === 255 ? null : colour / 100 - 0.4,
    };
  });
}

/** Equatorial coordinates (radians) to the celestial frame: +y the pole, +x the equinox. */
export function equatorial(ra: number, dec: number, out: Vector3): Vector3 {
  const c = Math.cos(dec);
  return out.set(c * Math.cos(ra), Math.sin(dec), -c * Math.sin(ra));
}

const OBLIQUITY = 23.52 * DEG;
/** How far the equinox moved along the ecliptic between about 620 CE and 2000. */
const DRIFT = 19.28 * DEG;

/** Carries a direction given for the epoch 2000 back to about 620 CE. */
export function precess(v: Vector3): Vector3 {
  // Into ecliptic coordinates, back along the ecliptic, and out again.
  const ce = Math.cos(OBLIQUITY);
  const se = Math.sin(OBLIQUITY);
  const [x, y, z] = [v.x, -v.z, v.y];
  const ey = y * ce + z * se;
  const ez = -y * se + z * ce;
  const cd = Math.cos(DRIFT);
  const sd = Math.sin(DRIFT);
  const rx = x * cd + ey * sd;
  const ry = -x * sd + ey * cd;
  return v.set(rx, ry * se + ez * ce, -(ry * ce - ez * se));
}

/** Direction of a star or of a point on the Milky Way, about 620 CE. */
export function celestialDir(raHours: number, decDeg: number, out: Vector3): Vector3 {
  return precess(equatorial(raHours * 15 * DEG, decDeg * DEG, out));
}

/**
 * Light of a star, from its colour index. The eye sees colour only in the bright ones, and only a
 * breath of it: blue-white Rigel, golden Capella, orange Betelgeuse. The faint are all white.
 */
export function starTint(bv: number | null, mag: number): [number, number, number] {
  const t = Math.max(-0.3, Math.min(1.8, bv ?? 0.3));
  const strength = 0.8 - 0.62 * smoothstep(1.5, 4.8, mag);
  const pale = (v: number): number => 1 + (v - 1) * strength;
  if (t < 0.3) {
    const k = (t + 0.3) / 0.6;
    return [pale(0.66 + 0.32 * k), pale(0.78 + 0.2 * k), 1];
  }
  const k = Math.min(1, (t - 0.3) / 1.4);
  return [1, pale(0.97 - 0.3 * k), pale(0.94 - 0.56 * k)];
}
