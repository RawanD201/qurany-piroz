import type { ChapterDefinition, ChapterId, ShotPoint, StageId, TimeOfDayName, WorldSnapshot } from '../../core/types';

/** The state of the world at the start of a chapter; what is not given is calm, empty and dry. */
export function world(stage: StageId, scene: ChapterId | null, timeOfDay: TimeOfDayName, o: Partial<WorldSnapshot> = {}): WorldSnapshot {
  return { stage, scene, timeOfDay, sea: 'calm', crowd: 'hidden', pursuers: 'hidden', rain: 0, swarm: 0, ...o };
}

/** A point `lift` metres above the ground. */
export const g = (x: number, lift: number, z: number): ShotPoint => [x, { ground: lift }, z];

export type Chapter = ChapterDefinition;
