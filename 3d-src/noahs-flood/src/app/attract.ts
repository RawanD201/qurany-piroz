/** The picture behind the title. */
import type { Vector3 } from 'three';
import type { ArkPose, EnvState } from '../core/types';
import { seenHeight } from '../world/terrainHeight';

/**
 * The picture behind the title: the ark alone on the open flood of chapter 8,
 * as the clouds part. `turn` is the camera's bearing from the ark's bow.
 */
export const HERO = {
  chapter: 'end',
  moment: 0.4,
  env: { arkPath: 0.7, waterLevel: 140, rain: 0, storm: 0.2, lightning: 0, springs: 0, waves: 0.4, haze: 0.4, sunElevation: 12, sunAzimuth: 230 } satisfies Partial<EnvState>,
  turn: 2.7,
  distance: 170,
  height: 18,
  fov: 42,
};

/** Where it is seen from, a little to and fro. */
export function attractPlace(ark: Readonly<ArkPose>, env: Readonly<EnvState>, time: number, wide: boolean, out: Vector3): Vector3 {
  const a = ark.yaw + HERO.turn + Math.sin(time * 0.021) * 0.12;
  const r = (wide ? 1 : 1.9) * HERO.distance + Math.sin(time * 0.034) * 12;
  const x = ark.position.x + Math.sin(a) * r;
  const z = ark.position.z + Math.cos(a) * r;
  const floor = Math.max(seenHeight(x, z, env), env.waterLevel);
  return out.set(x, floor + HERO.height + Math.sin(time * 0.05) * 2, z);
}
