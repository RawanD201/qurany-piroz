import * as THREE from 'three';
import { WIND_DIR } from './layout';
import { DRIFT_MAP, driftMap } from './storm';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, storm values), TimeOfDay (sun, sky, fog,
 * dust colour). Shared textures carry userData.shared = true.
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  uDriftMap: THREE.IUniform<THREE.DataTexture>;
  uDriftBounds: THREE.IUniform<THREE.Vector4>;
  /** Direction the wind blows towards (x/z, unit). */
  uWindDir: THREE.IUniform<THREE.Vector2>;
  /** Along-wind position of the storm's leading edge. */
  uFront: THREE.IUniform<number>;
  uWindPre: THREE.IUniform<number>;
  uWindIn: THREE.IUniform<number>;
  uGust: THREE.IUniform<number>;
  /** Storm clock (seconds; -1 calm). */
  uStormT: THREE.IUniform<number>;
  /** 0..1 airborne dust behind the leading edge. */
  uDust: THREE.IUniform<number>;
  /** 0..1 structural damage. */
  uDamage: THREE.IUniform<number>;
  /** 0..1 sand accumulation. */
  uSand: THREE.IUniform<number>;
  /** 0..1 fallen palms stripped of fronds. */
  uStrip: THREE.IUniform<number>;
  /** 0..1 how dark it is (storm and its nights). */
  uGloom: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  /** Colour of lit airborne dust (linear). */
  uDustColor: THREE.IUniform<THREE.Color>;
}

export function createDriftTexture(): THREE.DataTexture {
  const map = driftMap();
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

export function createSharedUniforms(driftTexture: THREE.DataTexture): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uDriftMap: { value: driftTexture },
    uDriftBounds: { value: new THREE.Vector4(DRIFT_MAP.minX, DRIFT_MAP.minZ, DRIFT_MAP.size, DRIFT_MAP.res) },
    uWindDir: { value: new THREE.Vector2(WIND_DIR[0], WIND_DIR[1]) },
    uFront: { value: -1e5 },
    uWindPre: { value: 0.12 },
    uWindIn: { value: 0.12 },
    uGust: { value: 0.4 },
    uStormT: { value: -1 },
    uDust: { value: 0 },
    uDamage: { value: 0 },
    uSand: { value: 0 },
    uStrip: { value: 0 },
    uGloom: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.00018 },
    uDustColor: { value: new THREE.Color(0.6, 0.45, 0.3) },
  };
}

/** The wind uniforms of GLSL_WIND, for Object.assign into a shader's uniforms. */
export function windUniforms(s: SharedUniforms): Record<string, THREE.IUniform> {
  return { uWindDir: s.uWindDir, uFront: s.uFront, uWindPre: s.uWindPre, uWindIn: s.uWindIn, uGust: s.uGust, uTime: s.uTime };
}
