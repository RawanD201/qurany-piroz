import * as THREE from 'three';

/**
 * Uniforms shared by many materials. Spread them into ShaderMaterial.uniforms
 * (or Object.assign into shader.uniforms in onBeforeCompile) so one update per
 * frame reaches every material.
 *
 * Owners: App (time, camera, quality, ruin), TimeOfDay (sun, fog, night, wind).
 */
export interface SharedUniforms {
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  /** 0 low, 1 medium, 2 high. */
  uQuality: THREE.IUniform<number>;
  /** 0 = flourishing gardens .. 1 = ruined gardens. Every garden material reads it. */
  uRuin: THREE.IUniform<number>;
  /** 0..1 wind strength. */
  uWind: THREE.IUniform<number>;
  /** 0..1 how dark it is (1 = full night). */
  uNight: THREE.IUniform<number>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSkyColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3() },
    uQuality: { value: 1 },
    uRuin: { value: 0 },
    uWind: { value: 0.3 },
    uNight: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.6, 0.2).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.5, 0.65, 0.85) },
    uFogColor: { value: new THREE.Color(0.75, 0.7, 0.62) },
    uFogDensity: { value: 0.0002 },
  };
}

/**
 * Per-item ruin progress: items do not all wither at once. `r` is the item's
 * 0..1 random; the result goes 0 -> 1 as the global ruin passes through the
 * item's own window. Same formula in GLSL (RUIN_GLSL) and in JS.
 */
export function itemRuin(ruin: number, r: number, spread = 0.45): number {
  const start = r * spread;
  const t = (ruin - start) / (1 - spread);
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}

export const RUIN_GLSL = /* glsl */ `
  float itemRuin(float ruin, float r, float spread) {
    float t = (ruin - r * spread) / (1.0 - spread);
    return smoothstep(0.0, 1.0, clamp(t, 0.0, 1.0));
  }
  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }
  /** Recolours foliage as it withers: green -> yellow -> brown (by luminance, so any green can turn). */
  vec3 witherColor(vec3 c, float k) {
    float lum = dot(c, vec3(0.3, 0.59, 0.11));
    vec3 yellow = lum * vec3(2.1, 1.75, 0.45);
    vec3 brown = lum * vec3(1.5, 0.95, 0.5) * 0.8;
    vec3 col = mix(c, yellow, smoothstep(0.0, 0.45, k));
    return mix(col, brown, smoothstep(0.4, 0.85, k));
  }
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;
