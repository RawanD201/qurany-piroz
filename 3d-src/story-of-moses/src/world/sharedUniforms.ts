import * as THREE from 'three';
import type { PuffUniforms } from '../gfx/puffs';

/**
 * Uniform objects shared by every custom shader in the scene.
 *
 * Usage in a ShaderMaterial:
 *   uniforms: { ...pickShared(shared, ['uTime', 'uOpenFront', ...]), uOwn: { value: 1 } }
 * or simply `{ ...shared, ...own }`. Spreading copies the *references* to the
 * same `{ value }` objects, so a single update per frame reaches all materials.
 *
 * For onBeforeCompile on built-in materials: `Object.assign(shader.uniforms, shared)`.
 *
 * Owners (who writes each value every frame):
 *   uTime, uCameraPos, uCorridorFactor, uQuality ............ App
 *   uOpenFront, uCloseFront, uTurbulence, uRipple ............ SeaController
 *   uSunDir ... uWind (all sky / light / fog values) ......... TimeOfDay
 *   uHeightTex, uHeightBounds ................................ App (bakeHeightTexture)
 *   uFoamTex .................................................. App (generateWaterTextures)
 */
export interface SharedUniforms {
  [name: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 = camera outside the passage, 1 = deep inside the opened passage. */
  uCorridorFactor: THREE.IUniform<number>;
  /** 0 low, 1 medium, 2 high. Shaders may branch to cheaper paths. */
  uQuality: THREE.IUniform<number>;

  // --- Sea state (see seaMath.ts) ---
  uOpenFront: THREE.IUniform<number>;
  uCloseFront: THREE.IUniform<number>;
  uTurbulence: THREE.IUniform<number>;
  /** x, z = origin; z component of vec4 = start time (uTime); w = strength (0 = inactive). */
  uRipple: THREE.IUniform<THREE.Vector4>;
  /** Where a ship lies (x, z) and how far the water about it is calm (metres; 0: nowhere). */
  uMooring: THREE.IUniform<THREE.Vector3>;

  // --- Sky, light and atmosphere (see TimeOfDay) ---
  /** Direction TOWARDS the sun (may be below the horizon at night). */
  uSunDir: THREE.IUniform<THREE.Vector3>;
  /** Direction TOWARDS the moon. */
  uMoonDir: THREE.IUniform<THREE.Vector3>;
  /** Direction TOWARDS the key light used for shading (sun by day, moon by night). */
  uLightDir: THREE.IUniform<THREE.Vector3>;
  /** Linear key-light colour multiplied by intensity. */
  uLightColor: THREE.IUniform<THREE.Color>;
  uSkyZenith: THREE.IUniform<THREE.Color>;
  uSkyHorizon: THREE.IUniform<THREE.Color>;
  /** Colour below the horizon (used by reflections). */
  uSkyGround: THREE.IUniform<THREE.Color>;
  /** Halo colour around the sun. */
  uSunGlow: THREE.IUniform<THREE.Color>;
  /** Linear colour of the visible sun disc (0 when below horizon). */
  uSunDisc: THREE.IUniform<THREE.Color>;
  uMoonVisibility: THREE.IUniform<number>;
  uStarVisibility: THREE.IUniform<number>;
  uAmbientSky: THREE.IUniform<THREE.Color>;
  uAmbientGround: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  /** Haze per metre near the ground (see gfx/fog.ts). */
  uFogDensity: THREE.IUniform<number>;
  uCloudCover: THREE.IUniform<number>;
  /** 0 clear .. 1 storm (chapter 2 signs). */
  uStorm: THREE.IUniform<number>;
  /** xy = wind direction (x, z), z = strength 0..1. */
  uWind: THREE.IUniform<THREE.Vector3>;

  // --- Detail textures and haze (gfx/) ---
  /** Tileable detail (gfx/detailTextures.ts). */
  uNoiseTex: THREE.IUniform<THREE.DataTexture | null>;
  uGroundTex: THREE.IUniform<THREE.DataTexture | null>;
  uRockTex: THREE.IUniform<THREE.DataTexture | null>;
  uWaterTex: THREE.IUniform<THREE.DataTexture | null>;
  /** Wind over the ground (x, z), length 0..1. */
  uWindV: THREE.IUniform<THREE.Vector2>;
  /** Light that warms the haze, its colour, and the height where haze is thickest. */
  uFogSun: THREE.IUniform<THREE.Vector3>;
  uFogSunColor: THREE.IUniform<THREE.Color>;
  uFogBase: THREE.IUniform<number>;
  /** The key light at the scale the plants and dust expect (uLightColor / 3). */
  uSunColor: THREE.IUniform<THREE.Color>;
  /** Colour of the sunlit side of the clouds, for reflections. */
  uCloudLit: THREE.IUniform<THREE.Color>;

  // --- Terrain height map (see heightTexture.ts) ---
  uHeightTex: THREE.IUniform<THREE.Texture>;
  /** minX, minZ, sizeX, sizeZ of the baked area. */
  uHeightBounds: THREE.IUniform<THREE.Vector4>;

  // --- Water detail textures (see water/waterTextures.ts) ---
  /** R lace/bubbles, G height, B falling-sheet streaks, A variation. Tileable. */
  uFoamTex: THREE.IUniform<THREE.Texture>;
  /** Falling water (waterTextures.ts). */
  uFallsTex: THREE.IUniform<THREE.Texture>;
  /** RG ripple normal (x, y) * 0.5 + 0.5, B height. Tileable. */
}

export function createSharedUniforms(): SharedUniforms {
  const placeholder = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  placeholder.needsUpdate = true;
  placeholder.userData.shared = true;
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uCorridorFactor: { value: 0 },
    uQuality: { value: 2 },

    uOpenFront: { value: 0 },
    uCloseFront: { value: 0 },
    uTurbulence: { value: 0 },
    uRipple: { value: new THREE.Vector4(0, 0, -1000, 0) },
    uMooring: { value: new THREE.Vector3(0, 0, 0) },

    uSunDir: { value: new THREE.Vector3(0.3, 0.5, -0.8).normalize() },
    uMoonDir: { value: new THREE.Vector3(-0.4, 0.6, 0.6).normalize() },
    uLightDir: { value: new THREE.Vector3(0.3, 0.5, -0.8).normalize() },
    uLightColor: { value: new THREE.Color(2.6, 2.4, 2.1) },
    uSkyZenith: { value: new THREE.Color(0.12, 0.28, 0.62) },
    uSkyHorizon: { value: new THREE.Color(0.62, 0.7, 0.8) },
    uSkyGround: { value: new THREE.Color(0.35, 0.38, 0.42) },
    uSunGlow: { value: new THREE.Color(1.0, 0.8, 0.55) },
    uSunDisc: { value: new THREE.Color(20, 18, 15) },
    uMoonVisibility: { value: 0 },
    uStarVisibility: { value: 0 },
    uAmbientSky: { value: new THREE.Color(0.45, 0.55, 0.7) },
    uAmbientGround: { value: new THREE.Color(0.35, 0.3, 0.25) },
    uFogColor: { value: new THREE.Color(0.62, 0.7, 0.8) },
    uFogDensity: { value: 0.00028 },
    uCloudCover: { value: 0.2 },
    uStorm: { value: 0 },
    uWind: { value: new THREE.Vector3(0.6, -0.8, 0.3) },

    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
    uWaterTex: { value: null },
    uWindV: { value: new THREE.Vector2(0.2, -0.3) },
    uFogSun: { value: new THREE.Vector3(0, 1, 0) },
    uFogSunColor: { value: new THREE.Color(0, 0, 0) },
    uFogBase: { value: 0 },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uCloudLit: { value: new THREE.Color(1, 1, 1) },

    uHeightTex: { value: placeholder },
    uHeightBounds: { value: new THREE.Vector4(-1, -1, 2, 2) },
    uFoamTex: { value: placeholder },
    uFallsTex: { value: placeholder },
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

/** Picks a subset of shared uniforms (keeps references). */
export function pickShared<K extends keyof SharedUniforms>(shared: SharedUniforms, keys: readonly K[]): Pick<SharedUniforms, K> {
  const out = {} as Pick<SharedUniforms, K>;
  for (const k of keys) out[k] = shared[k];
  return out;
}
