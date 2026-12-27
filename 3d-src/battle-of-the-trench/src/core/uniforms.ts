/**
 * Uniform objects shared by several custom shaders. Pass these exact objects
 * (not copies) into ShaderMaterial.uniforms / onBeforeCompile so that a single
 * write per frame updates every material.
 *
 * Writers:
 *   - app/App.ts      : uTime, uDig, uCollapse, uWithdraw, uCamps, uDust
 *   - env/Atmosphere  : uSunDir, uSunColor, uSkyZenith, uSkyHorizon, uFogColor,
 *                       uDaylight, uNight, uWind, uStorm
 */
import { Color, Vector2, Vector3 } from 'three';

export interface SharedUniforms {
  uTime: { value: number };
  /** Normalised direction from the scene toward the sun (or the moon at night). */
  uSunDir: { value: Vector3 };
  /** Direct light colour (already scaled for dusk, night and cloud). */
  uSunColor: { value: Color };
  uSkyZenith: { value: Color };
  uSkyHorizon: { value: Color };
  uFogColor: { value: Color };
  /** 0..1 overall daylight (1 = noon, ~0.05 = night). */
  uDaylight: { value: number };
  /** 0..1 how dark it is (lamps and fires glow). */
  uNight: { value: number };
  /** Wind direction (XZ) scaled by strength (0..~2.5 in the storm). */
  uWind: { value: Vector2 };
  /** 0..1 strength of the great wind (storm flapping, streaming dust). */
  uStorm: { value: number };
  /** 0..1 progress of digging the trench. */
  uDig: { value: number };
  /** 0..1 confederate tents standing (pitched). */
  uCamps: { value: number };
  /** 0..1 tents blown down by the wind. */
  uCollapse: { value: number };
  /** 0..1 tents struck as the confederates leave. */
  uWithdraw: { value: number };
  /** 0..1 dust settling on surfaces after the storm. */
  uDust: { value: number };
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
    uStorm: { value: 0 },
    uDig: { value: 0 },
    uCamps: { value: 0 },
    uCollapse: { value: 0 },
    uWithdraw: { value: 0 },
    uDust: { value: 0 },
  };
}
