import type { Color, DataTexture, IUniform, Vector2, Vector3 } from 'three';

/** What the atmospheric fog (fog.ts) needs besides three's own fog colour and density. */
export interface FogUniforms {
  /** World direction toward the light that warms the haze. */
  uFogSun: IUniform<Vector3>;
  /** Colour the haze takes on toward that light (black when it is hidden). */
  uFogSunColor: IUniform<Color>;
  /** Height at which the haze is thickest. */
  uFogBase: IUniform<number>;
}

/** Tileable detail textures and the wind, shared by every surface shader. */
export interface SurfaceUniforms extends FogUniforms {
  uTime: IUniform<number>;
  /** 0 low (drawn straight to the screen, without bloom), 1 medium, 2 high. */
  uQuality: IUniform<number>;
  uNoiseTex: IUniform<DataTexture | null>;
  uGroundTex: IUniform<DataTexture | null>;
  uRockTex: IUniform<DataTexture | null>;
  /** Wind over the ground (x, z), length 0..1. */
  uWindV: IUniform<Vector2>;
}
