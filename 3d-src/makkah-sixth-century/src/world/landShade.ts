/**
 * Long shadows of the mountains. The shadow map only covers the ground near the
 * viewer; beyond it each corner of the terrain mesh looks toward the sun or the moon
 * through this coarse map of the land's heights.
 */
import { ClampToEdgeWrapping, DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from 'three';
import { terrainHeight } from './terrainHeight';

const HALF = 5400;
const SIZE = 180;

export function heightMap(): DataTexture {
  const data = new Uint16Array(SIZE * SIZE);
  for (let j = 0; j < SIZE; j++) {
    for (let i = 0; i < SIZE; i++) {
      data[j * SIZE + i] = DataUtils.toHalfFloat(terrainHeight(((i + 0.5) / SIZE - 0.5) * 2 * HALF, ((j + 0.5) / SIZE - 0.5) * 2 * HALF));
    }
  }
  const tex = new DataTexture(data, SIZE, SIZE, RedFormat, HalfFloatType);
  tex.magFilter = tex.minFilter = LinearFilter;
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** `float landShade(worldPos)`: 1 where the light is seen, 0 behind a mountain. Needs uKeyDir and uLandTex. */
export const LAND_SHADE_GLSL = /* glsl */ `
uniform sampler2D uLandTex;
uniform vec3 uKeyDir;
float landShade(vec3 p) {
  vec3 m = normalize(vec3(uKeyDir.x, max(uKeyDir.y, 0.035), uKeyDir.z));
  float vis = 1.0;
  float t = 80.0;
  for (int i = 0; i < 10; i++) {
    vec3 q = p + m * t;
    vec2 uv = q.xz / ${(HALF * 2).toFixed(1)} + 0.5;
    if (min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) > 1.0) break;
    float land = texture2D(uLandTex, uv).r;
    vis = min(vis, 0.62 + (q.y + 10.0 - land) / (t * 0.08 + 6.0));
    t *= 1.46;
  }
  return smoothstep(0.0, 1.0, vis);
}
`;
