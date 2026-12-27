import type { ChapterDefinition, ChapterId, ShotPoint, StageId, TimeOfDayName, WorldSnapshot } from '../../core/types';

/** The state of the world at the start of a chapter. */
export const world = (stage: StageId, scene: ChapterId, timeOfDay: TimeOfDayName): WorldSnapshot => ({ stage, scene, timeOfDay });

/** A point `lift` metres above the ground. */
export const g = (x: number, lift: number, z: number): ShotPoint => [x, { ground: lift }, z];

/** A point seen from `c` toward a compass direction (degrees): `ahead` metres on, `side` to the right. */
export function toward(c: { x: number; z: number }, az: number, ahead: number, side: number, lift: number): ShotPoint {
  const a = (az * Math.PI) / 180;
  const [s, k] = [Math.sin(a), -Math.cos(a)];
  return g(c.x + s * ahead - k * side, lift, c.z + k * ahead + s * side);
}

export type Chapter = ChapterDefinition;
