import type { StormState } from '../core/types';
import { type HeightGrid, sampleGrid } from './heightGrid';
import { HALL } from './layout';
import type { Heaps } from './settlement/heaps';
import { driftHeight } from './storm';

/** The hall's three steps towards the plaza: half their width, and how deep each is. */
const STEPS_HALF = HALL.hw * 0.7;
const STEP_DEPTH = 0.7;

/**
 * What one stands on at (x, z): the terrain, the sand as it lies now, heaps of rubble, and
 * the hall's platform with the steps up to it.
 */
export function createGround(grid: HeightGrid, storm: Readonly<StormState>, heaps?: Heaps): (x: number, z: number) => number {
  const base = sampleGrid(grid, HALL.x, HALL.z);
  return (x, z) => {
    const dx = Math.abs(x - HALL.x);
    if (dx < HALL.hw && Math.abs(z - HALL.z) < HALL.hd) return base + HALL.height;
    let g = sampleGrid(grid, x, z);
    if (storm.sand > 0) g += driftHeight(x, z, storm.sand);
    if (heaps && storm.damage > 0) g = Math.max(g, heaps.top(x, z, storm.damage));
    // The first step begins a little way out from the platform.
    const out = z - HALL.z - HALL.hd - STEP_DEPTH / 2;
    if (dx < STEPS_HALF && out > -STEP_DEPTH && out < STEP_DEPTH * 3) g = Math.max(g, base + (HALL.height * (3 - Math.max(0, Math.floor(out / STEP_DEPTH)))) / 4);
    return g;
  };
}
