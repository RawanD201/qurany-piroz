/** Where a visitor may go: on foot over the whole oasis and the foot of Uhud, in the air also some way beyond. */
import { WORLD } from './map/geography';

const EDGE = 14;
const FLY = 1500;

const within = (x: number, z: number, more: number): boolean => x > WORLD.x0 - more && x < WORLD.x1 + more && z > WORLD.z0 - more && z < WORLD.z1 + more;

export const walkable = (x: number, z: number, margin = 0): boolean => within(x, z, margin - EDGE);
export const flyable = (x: number, z: number): boolean => within(x, z, FLY);
