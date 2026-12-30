/** The stars of the night sky, and where a star or a point on the Milky Way stands on the sphere of the sky. */
import type { Vector3 } from 'three';
import { degToRad, smoothstep } from '../../core/math';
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

/** Direction of a star or of a point on the Milky Way in the celestial frame: +y the pole, +x the equinox. */
export function celestialDir(raHours: number, decDeg: number, out: Vector3): Vector3 {
  const ra = degToRad(raHours * 15);
  const dec = degToRad(decDeg);
  const c = Math.cos(dec);
  return out.set(c * Math.cos(ra), Math.sin(dec), -c * Math.sin(ra));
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

/** How the sphere of the sky stands over a place. */
export interface SkyTurn {
  /** Height of the pole of the sky, which is the latitude of the place (degrees). */
  latitude: number;
  /** The way to the pole, clockwise from -z (degrees). */
  north: number;
  /** Star time (hours): the right ascension of the stars that stand highest. */
  hour: number;
}

/** Where a place in the celestial frame (right ascension in hours, declination in degrees) is seen under a turn of the sky. */
export function seenAt(raHours: number, decDeg: number, turn: SkyTurn, out: Vector3): Vector3 {
  const hour = degToRad((turn.hour - raHours) * 15);
  const dec = degToRad(decDeg);
  const lat = degToRad(turn.latitude);
  const north = degToRad(turn.north);
  const e = -Math.cos(dec) * Math.sin(hour);
  const n = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.cos(hour) * Math.sin(lat);
  const up = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(hour) * Math.cos(lat);
  return out.set(e * Math.cos(north) + n * Math.sin(north), up, e * Math.sin(north) - n * Math.cos(north));
}
