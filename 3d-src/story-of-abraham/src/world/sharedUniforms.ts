import * as THREE from 'three';
import type { PuffUniforms } from '../gfx/puffs';

/**
 * Uniform objects shared by every shader of the scene. Spreading them copies references to the same
 * `{ value }` objects, so one update a frame reaches every material.
 *
 * Written by the App: uTime, uQuality and the textures. Written by TimeOfDay: light, air and wind.
 */
export interface SharedUniforms {
  [name: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  /** 0 low, 1 medium, 2 high. Shaders may branch to cheaper paths. */
  uQuality: THREE.IUniform<number>;

  /** Direction TOWARDS the sun (may be below the horizon at night). */
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uMoonDir: THREE.IUniform<THREE.Vector3>;
  /** Direction TOWARDS the light that casts shadows: the sun by day, the moon by night. */
  uLightDir: THREE.IUniform<THREE.Vector3>;
  /** Linear colour of that light multiplied by its intensity. */
  uLightColor: THREE.IUniform<THREE.Color>;
  /** The same at the scale the plants and dust expect (uLightColor / 3). */
  uSunColor: THREE.IUniform<THREE.Color>;
  uAmbientSky: THREE.IUniform<THREE.Color>;
  uAmbientGround: THREE.IUniform<THREE.Color>;

  uFogColor: THREE.IUniform<THREE.Color>;
  /** Haze per metre near the ground (see gfx/fog.ts). */
  uFogDensity: THREE.IUniform<number>;
  /** Light that warms the haze, its colour, and the height where haze is thickest. */
  uFogSun: THREE.IUniform<THREE.Vector3>;
  uFogSunColor: THREE.IUniform<THREE.Color>;
  uFogBase: THREE.IUniform<number>;
  /** Wind over the ground (x, z), length 0..1. */
  uWindV: THREE.IUniform<THREE.Vector2>;

  /** Tileable detail (gfx/detailTextures.ts). */
  uNoiseTex: THREE.IUniform<THREE.DataTexture | null>;
  uGroundTex: THREE.IUniform<THREE.DataTexture | null>;
  uRockTex: THREE.IUniform<THREE.DataTexture | null>;
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uQuality: { value: 2 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.5, -0.8).normalize() },
    uMoonDir: { value: new THREE.Vector3(-0.4, 0.6, 0.6).normalize() },
    uLightDir: { value: new THREE.Vector3(0.3, 0.5, -0.8).normalize() },
    uLightColor: { value: new THREE.Color(2.6, 2.4, 2.1) },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uAmbientSky: { value: new THREE.Color(0.45, 0.55, 0.7) },
    uAmbientGround: { value: new THREE.Color(0.35, 0.3, 0.25) },
    uFogColor: { value: new THREE.Color(0.62, 0.7, 0.8) },
    uFogDensity: { value: 0.0002 },
    uFogSun: { value: new THREE.Vector3(0, 1, 0) },
    uFogSunColor: { value: new THREE.Color(0, 0, 0) },
    uFogBase: { value: 0 },
    uWindV: { value: new THREE.Vector2(0.2, -0.3) },
    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
  };
}

/** The names the shared scenery kit (gfx, plants, figures) uses, bound to this world's key light. */
export function kitUniforms(shared: SharedUniforms): PuffUniforms {
  return {
    uTime: shared.uTime,
    uQuality: shared.uQuality,
    uNoiseTex: shared.uNoiseTex,
    uGroundTex: shared.uGroundTex,
    uRockTex: shared.uRockTex,
    uWindV: shared.uWindV,
    uFogSun: shared.uFogSun,
    uFogSunColor: shared.uFogSunColor,
    uFogBase: shared.uFogBase,
    uSunDir: shared.uLightDir,
    uSunColor: shared.uSunColor,
    uSkyColor: shared.uAmbientSky,
    uFogColor: shared.uFogColor,
    uFogDensity: shared.uFogDensity,
  };
}
