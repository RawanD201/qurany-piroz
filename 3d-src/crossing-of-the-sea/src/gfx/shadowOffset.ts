import { DoubleSide, MeshDepthMaterial, type DirectionalLightShadow, type Material, type Mesh } from 'three';

/**
 * Keeps shadows touching what throws them. `bias` counts in shares of the light's
 * depth range, so it is worked out here from metres: a fraction of a texel
 * of the shadow map, whatever area the map covers just now.
 */
export function fitShadowOffset(shadow: DirectionalLightShadow): void {
  const { left, right, near, far } = shadow.camera;
  const texel = (right - left) / shadow.mapSize.x;
  shadow.bias = -(0.01 + texel * 0.12) / (far - near);
  shadow.normalBias = texel * 0.35;
}

const sheets = new WeakMap<Material, MeshDepthMaterial>();

/**
 * Cloth and leaves are single sheets seen from both sides. With so small an offset
 * they would shade themselves in stripes, so in the shadow map alone they are moved
 * away from the light, further the more slantwise it falls on them.
 */
export function castAsSheet(mesh: Mesh): void {
  const { material } = mesh;
  if (Array.isArray(material) || material.side !== DoubleSide || mesh.customDepthMaterial) return;
  let depth = sheets.get(material);
  if (!depth) {
    const made = new MeshDepthMaterial({ polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 4 });
    material.addEventListener('dispose', () => made.dispose());
    sheets.set(material, made);
    depth = made;
  }
  mesh.customDepthMaterial = depth;
}
