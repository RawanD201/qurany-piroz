/**
 * Uniform objects shared by several shaders. Pass these exact objects (not
 * copies), so that one write per frame reaches every material.
 *
 * Writers: app/App.ts (uTime, detail textures, lamp map once at load) and
 * env/Atmosphere.ts (everything about light, sky and fog).
 */
import { Color, Vector2, Vector3, Vector4, type DataTexture, type Texture } from 'three';
import type { SurfaceUniforms } from '../gfx/uniforms';

export interface SharedUniforms extends SurfaceUniforms {
  /** Toward the light that throws the shadows: the sun by day, the moon by night. */
  uKeyDir: { value: Vector3 };
  /** Its light as it reaches the ground (black when neither is up). */
  uKeyColor: { value: Color };
  /** What reaches the ground from all of the sky. */
  uSkyFill: { value: Color };
  uSunDir: { value: Vector3 };
  uMoonDir: { value: Vector3 };
  uSkyLut: { value: Texture | null };
  /** 0..1 how dark it is. */
  uNight: { value: number };
  /** 0..1 oil lamps lit. */
  uLamps: { value: number };
  /** Warmth of the lamps on the ground around them (gfx/nightLight.ts). */
  uLampTex: { value: DataTexture | null };
  /** Centre x, centre z and half size of the square it covers. */
  uLampA: { value: Vector4 };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
    uWindV: { value: new Vector2(0.14, -0.1) },
    uFogSun: { value: new Vector3(0, 1, 0) },
    uFogSunColor: { value: new Color(0, 0, 0) },
    uFogBase: { value: 0 },
    uKeyDir: { value: new Vector3(0.4, 0.8, 0.3).normalize() },
    uKeyColor: { value: new Color(1, 1, 1) },
    uSkyFill: { value: new Color(1, 1, 1) },
    uSunDir: { value: new Vector3(0.4, 0.8, 0.3).normalize() },
    uMoonDir: { value: new Vector3(-0.4, 0.8, 0.3).normalize() },
    uSkyLut: { value: null },
    uNight: { value: 0 },
    uLamps: { value: 0 },
    uLampTex: { value: null },
    uLampA: { value: new Vector4(0, 0, 1, 0) },
  };
}
