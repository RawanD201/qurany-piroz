/**
 * Uniform objects shared by several custom shaders. Pass these exact objects
 * (not copies) into ShaderMaterial.uniforms / onBeforeCompile so that a single
 * write per frame updates every material.
 *
 * Writers:
 *   - app/App.ts      : uTime, uWaterLevel, uLandSink, uWaves, uArk*, uMudLine, the detail
 *                       textures and the terrain map (once, at load)
 *   - env/atmosphere  : uSunDir, uSunColor, uSkyZenith, uSkyHorizon, uStorm,
 *                       uRain, uLightning, uWind, uWetness, uFogColor,
 *                       uFogSunColor, uFogBase
 *   - world/Ark       : uLampOn, uDoorOpen
 */
import { Color, Matrix4, Vector2, Vector3, type Texture } from 'three';

export interface SharedUniforms {
  uTime: { value: number };
  /** Normalised direction from the scene toward the sun. */
  uSunDir: { value: Vector3 };
  /** Sun radiance colour (already scaled by storm darkening). */
  uSunColor: { value: Color };
  uSkyZenith: { value: Color };
  uSkyHorizon: { value: Color };
  uFogColor: { value: Color };
  uStorm: { value: number };
  uRain: { value: number };
  uWaves: { value: number };
  /** Metres by which the hills lie lower than they stand, so that the flood covers them (world/terrainHeight.ts). */
  uLandSink: { value: number };
  uWaterLevel: { value: number };
  /** Current lightning flash brightness 0..1 (already photosensitivity-limited). */
  uLightning: { value: number };
  /** Wind direction (XZ) scaled by strength (0..1). */
  uWind: { value: Vector2 };
  /** 0..1 how wet surfaces look. */
  uWetness: { value: number };
  /** Ark waterline centre in world space (x, waterline y, z). */
  uArkPos: { value: Vector3 };
  uArkYaw: { value: number };
  /** 1 when the ark floats (calm the swell around the hull), 0 otherwise. */
  uArkFloat: { value: number };
  /** 1 when the hull is built enough to hide water inside its footprint. */
  uArkHull: { value: number };
  /** Highest water line of the flood once it is receding (ground below it looks muddy); 0 before. */
  uMudLine: { value: number };
  /** Colour of haze lit by the sun (black when overcast). */
  uFogSunColor: { value: Color };
  /** Height at which the mist is thickest. */
  uFogBase: { value: number };
  /** World → ark-local transform. */
  uArkInv: { value: Matrix4 };
  /** 1 once the ark is roofed and its lamps are lit. */
  uLampOn: { value: number };
  /** 0..1 how far the side door stands open. */
  uDoorOpen: { value: number };
  /** Tileable detail textures (gfx/textures.ts). */
  uNoiseTex: { value: Texture | null };
  uGroundTex: { value: Texture | null };
  uRockTex: { value: Texture | null };
  uWaterTex: { value: Texture | null };
  /** Terrain map (world/Terrain.ts): R ground height, G how grassy the ground is. */
  uTerrainTex: { value: Texture | null };
  /** uv = xz * x + y. */
  uTerrainUv: { value: Vector2 };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uSunDir: { value: new Vector3(0.4, 0.6, 0.5).normalize() },
    uSunColor: { value: new Color(1, 0.95, 0.85) },
    uSkyZenith: { value: new Color(0.25, 0.45, 0.75) },
    uSkyHorizon: { value: new Color(0.75, 0.8, 0.85) },
    uFogColor: { value: new Color(0.75, 0.8, 0.85) },
    uStorm: { value: 0 },
    uRain: { value: 0 },
    uWaves: { value: 0 },
    uWaterLevel: { value: 1 },
    uLandSink: { value: 0 },
    uLightning: { value: 0 },
    uWind: { value: new Vector2(0.2, 0.1) },
    uWetness: { value: 0 },
    uArkPos: { value: new Vector3() },
    uArkYaw: { value: 0 },
    uArkFloat: { value: 0 },
    uArkHull: { value: 0 },
    uMudLine: { value: 0 },
    uFogSunColor: { value: new Color(0, 0, 0) },
    uFogBase: { value: 0 },
    uArkInv: { value: new Matrix4() },
    uLampOn: { value: 0 },
    uDoorOpen: { value: 0 },
    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
    uWaterTex: { value: null },
    uTerrainTex: { value: null },
    uTerrainUv: { value: new Vector2(1, 0) },
  };
}
