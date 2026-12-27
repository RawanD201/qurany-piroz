import * as THREE from 'three';
import { PASSAGE_LENGTH, terrainHeight } from './layout';

/** Area covered by the baked height map (world x / z). Outside it shaders should assume deep water / far land. */
export const HEIGHT_TEX_BOUNDS = {
  minX: -1400,
  minZ: -PASSAGE_LENGTH - 900,
  sizeX: 2800,
  sizeZ: PASSAGE_LENGTH + 1800,
} as const;

/**
 * Bakes terrainHeight() into a single-channel half-float texture so shaders
 * (water depth colour, shoreline foam, caustics) can look up ground height.
 * Row j / column i maps to z = minZ + (j + 0.5) / size * sizeZ and
 * x = minX + (i + 0.5) / size * sizeX, i.e. uv = (xz - min) / size.
 *
 * R16F textures are linearly filterable in WebGL2 (incl. iOS Safari).
 */
export function bakeHeightTexture(size = 512): THREE.DataTexture {
  const { minX, minZ, sizeX, sizeZ } = HEIGHT_TEX_BOUNDS;
  // Keep texels roughly square in world units.
  const w = size;
  const h = Math.min(4096, Math.round((size * sizeZ) / sizeX / 4) * 4);
  const data = new Uint16Array(w * h);
  for (let j = 0; j < h; j++) {
    const z = minZ + ((j + 0.5) / h) * sizeZ;
    for (let i = 0; i < w; i++) {
      const x = minX + ((i + 0.5) / w) * sizeX;
      data[j * w + i] = THREE.DataUtils.toHalfFloat(terrainHeight(x, z));
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.HalfFloatType);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

export function heightBoundsVector(): THREE.Vector4 {
  const { minX, minZ, sizeX, sizeZ } = HEIGHT_TEX_BOUNDS;
  return new THREE.Vector4(minX, minZ, sizeX, sizeZ);
}
