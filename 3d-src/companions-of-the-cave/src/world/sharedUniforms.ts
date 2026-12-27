import * as THREE from 'three';
import { CAVE_ORIGIN } from './cave/caveShape';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, year), Atmosphere (sun, sky, fog,
 * seasons, cave light).
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  /** Years since the night they entered the cave (drives growth, the city and the vegetation). */
  uYear: THREE.IUniform<number>;
  /** Direction towards the key light (the sun, or the moon at night). */
  uSunDir: THREE.IUniform<THREE.Vector3>;
  /** Key light colour × intensity (linear). */
  uSunColor: THREE.IUniform<THREE.Color>;
  /** Direction towards the actual sun (even below the horizon). */
  uTrueSunDir: THREE.IUniform<THREE.Vector3>;
  /** Sky (hemisphere) irradiance colour × intensity. */
  uSkyColor: THREE.IUniform<THREE.Color>;
  uGroundColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  uWind: THREE.IUniform<number>;
  /** 0..1 how dark it is (1 = full night). */
  uNight: THREE.IUniform<number>;
  uDaylight: THREE.IUniform<number>;
  /** Seasons (see world/time.ts seasonAt). */
  uGreen: THREE.IUniform<number>;
  uLeaf: THREE.IUniform<number>;
  uAutumn: THREE.IUniform<number>;
  uSnow: THREE.IUniform<number>;
  /** 0..1 how much days are averaged (fast time). */
  uDayBlur: THREE.IUniform<number>;
  uCaveOrigin: THREE.IUniform<THREE.Vector3>;
  /** Radiance coming in through the cave mouth (sky + light reflected from the terrace and valley). */
  uMouthLight: THREE.IUniform<THREE.Color>;
  /** Strength of the soft, artistic light that lets the sleepers be seen (not a Quranic statement). */
  uSoftLight: THREE.IUniform<number>;
  /** 0..1 waking: the forms lift a little (chapter 5). */
  uWake: THREE.IUniform<number>;
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uYear: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uTrueSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uGroundColor: { value: new THREE.Color(0.3, 0.26, 0.2) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00018 },
    uWind: { value: 0.3 },
    uNight: { value: 0 },
    uDaylight: { value: 1 },
    uGreen: { value: 0.5 },
    uLeaf: { value: 1 },
    uAutumn: { value: 0 },
    uSnow: { value: 0 },
    uDayBlur: { value: 0 },
    uCaveOrigin: { value: new THREE.Vector3(CAVE_ORIGIN.x, CAVE_ORIGIN.y, CAVE_ORIGIN.z) },
    uMouthLight: { value: new THREE.Color(0.4, 0.45, 0.5) },
    uSoftLight: { value: 1 },
    uWake: { value: 0 },
  };
}
