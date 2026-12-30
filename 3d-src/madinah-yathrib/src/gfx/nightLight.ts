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

const SIZE = 1024;
/** Half the side of the lit square of ground around the visitor. */
const HALF = 420;

/** Bakes the lamps near the visitor into one texture, and again when one has gone on. */
export class LampLight {
  private readonly data = new Uint8Array(SIZE * SIZE);
  private readonly sum = new Float32Array(SIZE * SIZE);
  private readonly tex: DataTexture;
  private x = 1e6;
  private z = 1e6;

  constructor(private readonly spots: readonly LampSpot[], private readonly u: SharedUniforms) {
    this.tex = new DataTexture(this.data, SIZE, SIZE, RedFormat, UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = LinearFilter;
    this.tex.wrapS = this.tex.wrapT = ClampToEdgeWrapping;
    u.uLampTex.value = this.tex;
  }

  follow(x: number, z: number): void {
    if (Math.max(Math.abs(x - this.x), Math.abs(z - this.z)) < 130) return;
    [this.x, this.z] = [x, z];
    const { sum, data } = this;
    sum.fill(0);
    const cell = (HALF * 2) / SIZE;
    for (const s of this.spots) {
      if (Math.max(Math.abs(s.x - x), Math.abs(s.z - z)) > HALF + s.reach) continue;
      const px = (s.x - x + HALF) / cell - 0.5;
      const pz = (s.z - z + HALF) / cell - 0.5;
      const r = s.reach / cell;
      for (let j = Math.max(0, Math.floor(pz - r)); j <= Math.min(SIZE - 1, Math.ceil(pz + r)); j++) {
        for (let i = Math.max(0, Math.floor(px - r)); i <= Math.min(SIZE - 1, Math.ceil(px + r)); i++) {
          const d = Math.hypot(i - px, j - pz) / r;
          if (d < 1) sum[j * SIZE + i] += s.strength * (1 - d) * (1 - d);
        }
      }
    }
    // The square root keeps faint edges smooth in eight bits; the shader squares it again.
    for (let i = 0; i < sum.length; i++) data[i] = sum[i] > 0 ? Math.round(255 * Math.sqrt(clamp(sum[i], 0, 1))) : 0;
    this.tex.needsUpdate = true;
    this.u.uLampA.value.set(x, z, HALF, 0);
  }

  dispose(): void {
    this.tex.dispose();
  }
}
