import * as THREE from 'three';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, rain, the web's motion), TimeOfDay (sun,
 * fog, night, wind). Shared textures carry userData.shared = true.
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  /** 0..1 how dark it is (1 = full night). */
  uNight: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  /** 0..1 wind strength (the light preset's). */
  uWind: THREE.IUniform<number>;
  /** 0..1 rain. */
  uRain: THREE.IUniform<number>;
  /** How far the wind bellies the web out of its plane (0 calm .. 1 storm gust). See webMath.ts. */
  uBillow: THREE.IUniform<number>;
  /** Two vibrations travelling in the web: (x, y, amplitude, start time). See webMath.ts. */
  uPluck0: THREE.IUniform<THREE.Vector4>;
  uPluck1: THREE.IUniform<THREE.Vector4>;
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uNight: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00012 },
    uWind: { value: 0.2 },
    uRain: { value: 0 },
    uBillow: { value: 0.1 },
    uPluck0: { value: new THREE.Vector4(0, 0, 0, -100) },
    uPluck1: { value: new THREE.Vector4(0, 0, 0, -100) },
  };
}
