/**
 * Uniform objects shared by several custom shaders. Pass these exact objects
 * (not copies) into materials so that a single write per frame updates every
 * material.
 *
 * Writers:
 *   - app/App.ts      : uTime
 *   - env/Atmosphere  : uSunDir, uSunColor, uSkyZenith, uSkyHorizon, uFogColor,
 *                       uDaylight, uNight, uWind, uDream
 */
import { Color, Vector2, Vector3 } from 'three';

export interface SharedUniforms {
  uTime: { value: number };
  /** Normalised direction toward the sun (or the moon at night). */
  uSunDir: { value: Vector3 };
  uSunColor: { value: Color };
  uSkyZenith: { value: Color };
  uSkyHorizon: { value: Color };
  uFogColor: { value: Color };
  /** 0..1 overall daylight (1 = noon, ~0.05 = moonlit night). */
  uDaylight: { value: number };
  /** 0..1 how dark it is (lamps glow). */
  uNight: { value: number };
  /** Wind direction (XZ) scaled by strength (0..1). */
  uWind: { value: Vector2 };
  /** 0..1 dream-like tint. */
  uDream: { value: number };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uSunDir: { value: new Vector3(0.4, 0.6, 0.5).normalize() },
    uSunColor: { value: new Color(1, 0.95, 0.85) },
    uSkyZenith: { value: new Color(0.25, 0.45, 0.75) },
    uSkyHorizon: { value: new Color(0.75, 0.8, 0.85) },
    uFogColor: { value: new Color(0.75, 0.8, 0.85) },
    uDaylight: { value: 1 },
    uNight: { value: 0 },
    uWind: { value: new Vector2(0.2, 0.1) },
    uDream: { value: 0 },
  };
}
