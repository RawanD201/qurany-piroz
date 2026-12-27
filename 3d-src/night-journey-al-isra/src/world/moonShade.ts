/**
 * Long moon shadows of the mountains. The shadow map only covers the ground near
 * the viewer; beyond it each corner of the terrain mesh looks along the moonlight through this
 * coarse map of the land's heights.
 */
import { ClampToEdgeWrapping, DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from 'three';
import { ROUTE_DIR, ROUTE_RIGHT } from './layout';
import { terrainHeight } from './terrainHeight';

const S0 = -2600;
const S1 = 14200;
const C0 = -3600;
const C1 = 3600;
const CELL = 48;

export function heightMap(): DataTexture {
  const w = Math.round((C1 - C0) / CELL);
  const h = Math.round((S1 - S0) / CELL);
  const data = new Uint16Array(w * h);
  for (let j = 0; j < h; j++) {
    const s = S0 + (j + 0.5) * CELL;
    for (let i = 0; i < w; i++) {
      const c = C0 + (i + 0.5) * CELL;
      data[j * w + i] = DataUtils.toHalfFloat(terrainHeight(ROUTE_DIR.x * s + ROUTE_RIGHT.x * c, ROUTE_DIR.z * s + ROUTE_RIGHT.z * c));
    }
  }
  const tex = new DataTexture(data, w, h, RedFormat, HalfFloatType);
  tex.magFilter = tex.minFilter = LinearFilter;
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

const f = (n: number): string => n.toFixed(6);

/** `float moonShade(worldPos)`: 1 where the moon is seen, 0 behind a mountain. Needs uMoonDir and uLandTex. */
export const MOON_SHADE_GLSL = /* glsl */ `
uniform sampler2D uLandTex;
uniform vec3 uMoonDir;
float moonShade(vec3 p) {
  const vec2 along = vec2(${f(ROUTE_DIR.x)}, ${f(ROUTE_DIR.z)});
  const vec2 right = vec2(${f(ROUTE_RIGHT.x)}, ${f(ROUTE_RIGHT.z)});
  vec3 m = normalize(vec3(uMoonDir.x, max(uMoonDir.y, 0.06), uMoonDir.z));
  float vis = 1.0;
  float t = 70.0;
  for (int i = 0; i < 9; i++) {
    vec3 q = p + m * t;
    vec2 uv = vec2((dot(q.xz, right) - ${f(C0)}) / ${f(C1 - C0)}, (dot(q.xz, along) - ${f(S0)}) / ${f(S1 - S0)});
    if (min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) > 1.0) break;
    float land = texture2D(uLandTex, uv).r;
    vis = min(vis, 0.62 + (q.y + 9.0 - land) / (t * 0.09 + 6.0));
    t *= 1.5;
  }
  return smoothstep(0.0, 1.0, vis);
}
`;
