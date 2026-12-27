import * as THREE from 'three';
import { RUIN_MAP, ruinMap } from './destruction';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, destruction values), TimeOfDay (sun, fog,
 * night, wind). Shared textures carry userData.shared = true.
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  uRuinMap: THREE.IUniform<THREE.DataTexture>;
  uRuinBounds: THREE.IUniform<THREE.Vector4>;
  /** 0..1 final (sunken) ground shape applied. */
  uRuin: THREE.IUniform<number>;
  /** 0..1 the dwelling sinking into the ground. */
  uSink: THREE.IUniform<number>;
  /** 0..1 fissures spreading and opening. */
  uCrack: THREE.IUniform<number>;
  /** 0..1 trembling of the ground under and near the dwelling. */
  uShake: THREE.IUniform<number>;
  /** 0..1 airborne dust (darkens and hazes lit surfaces). */
  uDust: THREE.IUniform<number>;
  /** 0..1 how dark it is (1 = full night). */
  uNight: THREE.IUniform<number>;
  /** 0..1 how many windows are lit. */
  uWindowGlow: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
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

export function createSharedUniforms(ruinTexture: THREE.DataTexture): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uRuinMap: { value: ruinTexture },
    uRuinBounds: { value: new THREE.Vector4(RUIN_MAP.minX, RUIN_MAP.minZ, RUIN_MAP.size, RUIN_MAP.res) },
    uRuin: { value: 0 },
    uSink: { value: 0 },
    uCrack: { value: 0 },
    uShake: { value: 0 },
    uDust: { value: 0 },
    uNight: { value: 0 },
    uWindowGlow: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00018 },
    uWind: { value: 0.3 },
  };
}
