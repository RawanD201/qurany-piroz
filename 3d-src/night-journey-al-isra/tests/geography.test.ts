/**
 * The land between the two cities against the real one: waters, islands, peaks and the river at their places.
 */
import { describe, expect, it } from 'vitest';
import { placeAt } from '../src/world/geography';
import { JORDAN, JORDAN_LEVEL } from '../src/world/jordan';
import { DEAD_SEA_LEVEL, GALILEE_LEVEL, SEA_LEVEL, sceneHeight } from '../src/world/relief';
import { terrainHeight } from '../src/world/terrainHeight';

const ground = (lat: number, lon: number): number => terrainHeight(...placeAt(lat, lon));

/** Highest ground within about ten kilometres. */
function top(lat: number, lon: number): number {
  let h = -Infinity;
  for (let a = -0.1; a <= 0.1; a += 0.01) for (let b = -0.1; b <= 0.1; b += 0.01) h = Math.max(h, ground(lat + a, lon + b));
  return h;
}

describe('The land after the real one', () => {
  it('has water where there is sea', () => {
    const sea: Record<string, [number, number]> = {
      'Red Sea off Yanbu': [23.7, 37.2],
      'Red Sea off al-Wajh': [25.8, 35.8],
      'Gulf of Ayla': [28.8, 34.72],
      'Gulf of al-Qulzum': [28.6, 33.1],
      'Mediterranean off Gaza': [31.7, 34.0],
      'Mediterranean off Haifa': [32.9, 34.5],
    };
    for (const [name, at] of Object.entries(sea)) expect(ground(...at), name).toBeLessThan(SEA_LEVEL - 2);
  });

  it('keeps the harbours and the coast dry', () => {
    const dry: Record<string, [number, number]> = { Yanbu: [24.15, 38.12], 'al-Wajh': [26.25, 36.55], Duba: [27.4, 35.75], Gaza: [31.5, 34.47], Haifa: [32.75, 35.05] };
    for (const [name, at] of Object.entries(dry)) expect(ground(...at), name).toBeGreaterThan(SEA_LEVEL);
  });

  it('fills the two lakes of the rift to their own levels', () => {
    for (const lat of [31.4, 31.5, 31.6]) expect(ground(lat, 35.48), `Dead Sea ${lat}`).toBeLessThan(DEAD_SEA_LEVEL - 0.5);
    expect(ground(32.82, 35.59)).toBeLessThan(GALILEE_LEVEL - 0.5);
    // Their shores stand above them.
    expect(ground(31.45, 35.2)).toBeGreaterThan(DEAD_SEA_LEVEL + 20);
    expect(ground(31.45, 35.8)).toBeGreaterThan(DEAD_SEA_LEVEL + 20);
    expect(ground(32.8, 35.35)).toBeGreaterThan(GALILEE_LEVEL + 10);
  });

  it('lets the Jordan fall from one lake to the other in its bed', () => {
    expect(JORDAN_LEVEL[0]).toBeLessThan(GALILEE_LEVEL + 1);
    expect(JORDAN_LEVEL[JORDAN_LEVEL.length - 1]).toBeGreaterThan(DEAD_SEA_LEVEL - 1);
    for (let i = 1; i < JORDAN.length; i++) {
      expect(JORDAN_LEVEL[i], `${i}`).toBeLessThanOrEqual(JORDAN_LEVEL[i - 1] + 1e-6);
    }
    const covered = JORDAN.filter(([x, z], i) => terrainHeight(x, z) > JORDAN_LEVEL[i]);
    expect(covered.length / JORDAN.length).toBeLessThan(0.04);
  });

  it('raises the known mountains', () => {
    // A grid of kilometres cannot hold the very tops; Mount Catherine lies beyond the finer ones.
    const peaks: Record<string, [lat: number, lon: number, metres: number, least?: number]> = {
      'Jabal al-Lawz': [28.654, 35.305, 2549],
      'Mount Radwa': [24.6, 38.25, 2282],
      'Mount Hermon': [33.416, 35.857, 2814],
      'Mount Catherine': [28.51, 33.956, 2629, 0.5],
    };
    for (const [name, [lat, lon, h, least = 0.62]] of Object.entries(peaks)) {
      const got = top(lat, lon);
      expect(got, name).toBeGreaterThan(sceneHeight(h * least));
      expect(got, name).toBeLessThan(sceneHeight(h * 1.35));
    }
  });

  it('has the island of Tiran in the mouth of its gulf', () => {
    expect(top(27.95, 34.55)).toBeGreaterThan(SEA_LEVEL + 3);
  });
});
