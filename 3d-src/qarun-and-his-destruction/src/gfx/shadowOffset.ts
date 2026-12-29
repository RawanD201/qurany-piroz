import {
  DoubleSide,
  MeshDepthMaterial,
  ShaderLib,
  type DirectionalLightShadow,
  type IUniform,
  type Material,
  type Mesh,
  type Object3D,
  type WebGLRenderer,
} from 'three';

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

/** Statements that move a point, among those a material adds to its vertex shader. */
const MOVES = /\btransformed\b(\.\w+)?\s*[-+*/]?=[^=]|\b(?!vec4\b)\w+\(\s*transformed\b/;
type Drawn = Parameters<Material['onBeforeCompile']>[0];
const followers = new WeakMap<Material, MeshDepthMaterial | null>();

/** A depth material that repeats what `material` does to its points: legs that walk, tents being pitched, trees in the wind. */
function follower(material: Material): MeshDepthMaterial | null {
  const known = followers.get(material);
  if (known !== undefined) return known;
  // Points may be moved by way of their normals, which a shadow map otherwise leaves out.
  const start = ShaderLib.depth.vertexShader.replace('#ifdef USE_DISPLACEMENTMAP', '#if 1');
  const patch = (renderer: WebGLRenderer | null, uniforms: Record<string, IUniform>): Drawn => {
    const drawn = { vertexShader: start, fragmentShader: '', uniforms, defines: {} } as unknown as Drawn;
    material.onBeforeCompile(drawn, renderer as WebGLRenderer);
    return drawn;
  };
  let made: MeshDepthMaterial | null = null;
  const added = start.split('\n').reduce((code, line) => code.replace(line, ''), patch(null, {}).vertexShader);
  if (MOVES.test(added)) {
    const sheet = material.side === DoubleSide;
    const depth = new MeshDepthMaterial({ polygonOffset: sheet, polygonOffsetFactor: sheet ? 3 : 0, polygonOffsetUnits: sheet ? 4 : 0 });
    depth.vertexColors = material.vertexColors;
    const { STANDARD: _standard, PHYSICAL: _physical, ...own } = material.defines ?? {};
    depth.defines = own;
    depth.onBeforeCompile = (shader, renderer) => {
      const drawn = patch(renderer, shader.uniforms);
      shader.vertexShader = drawn.vertexShader;
      shader.defines = { ...shader.defines, ...drawn.defines };
    };
    depth.customProgramCacheKey = () => `cast|${material.customProgramCacheKey()}`;
    material.addEventListener('dispose', () => depth.dispose());
    made = depth;
  }
  followers.set(material, made);
  return made;
}

/** Fits the shadows in a finished world to what is drawn: they move with it, and single sheets do not shade themselves. */
export function fitCasters(world: Object3D): void {
  world.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh || !mesh.castShadow || mesh.customDepthMaterial || Array.isArray(mesh.material)) return;
    const depth = follower(mesh.material);
    if (depth) mesh.customDepthMaterial = depth;
    else castAsSheet(mesh);
  });
}
