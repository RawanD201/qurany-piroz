/**
 * Uniform objects shared by several custom shaders. Pass these exact objects
 * (not copies) into ShaderMaterial.uniforms / onBeforeCompile so that a single
 * write per frame updates every material.
 *
 * Writers:
 *   - app/App.ts      : uTime, uQuake, uRuin, uLife, uDust
 *   - env/Atmosphere  : uSunDir, uSunColor, uSkyZenith, uSkyHorizon, uFogColor,
 *                       uDaylight, uNight, uWind, uFlash
 */
import { Color, Vector2, Vector3 } from 'three';

export interface SharedUniforms {
  uTime: { value: number };
  /** Normalised direction from the scene toward the sun (or the moon at night). */
  uSunDir: { value: Vector3 };
  /** Direct light colour (already scaled for dusk, night and the dread). */
  uSunColor: { value: Color };
  uSkyZenith: { value: Color };
  uSkyHorizon: { value: Color };
  uFogColor: { value: Color };
  /** 0..1 overall daylight (1 = noon, ~0.05 = moonlit night). */
  uDaylight: { value: number };
  /** 0..1 how dark it is (lamps and hearths glow). */
  uNight: { value: number };
  /** Wind direction (XZ) scaled by strength (0..1). */
  uWind: { value: Vector2 };
  /** 0..1 ground trembling (vertex shaking of structures). */
  uQuake: { value: number };
  /** 0..1 ruin of free-standing buildings. */
  uRuin: { value: number };
  /** 0..1 everyday life (lamps lit, smoke). */
  uLife: { value: number };
  /** 0..1 dust coating surfaces after the event. */
  uDust: { value: number };
  /** 0..1 brightness of the single flash of the blast (photosensitivity-limited). */
  uFlash: { value: number };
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
    uQuake: { value: 0 },
    uRuin: { value: 0 },
    uLife: { value: 1 },
    uDust: { value: 0 },
    uFlash: { value: 0 },
  };
}
