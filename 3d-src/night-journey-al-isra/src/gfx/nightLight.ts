/**
 * Warm light on the ground and walls at night: the pools of light around oil
 * lamps, baked once into a map seen from above, and the soft glow of the
 * symbolic light, worked out where it falls. Neither needs a real light source,
 * so nothing is recompiled when they appear, move or fade.
 */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, RGBAFormat, UnsignedByteType, type IUniform } from 'three';
import { clamp } from '../core/math';
import type { SharedUniforms } from '../core/uniforms';

/** `vec3 nightGlow(worldPos, worldNormal, above)`: light that arrives there, to be multiplied by the surface colour. */
export const NIGHT_LIGHT_GLSL = /* glsl */ `
uniform sampler2D uLampTex;
uniform vec4 uLampA;
uniform vec4 uLampB;
uniform vec4 uLampC;
uniform float uLamps;
uniform vec3 uLightPos;
uniform float uLightGlow;
uniform float uLightWide;
float njLampAt(vec2 p, vec4 sq, vec3 pick) {
  vec2 q = (p - sq.xy) / (2.0 * sq.z) + 0.5;
  if (min(q.x, q.y) < 0.0 || max(q.x, q.y) > 1.0) return 0.0;
  return dot(texture2D(uLampTex, q).rgb, pick);
}
vec3 nightGlow(vec3 p, vec3 n, float above) {
  float lamp = njLampAt(p.xz, uLampA, vec3(1.0, 0.0, 0.0)) + njLampAt(p.xz, uLampB, vec3(0.0, 1.0, 0.0)) + njLampAt(p.xz, uLampC, vec3(0.0, 0.0, 1.0));
  // Strongest at the height of a lamp; walls catch it better than the ground.
  lamp *= lamp * exp(-max(above - 1.2, 0.0) * 0.42) * (0.62 + 0.38 * (1.0 - n.y));
  vec3 g = vec3(1.0, 0.47, 0.16) * lamp * uLamps * 1.5;
  vec3 toL = uLightPos - p;
  float d2 = dot(toL, toL);
  float facing = clamp(dot(n, toL * inversesqrt(max(d2, 1e-4))) * 0.7 + 0.3, 0.0, 1.0);
  // Near by while it stands; from high up, a faint wide pool on the land below.
  return g + vec3(1.0, 0.86, 0.62) * facing * (uLightGlow * 2.1 / (1.0 + d2 * 0.05) + uLightWide * 0.42 / (1.0 + d2 * 0.00009));
}
`;

export function nightUniforms(u: SharedUniforms): Record<string, IUniform> {
  return { uLampTex: u.uLampTex, uLampA: u.uLampA, uLampB: u.uLampB, uLampC: u.uLampC, uLamps: u.uLamps, uLightPos: u.uLightPos, uLightGlow: u.uLightGlow, uLightWide: u.uLightWide };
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

const SIZE = 768;

/** Bakes three towns into the channels of one texture. */
export function bakeLamps(a: LampField, b: LampField, c: LampField, u: SharedUniforms): DataTexture {
  const sum = new Float32Array(SIZE * SIZE * 4);
  [a, b, c].forEach((f, channel) => {
    const cell = (f.half * 2) / SIZE;
    for (const s of f.spots) {
      const px = (s.x - f.x + f.half) / cell - 0.5;
      const pz = (s.z - f.z + f.half) / cell - 0.5;
      const r = s.reach / cell;
      for (let j = Math.max(0, Math.floor(pz - r)); j <= Math.min(SIZE - 1, Math.ceil(pz + r)); j++) {
        for (let i = Math.max(0, Math.floor(px - r)); i <= Math.min(SIZE - 1, Math.ceil(px + r)); i++) {
          const d = Math.hypot(i - px, j - pz) / r;
          if (d >= 1) continue;
          const fall = (1 - d) * (1 - d);
          sum[(j * SIZE + i) * 4 + channel] += s.strength * fall;
        }
      }
    }
  });
  const data = new Uint8Array(sum.length);
  // The square root keeps faint edges smooth in eight bits; the shader squares it again.
  for (let i = 0; i < sum.length; i++) data[i] = Math.round(255 * Math.sqrt(clamp(sum[i], 0, 1)));
  const tex = new DataTexture(data, SIZE, SIZE, RGBAFormat, UnsignedByteType);
  tex.magFilter = tex.minFilter = LinearFilter;
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  u.uLampTex.value = tex;
  u.uLampA.value.set(a.x, a.z, a.half, 0);
  u.uLampB.value.set(b.x, b.z, b.half, 0);
  u.uLampC.value.set(c.x, c.z, c.half, 0);
  return tex;
}
