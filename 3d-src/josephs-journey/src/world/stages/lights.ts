/**
 * A stage asks for up to MAX_POINT_LIGHTS warm point lights (lamps, fires,
 * braziers). The app owns a fixed rig of that many lights and copies the
 * active stage's requests into it every frame, so the number of lights in the
 * scene never changes (which would recompile every shader on a stage switch).
 */
import type { Vector3 } from 'three';

export const MAX_POINT_LIGHTS = 2;

export interface PointLightSpec {
  pos: Vector3;
  /** sRGB hex. */
  color: number;
  intensity: number;
  distance: number;
}
