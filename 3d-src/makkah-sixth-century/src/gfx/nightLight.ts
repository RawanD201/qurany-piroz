/**
 * Warm light on the ground and walls at night: the pools of light around oil
 * lamps, baked once into a map seen from above. No real light source is needed, so
 * nothing is recompiled when they are lit or go out.
 */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, RedFormat, UnsignedByteType, type IUniform } from 'three';
import { clamp } from '../core/math';
import type { SharedUniforms } from '../core/uniforms';

/** `vec3 nightGlow(worldPos, worldNormal, above)`: light that arrives there, to be multiplied by the surface colour. */
export const NIGHT_LIGHT_GLSL = /* glsl */ `
uniform sampler2D uLampTex;
uniform vec4 uLampA;
uniform float uLamps;
vec3 nightGlow(vec3 p, vec3 n, float above) {
  if (uLamps < 0.003) return vec3(0.0);
  vec2 q = (p.xz - uLampA.xy) / (2.0 * uLampA.z) + 0.5;
  if (min(q.x, q.y) < 0.0 || max(q.x, q.y) > 1.0) return vec3(0.0);
  float lamp = texture2D(uLampTex, q).r;
  // Strongest at the height of a lamp; walls catch it better than the ground.
  lamp *= lamp * exp(-max(above - 1.2, 0.0) * 0.42) * (0.62 + 0.38 * (1.0 - n.y));
  return vec3(1.0, 0.47, 0.16) * lamp * uLamps * 1.5;
}
`;

export function nightUniforms(u: SharedUniforms): Record<string, IUniform> {
  return { uLampTex: u.uLampTex, uLampA: u.uLampA, uLamps: u.uLamps };
}

export interface LampSpot {
  x: number;
  z: number;
  /** How far its light reaches, in metres. */
  reach: number;
  strength: number;
}

/** A square of ground with its lamps. */
export interface LampField {
  x: number;
  z: number;
  half: number;
  spots: readonly LampSpot[];
}

const SIZE = 1024;

/** Bakes the lamps of the town into one texture. */
export function bakeLamps(f: LampField, u: SharedUniforms): DataTexture {
  const sum = new Float32Array(SIZE * SIZE);
  const cell = (f.half * 2) / SIZE;
  for (const s of f.spots) {
    const px = (s.x - f.x + f.half) / cell - 0.5;
    const pz = (s.z - f.z + f.half) / cell - 0.5;
    const r = s.reach / cell;
    for (let j = Math.max(0, Math.floor(pz - r)); j <= Math.min(SIZE - 1, Math.ceil(pz + r)); j++) {
      for (let i = Math.max(0, Math.floor(px - r)); i <= Math.min(SIZE - 1, Math.ceil(px + r)); i++) {
        const d = Math.hypot(i - px, j - pz) / r;
        if (d < 1) sum[j * SIZE + i] += s.strength * (1 - d) * (1 - d);
      }
    }
  }
  const data = new Uint8Array(sum.length);
  // The square root keeps faint edges smooth in eight bits; the shader squares it again.
  for (let i = 0; i < sum.length; i++) data[i] = Math.round(255 * Math.sqrt(clamp(sum[i], 0, 1)));
  const tex = new DataTexture(data, SIZE, SIZE, RedFormat, UnsignedByteType);
  tex.magFilter = tex.minFilter = LinearFilter;
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  u.uLampTex.value = tex;
  u.uLampA.value.set(f.x, f.z, f.half, 0);
  return tex;
}
