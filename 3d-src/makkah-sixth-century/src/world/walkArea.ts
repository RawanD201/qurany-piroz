/** Where a visitor may go: on foot over the whole traced map, in the air also some way beyond it. */
import { MAKKAH_MAP } from './makkahGround';

const EDGE = 14;
const FLY = 1500;

const within = (x: number, z: number, more: number): boolean => x > MAKKAH_MAP.x0 - more && x < MAKKAH_MAP.x1 + more && z > MAKKAH_MAP.z0 - more && z < MAKKAH_MAP.z1 + more;

export const walkable = (x: number, z: number, margin = 0): boolean => within(x, z, margin - EDGE);
export const flyable = (x: number, z: number): boolean => within(x, z, FLY);
