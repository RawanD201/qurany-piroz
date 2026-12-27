import * as THREE from 'three';
import type { SurfaceUniforms } from '../gfx/uniforms';
import { RUIN_MAP, ruinMap } from './destruction';
import { PLATE_MAP, plateMap } from './plate';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, destruction values), TimeOfDay (sun, fog,
 * night, wind). Shared textures carry userData.shared = true.
 */
export interface SharedUniforms extends SurfaceUniforms {
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  uRuinMap: THREE.IUniform<THREE.DataTexture>;
  uRuinBounds: THREE.IUniform<THREE.Vector4>;
  /** 0..1 final ground shape applied. */
  uRuin: THREE.IUniform<number>;
  /** 0..1 transient heaving. */
  uUpheave: THREE.IUniform<number>;
  /** 0..1 progress of the overturning. */
  uOverturn: THREE.IUniform<number>;
  /** Distance from the edge along which the land breaks (metres). */
  uPlateMap: THREE.IUniform<THREE.DataTexture>;
  /** 0..1 depth of the pit where the township stood. */
  uPit: THREE.IUniform<number>;
  /** Seconds since the land struck the ground, for the wave that runs out through it (-1 none). */
  uStruck: THREE.IUniform<number>;
  /** What breaks away from the plate: which way is down for it, and seconds since the first pieces fell. */
  uLoose: THREE.IUniform<THREE.Vector4>;
  /** 0..1 trembling before and during the Cry. */
  uShake: THREE.IUniform<number>;
  /** 0..1 airborne dust (darkens and hazes lit surfaces). */
  uDust: THREE.IUniform<number>;
  /** 0..1 dark cloud gathered over the township. */
  uGather: THREE.IUniform<number>;
  /** 0..1 how dark it is (1 = full night). */
  uNight: THREE.IUniform<number>;
  /** 0..1 how many windows are lit. */
  uWindowGlow: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  /** Colours of the sky dome, for light that comes from all around. */
  uSkyZenith: THREE.IUniform<THREE.Color>;
  uSkyHorizon: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  /** 0..1 wind strength. */
  uWind: THREE.IUniform<number>;
}

export function createRuinTexture(): THREE.DataTexture {
  const map = ruinMap();
  const tex = new THREE.DataTexture(map.data, map.res, map.res, THREE.RGBAFormat, THREE.FloatType);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

function createPlateTexture(): THREE.DataTexture {
  const { res } = PLATE_MAP;
  const tex = new THREE.DataTexture(Uint16Array.from(plateMap(), (v) => THREE.DataUtils.toHalfFloat(v)), res, res, THREE.RedFormat, THREE.HalfFloatType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

export function createSharedUniforms(ruinTexture: THREE.DataTexture): SharedUniforms {
  return {
    uTime: { value: 0 },
    uNoiseTex: { value: null },
    uGroundTex: { value: null },
    uRockTex: { value: null },
    uWindV: { value: new THREE.Vector2(0.3, 0.1) },
    uFogSun: { value: new THREE.Vector3(0, 1, 0) },
    uFogSunColor: { value: new THREE.Color(0, 0, 0) },
    uFogBase: { value: 4 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uRuinMap: { value: ruinTexture },
    uRuinBounds: { value: new THREE.Vector4(RUIN_MAP.minX, RUIN_MAP.minZ, RUIN_MAP.size, RUIN_MAP.res) },
    uRuin: { value: 0 },
    uUpheave: { value: 0 },
    uOverturn: { value: 0 },
    uPlateMap: { value: createPlateTexture() },
    uPit: { value: 0 },
    uStruck: { value: -1 },
    uLoose: { value: new THREE.Vector4(0, -1, 0, -1) },
    uShake: { value: 0 },
    uDust: { value: 0 },
    uGather: { value: 0 },
    uNight: { value: 0 },
    uWindowGlow: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uSkyZenith: { value: new THREE.Color(0.2, 0.35, 0.6) },
    uSkyHorizon: { value: new THREE.Color(0.7, 0.72, 0.75) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00018 },
    uWind: { value: 0.3 },
  };
}
