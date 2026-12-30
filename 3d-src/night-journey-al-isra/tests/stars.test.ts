import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DEG } from '../src/core/math';
import { celestialDir, readStars, starTint } from '../src/env/stars';
import { STAR_TIME, skyBodies } from '../src/env/Atmosphere';

const stars = readStars();

describe('the stars', () => {
  it('are those of a clear, dark sky, brightest first', () => {
    const upTo = (m: number): number => stars.filter((s) => s.mag <= m).length;
    expect(upTo(1.5)).toBeGreaterThan(18);
    expect(upTo(1.5)).toBeLessThan(26);
    for (const m of [3, 4, 5]) expect(upTo(m + 1) / upTo(m)).toBeGreaterThan(2.6);
    expect(stars.every((s, i) => i === 0 || s.mag >= stars[i - 1].mag)).toBe(true);
  });

  it('stand where they stood about 620 CE', () => {
    // Spica was then almost on the equator, and today's pole star eight degrees from the pole.
    const dec = (ra: number, d: number): number => Math.asin(celestialDir(ra / 15, d, new Vector3()).y) / DEG;
    expect(dec(201.298, -11.161)).toBeGreaterThan(-4.5);
    expect(dec(201.298, -11.161)).toBeLessThan(-3);
    expect(dec(37.955, 89.264)).toBeGreaterThan(81);
    expect(dec(37.955, 89.264)).toBeLessThan(84);
  });

  it('show a colour only where the eye can see it', () => {
    const betelgeuse = starTint(1.85, 0.5);
    expect(betelgeuse[0]).toBeGreaterThan(betelgeuse[2] * 1.5);
    expect(starTint(1.85, 6)[2]).toBeGreaterThan(0.85);
  });

  it('have the moon among those of the zodiac', () => {
    const [moon, sun] = [new Vector3(), new Vector3()];
    for (const hour of [20, 22, 24, 26]) {
      skyBodies(hour, moon, sun);
      // The moon's right ascension is the star time less its hour angle; its declination does not change.
      const ha = Math.atan2(-moon.x, moon.y * Math.cos(26 * DEG) + moon.z * Math.sin(26 * DEG));
      const ra = (hour - STAR_TIME) * 15 * DEG - ha;
      const dec = Math.asin(moon.y * Math.sin(26 * DEG) - moon.z * Math.cos(26 * DEG));
      const lat = Math.asin(Math.sin(dec) * Math.cos(23.52 * DEG) - Math.cos(dec) * Math.sin(23.52 * DEG) * Math.sin(ra)) / DEG;
      expect(Math.abs(lat)).toBeLessThan(6);
    }
  });
});
