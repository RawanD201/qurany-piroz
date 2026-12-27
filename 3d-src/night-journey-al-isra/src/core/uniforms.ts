/**
 * Uniform objects shared by several custom shaders. Pass these exact objects
 * (not copies) into ShaderMaterial.uniforms / onBeforeCompile so that a single
 * write per frame updates every material.
 *
 * Writers:
 *   - app/App.ts       : uTime, uLamps, uLightPos, uLightGlow, the detail textures
 *                        and the lamp map (once, at load)
 *   - env/Atmosphere   : uMoonDir, uMoonColor, uSunDir, uDawn, uNight, uSky*, uFog*, uWindV
 */
import type { DataTexture} from 'three';
import { Color, Vector2, Vector3, Vector4 } from 'three';
import type { SurfaceUniforms } from '../gfx/uniforms';

export interface SharedUniforms extends SurfaceUniforms {
  /** Normalised direction from the scene toward the moon. */
  uMoonDir: { value: Vector3 };
  /** The moon's light as it reaches the ground (black once it has set). */
  uMoonColor: { value: Color };
  /** Normalised direction toward the (hidden) sun, for the dawn glow. */
  uSunDir: { value: Vector3 };
  uSkyZenith: { value: Color };
  uSkyHorizon: { value: Color };
  uFogColor: { value: Color };
  /** 0..1 first light of dawn. */
  uDawn: { value: number };
  /** 0..1 how dark it is (lamps glow). */
  uNight: { value: number };
  /** 0..1 oil lamps lit. */
  uLamps: { value: number };
  /** Warmth of the lamps on the ground around them (gfx/nightLight.ts): Makkah left, Jerusalem right. */
  uLampTex: { value: DataTexture | null };
  /** Centre x, centre z and half size of the two squares it covers. */
  uLampA: { value: Vector4 };
  uLampB: { value: Vector4 };
  uLampC: { value: Vector4 };
  /** World position of the symbolic light. */
  uLightPos: { value: Vector3 };
  /** Strength of the light's soft glow on nearby surfaces (0 when it is far above the ground). */
  uLightGlow: { value: number };
  /** The same light seen from high above the land. */
  uLightWide: { value: number };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
    uWindV: { value: new Vector2(0.12, -0.08) },
    uFogSun: { value: new Vector3(0, 1, 0) },
    uFogSunColor: { value: new Color(0, 0, 0) },
    uFogBase: { value: 0 },
    uMoonDir: { value: new Vector3(-0.6, 0.7, 0.1).normalize() },
    uMoonColor: { value: new Color(0.3, 0.4, 0.6) },
    uSunDir: { value: new Vector3(0.8, -0.5, 0.1).normalize() },
    uSkyZenith: { value: new Color(0.01, 0.015, 0.04) },
    uSkyHorizon: { value: new Color(0.04, 0.06, 0.12) },
    uFogColor: { value: new Color(0.04, 0.06, 0.12) },
    uDawn: { value: 0 },
    uNight: { value: 1 },
    uLamps: { value: 0.6 },
    uLampTex: { value: null },
    uLampA: { value: new Vector4(0, 0, 1, 0) },
    uLampB: { value: new Vector4(0, 0, 1, 0) },
    uLampC: { value: new Vector4(0, 0, 1, 0) },
    uLightPos: { value: new Vector3(0, -1000, 0) },
    uLightGlow: { value: 0 },
    uLightWide: { value: 0 },
  };
}
