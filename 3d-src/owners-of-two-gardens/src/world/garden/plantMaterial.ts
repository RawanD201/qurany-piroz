import * as THREE from 'three';
import { RUIN_GLSL, type SharedUniforms } from '../sharedUniforms';

export interface PlantMaterialOptions {
  name: string;
  shared: SharedUniforms;
  map?: THREE.Texture | null;
  alphaTest?: number;
  side?: THREE.Side;
  roughness?: number;
  vertexColors?: boolean;
  color?: number;
  /** Stagger of the per-item ruin (see itemRuin). */
  spread?: number;
  /** Extra attribute / uniform declarations for the vertex shader. */
  vertexHead?: string;
  /**
   * GLSL run after `#include <begin_vertex>`. Available: transformed, position,
   * aRand, iRuin (this item's ruin 0..1), uTime, uWind, uRuin, ph (sway phase).
   */
  vertex?: string;
  /**
   * GLSL run after `#include <map_fragment>`: may change diffuseColor (rgb and
   * alpha) or discard. Available: vRuin, vRand, vH (custom varying), uTime, uRuin.
   * It also runs in the shadow pass (so thinning foliage casts thinner shadows).
   */
  fragment?: string;
  /** Extra uniforms (shared by the colour and depth materials). */
  uniforms?: Record<string, THREE.IUniform>;
  /** Fake light passing through thin leaves (0 = none). */
  translucency?: number;
}

/**
 * Builds a MeshStandardMaterial and a matching depth material (for shadows)
 * with the same vertex animation (wind, withering, drooping) and the same
 * alpha thinning, so shadows follow what is drawn. Geometry must carry a
 * float attribute `aRand` (usually an InstancedBufferAttribute).
 */
export function createPlantMaterials(o: PlantMaterialOptions): { material: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial } {
  const spread = (o.spread ?? 0.45).toFixed(3);
  const uniforms: Record<string, THREE.IUniform> = {
    uRuin: o.shared.uRuin,
    uTime: o.shared.uTime,
    uWind: o.shared.uWind,
    ...(o.uniforms ?? {}),
  };
  const uniformDecl = Object.keys(o.uniforms ?? {})
    .map((k) => {
      const v = o.uniforms?.[k].value as unknown;
      const type = typeof v === 'number' ? 'float' : v instanceof THREE.Color ? 'vec3' : v instanceof THREE.Vector3 ? 'vec3' : v instanceof THREE.Vector2 ? 'vec2' : 'float';
      return `uniform ${type} ${k};`;
    })
    .join('\n');
  const vHead = `
    ${RUIN_GLSL}
    uniform float uRuin;
    uniform float uTime;
    uniform float uWind;
    ${uniformDecl}
    attribute float aRand;
    varying float vRuin;
    varying float vRand;
    varying float vH;
    ${o.vertexHead ?? ''}
  `;
  const vBody = `
    float iRuin = itemRuin(uRuin, aRand, ${spread});
    vRuin = iRuin;
    vRand = aRand;
    vH = position.y;
    #ifdef USE_INSTANCING
      float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07 + aRand * 6.2831;
    #else
      float ph = aRand * 6.2831;
    #endif
    ${o.vertex ?? ''}
  `;
  const fHead = `
    ${RUIN_GLSL}
    uniform float uRuin;
    uniform float uTime;
    ${uniformDecl}
    varying float vRuin;
    varying float vRand;
    varying float vH;
  `;
  const fBody = o.fragment ?? '';
  const key = `${o.name}|${spread}|${vHead.length}|${hashString(vBody + fBody)}`;

  const translucent = (o.translucency ?? 0) > 0;
  if (translucent) uniforms.uSunColor = o.shared.uSunColor;
  const patch = (shader: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${vHead}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vBody}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${fHead}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${fBody}`);
  };

  const twoSided = (o.side ?? THREE.FrontSide) === THREE.DoubleSide;
  const colourPatch = (shader: THREE.WebGLProgramParametersWithUniforms) => {
    patch(shader);
    // Thin foliage cards: light both faces with the same (upward-biased) normal instead of
    // flipping it on back faces, which would make half of every card dark.
    if (twoSided) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    if (translucent) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSunColor;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uSunColor * ${(o.translucency ?? 0).toFixed(3)};`);
    }
  };
  const material = new THREE.MeshStandardMaterial({
    map: o.map ?? null,
    alphaTest: o.alphaTest ?? 0,
    side: o.side ?? THREE.FrontSide,
    roughness: o.roughness ?? 0.85,
    metalness: 0,
    vertexColors: o.vertexColors ?? false,
    color: o.color ?? 0xffffff,
  });
  material.name = o.name;
  material.onBeforeCompile = colourPatch;
  material.customProgramCacheKey = () => `${key}|${o.translucency ?? 0}|${twoSided}`;

  const depth = new THREE.MeshDepthMaterial();
  depth.name = `${o.name}:depth`;
  depth.onBeforeCompile = patch;
  depth.customProgramCacheKey = () => `${key}|depth`;
  return { material, depth };
}

function hashString(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Adds a per-instance random attribute `aRand` to an instanced geometry. */
export function setInstanceRandoms(geo: THREE.BufferGeometry, values: ArrayLike<number>): THREE.InstancedBufferAttribute {
  const attr = new THREE.InstancedBufferAttribute(Float32Array.from(values), 1);
  geo.setAttribute('aRand', attr);
  return attr;
}
