import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DEG } from '../src/core/math';
import { Clock, dayHour, nightHour } from '../src/sky/Clock';
import { SkyLight } from '../src/sky/SkyLight';
import { createSkyState, skyAt } from '../src/sky/SkyState';
import { celestialDir, readStars, starTint } from '../src/sky/stars';
import { atHour, daysOf, heavensAt, hourOf, moonAt, starTime, sunAt, sunTimes } from '../src/sky/astronomy';

const utc = (y: number, m: number, d: number, h = 0, min = 0): number => Date.UTC(y, m - 1, d, h, min);
const deg = (r: number): number => ((r / DEG) % 360 + 360) % 360;

describe('the heavens', () => {
  it('matches the worked examples in Meeus', () => {
    // Example 25.a (13 October 1992) and 47.a (12 April 1992), both at 0h dynamical time.
    const early = 70000;
    const sun = sunAt(daysOf(utc(1992, 10, 13) - early));
    expect(deg(sun.ra)).toBeCloseTo(198.381, 2);
    expect(sun.dec / DEG).toBeCloseTo(-7.785, 2);
    const moon = moonAt(daysOf(utc(1992, 4, 12) - early));
    expect(Math.abs(deg(moon.ra) - 134.6885)).toBeLessThan(0.03);
    expect(Math.abs(moon.dec / DEG - 13.7684)).toBeLessThan(0.03);
    expect(Math.abs(moon.dist - 368409.7)).toBeLessThan(60);
    // Example 12.b: star time at Greenwich, 10 April 1987, 19:21 UT.
    expect(deg(starTime(daysOf(utc(1987, 4, 10, 19, 21)), 0))).toBeCloseTo(128.7379, 3);
  });

  it('lifts the sun almost overhead at midsummer, but never quite', () => {
    // Madinah lies a degree north of the tropic: 90° − 24.467° + 23.436° = 88.97°.
    const day = sunTimes(utc(2026, 6, 21, 9));
    expect(heavensAt(day.noon).sun.alt / DEG).toBeCloseTo(88.97, 1);
    expect(hourOf(day.noon)).toBeCloseTo(12.39, 1);
  });

  it('knows full and new moons and eclipses', () => {
    // Total solar eclipse of 2 August 2027, seen from Madinah about 13:25 local time.
    const eclipse = heavensAt(utc(2027, 8, 2, 10, 25));
    expect(eclipse.lit).toBeLessThan(0.002);
    expect(Math.hypot(eclipse.sun.alt - eclipse.moon.alt, (eclipse.sun.az - eclipse.moon.az) * Math.cos(eclipse.sun.alt)) / DEG).toBeLessThan(0.25);
    // Total lunar eclipse of 3 March 2026.
    expect(heavensAt(utc(2026, 3, 3, 11, 34)).lit).toBeGreaterThan(0.999);
  });

  it('rises in the east and sets in the west', () => {
    const day = utc(2026, 3, 20, 9);
    const t = sunTimes(day);
    expect(hourOf(t.noon)).toBeCloseTo(12.47, 1);
    expect(heavensAt(t.rise).sun.az / DEG).toBeCloseTo(90, 0);
    expect(heavensAt(t.set).sun.az / DEG).toBeCloseTo(270, 0);
    expect((t.set - t.rise) / 3600000).toBeCloseTo(12.1, 1);
  });
});

describe('the clock', () => {
  it('shows the present, a day and a night of today', () => {
    for (let k = 0; k < 40; k++) {
      const now = utc(2026, 1, 3, 5) + k * 9.4 * 86400000;
      const s = createSkyState();
      expect(skyAt(atHour(now, dayHour(now)), s).sun.alt / DEG).toBeGreaterThan(20);
      expect(skyAt(atHour(now, nightHour(now)), s).sun.alt / DEG).toBeLessThan(-14);
      const c = new Clock(() => now);
      expect(c.ms).toBe(now);
      c.set('night');
      for (let i = 0; i < 80; i++) c.update(0.1);
      expect(c.ms).toBe(c.target);
      c.set('now', undefined, true);
      expect(c.ms).toBe(now);
      c.drag(6.5);
      expect(hourOf(c.ms)).toBeCloseTo(6.5, 6);
    }
  });

  it('stays in the night it is already in', () => {
    for (let k = 0; k < 30; k++) {
      const now = atHour(utc(2026, 1, 3, 12) + k * 86400000, 2);
      const c = new Clock(() => now);
      c.set('night');
      expect(Math.abs(c.target - now) / 3600000).toBeLessThanOrEqual(3);
    }
    // By day it is the evening to come.
    const day = utc(2026, 5, 3, 9);
    expect(nightHour(day)).toBeGreaterThan(19);
  });
});

describe('the light of the sky', () => {
  it('is blue at noon, red at sunset and dark at night', () => {
    const l = new SkyLight();
    l.update(70 * DEG);
    expect(l.sky.b).toBeGreaterThan(l.sky.r * 1.6);
    const noon = l.sun.clone();
    expect(noon.r / noon.b).toBeLessThan(1.5);
    l.update(2 * DEG);
    expect(l.sun.r / l.sun.b).toBeGreaterThan(3);
    expect(l.sun.r).toBeLessThan(noon.r);
    l.update(-3 * DEG);
    expect(l.sun.r).toBe(0);
    expect(l.clouds.r).toBeGreaterThan(l.clouds.b);
    l.update(-20 * DEG);
    expect(l.sky.r + l.sky.g + l.sky.b).toBe(0);
  });
});

describe('the stars', () => {
  const stars = readStars();
  /** Degrees between a star and a place in the sky: right ascension in degrees, declination. */
  const from = (s: { ra: number; dec: number }, ra: number, dec: number): number =>
    celestialDir(s.ra, s.dec, new Vector3()).angleTo(celestialDir(ra / 15, dec, new Vector3())) / DEG;

  it('has as many as a clear, dark sky, brightest first', () => {
    const upTo = (m: number): number => stars.filter((s) => s.mag <= m).length;
    expect(upTo(1.5)).toBeGreaterThan(18);
    expect(upTo(1.5)).toBeLessThan(26);
    expect(upTo(3)).toBeGreaterThan(155);
    expect(upTo(3)).toBeLessThan(190);
    // Each step of one magnitude brings about three times as many.
    for (const m of [3, 4, 5]) expect(upTo(m + 1) / upTo(m)).toBeGreaterThan(2.6);
    expect(stars.every((s, i) => i === 0 || s.mag >= stars[i - 1].mag)).toBe(true);
  });

  it('puts well-known stars in their places', () => {
    const known: ReadonlyArray<readonly [string, number, number, number]> = [
      ['Sirius', 101.287, -16.716, -1.46], ['Canopus', 95.988, -52.696, -0.72], ['Vega', 279.235, 38.784, 0.03],
      ['Betelgeuse', 88.793, 7.407, 0.5], ['Antares', 247.352, -26.432, 0.96], ['Polaris', 37.955, 89.264, 2.02],
      ['Alcyone in the Pleiades', 56.871, 24.105, 2.87], ['Alnilam in the belt of Orion', 84.053, -1.202, 1.7],
    ];
    for (const [name, ra, dec, mag] of known) {
      const near = stars.filter((s) => from(s, ra, dec) < 0.05);
      expect(near.length, name).toBeGreaterThan(0);
      expect(Math.abs(near[0].mag - mag), name).toBeLessThan(0.15);
    }
    // The Pleiades are a cluster, not one star.
    expect(stars.filter((s) => s.mag < 5.8 && from(s, 56.75, 24.12) < 0.9).length).toBeGreaterThanOrEqual(7);
  });

  it('draws no star twice', () => {
    const bright = stars.filter((s) => s.mag < 4);
    const twins = bright.filter((s, i) => bright.some((o, k) => k > i && from(o, s.ra * 15, s.dec) < 0.02));
    expect(twins).toEqual([]);
  });

  it('gives only the bright ones a colour the eye can see', () => {
    const betelgeuse = starTint(1.85, 0.5);
    expect(betelgeuse[0]).toBeGreaterThan(betelgeuse[2] * 1.5);
    const rigel = starTint(-0.03, 0.12);
    expect(rigel[2]).toBeGreaterThan(rigel[0]);
    const faint = starTint(1.85, 6);
    expect(faint[2]).toBeGreaterThan(0.85);
  });
});
