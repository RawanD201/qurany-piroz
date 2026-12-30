import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { celestialDir, readStars, seenAt, starTint, type SkyTurn } from '../src/gfx/stars/stars';
import { THE_STAR, starTime } from '../src/story/scenes/people';
import { PRESETS, dirFrom, starsOver } from '../src/world/environment/TimeOfDay';

const DEG = Math.PI / 180;
/** How far a direction in the world is from the ecliptic, the road of the sun, the moon and the planets (degrees). */
const offEcliptic = (dir: Vector3, turn: SkyTurn): number => Math.abs(90 - dir.angleTo(seenAt(18, 66.56, turn, new Vector3())) / DEG);

const stars = readStars();
/** Degrees between a star and a place in the sky (degrees). */
const from = (s: { ra: number; dec: number }, ra: number, dec: number): number =>
  celestialDir(s.ra, s.dec, new Vector3()).angleTo(celestialDir(ra / 15, dec, new Vector3())) / DEG;

describe('the stars', () => {
  it('are those of a clear, dark sky, brightest first', () => {
    const upTo = (m: number): number => stars.filter((s) => s.mag <= m).length;
    expect(upTo(1.5)).toBeGreaterThan(18);
    expect(upTo(1.5)).toBeLessThan(26);
    for (const m of [3, 4, 5]) expect(upTo(m + 1) / upTo(m)).toBeGreaterThan(2.6);
    expect(stars.every((s, i) => i === 0 || s.mag >= stars[i - 1].mag)).toBe(true);
  });

  it('stand in their places', () => {
    const known: ReadonlyArray<readonly [string, number, number, number]> = [
      ['Sirius', 101.287, -16.716, -1.46], ['Vega', 279.235, 38.784, 0.03], ['Betelgeuse', 88.793, 7.407, 0.5],
      ['Antares', 247.352, -26.432, 0.96], ['Polaris', 37.955, 89.264, 2.02], ['Alcyone in the Pleiades', 56.871, 24.105, 2.87],
    ];
    for (const [name, ra, dec, mag] of known) {
      const near = stars.filter((s) => from(s, ra, dec) < 0.05);
      expect(near.length, name).toBeGreaterThan(0);
      expect(Math.abs(near[0].mag - mag), name).toBeLessThan(0.15);
    }
  });

  it('show a colour only where the eye can see it', () => {
    const betelgeuse = starTint(1.85, 0.5);
    expect(betelgeuse[0]).toBeGreaterThan(betelgeuse[2] * 1.5);
    expect(starTint(1.85, 6)[2]).toBeGreaterThan(0.85);
  });
});

describe('the sky over the land', () => {
  it('has its pole as high as the place is north, and turns from east to west', () => {
    const turn: SkyTurn = { latitude: 30, north: 0, hour: 6 };
    const pole = seenAt(0, 90, turn, new Vector3());
    expect(Math.asin(pole.y) / DEG).toBeCloseTo(30, 5);
    expect(pole.z).toBeLessThan(0);
    // Highest in the south when the star time is its right ascension; before that in the east (+x).
    const south = seenAt(6, 0, turn, new Vector3());
    expect(Math.asin(south.y) / DEG).toBeCloseTo(60, 5);
    expect(south.z).toBeGreaterThan(0);
    expect(seenAt(9, 0, turn, new Vector3()).x).toBeGreaterThan(0.5);
    // North can lie anywhere in the scene: clockwise from -z.
    expect(seenAt(0, 90, { ...turn, north: 90 }, new Vector3()).x).toBeGreaterThan(0.8);
  });

  it('turns whole: every star keeps its distance from the others', () => {
    const turn: SkyTurn = { latitude: 29, north: -113, hour: 2.8 };
    for (let i = 0; i < 40; i++) {
      const [a, b] = [stars[i], stars[i + 40]];
      const there = seenAt(a.ra, a.dec, turn, new Vector3()).angleTo(seenAt(b.ra, b.dec, turn, new Vector3()));
      expect(there).toBeCloseTo(celestialDir(a.ra, a.dec, new Vector3()).angleTo(celestialDir(b.ra, b.dec, new Vector3())), 6);
    }
  });

  it('keeps the moon on the road it really travels', () => {
    for (const name of ['dusk', 'night', 'predawn'] as const) for (const stage of ['town', 'hills', 'valley'] as const) {
      const turn = starsOver(name, stage);
      expect(turn, name).not.toBeNull();
      if (turn && PRESETS[name].moonVis > 0) expect(offEcliptic(dirFrom(PRESETS[name].moon), turn), `${name} ${stage}`).toBeLessThan(6);
    }
    expect(starsOver('morning', 'town')).toBeNull();
  });

  it('goes down with the star that Abraham sees, and no star of the maps stands there', () => {
    const height = (t: number): number => Math.asin(seenAt(...THE_STAR, { latitude: 31.5, north: 0, hour: starTime(t) }, new Vector3()).y) / DEG;
    expect(height(0)).toBeGreaterThan(15);
    for (let t = 1; t <= 14; t++) expect(height(t)).toBeLessThan(height(t - 1));
    expect(height(14.4)).toBeLessThan(0);
    expect(stars.filter((s) => s.mag < 4 && from(s, THE_STAR[0] * 15, THE_STAR[1]) < 0.5)).toEqual([]);
  });
});
