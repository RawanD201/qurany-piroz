import * as THREE from 'three';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or assign into shader.uniforms in onBeforeCompile) so one update per frame
 * reaches every material.
 *
 * Owners: App (time, camera), TimeOfDay (sun, sky, fog, wind, night).
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  /** 0..1 wind strength (sways palms and cloth). */
  uWind: THREE.IUniform<number>;
  /** 0..1 how dark it is. */
  uNight: THREE.IUniform<number>;
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00018 },
    uWind: { value: 0.3 },
    uNight: { value: 0 },
  };
}
