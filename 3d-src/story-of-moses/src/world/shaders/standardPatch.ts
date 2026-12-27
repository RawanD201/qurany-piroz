import * as THREE from 'three';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_COMMON, GLSL_SEA, GLSL_SHARED_UNIFORMS, GLSL_WALL_SHADOW } from './chunks';

export interface StandardPatchOptions {
  /** Unique key per distinct patch (shader program cache). */
  key: string;
  /** Apply the analytic water-wall shadow / canyon lighting (default true). */
  passageLighting?: boolean;
  /** Extra GLSL declarations for the fragment shader (functions, uniforms). */
  fragmentPars?: string;
  /** GLSL run after `color_fragment`; may modify `diffuseColor` (uses vCrossWorldPos). */
  colorFragment?: string;
  /** GLSL run after `roughnessmap_fragment`; may modify `roughnessFactor`. */
  roughnessFragment?: string;
  /** GLSL run after `emissivemap_fragment`; may modify `totalEmissiveRadiance`. */
  emissiveFragment?: string;
  /**
   * GLSL run after `normal_fragment_maps`; may set `vec3 crossWorldNormalOffset`
   * (world space), which is added to the view-space normal.
   */
  normalFragment?: string;
  /** Extra GLSL declarations for the vertex shader. */
  vertexPars?: string;
  /** GLSL run after `begin_vertex`; may modify `transformed` (object space, before instancing). */
  vertexTransform?: string;
  /** Extra uniforms owned by the material. */
  uniforms?: Record<string, THREE.IUniform>;
}

/** Built-in materials already declare the haze uniforms (gfx/fog.ts). */
const PATCH_UNIFORMS = GLSL_SHARED_UNIFORMS.replace(/uniform \w+ uFog(Sun|SunColor|Base);\n/g, '');

/** Different parts of a material may ask for the same uniform: GLSL allows it to be declared once. */
function declareOnce(source: string): string {
  const seen = new Set<string>();
  return source.replace(/^[ \t]*uniform\s+\w+\s+(\w+)\s*;[ \t]*$/gm, (line, name: string) => {
    if (seen.has(name)) return '';
    seen.add(name);
    return line;
  });
}

const DIR_LIGHT_HOOK = 'getDirectionalLightInfo( directionalLight, directLight );';

/**
 * Patches a built-in lit material (Standard / Lambert / Phong), after any patch it already has, so it:
 *  - exposes the world position as `vCrossWorldPos` (instancing-aware),
 *  - binds the shared uniforms and shared GLSL helpers,
 *  - darkens the key light behind the water walls and adds canyon ambient light
 *    inside the opened passage,
 *  - optionally runs extra colour / emissive code.
 */
export function patchStandardMaterial<T extends THREE.Material>(material: T, shared: SharedUniforms, opts: StandardPatchOptions): T {
  const passage = opts.passageLighting !== false;
  const before = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    Object.assign(shader.uniforms, shared, opts.uniforms ?? {});

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vCrossWorldPos;\n${PATCH_UNIFORMS}\n${opts.vertexPars ?? ''}`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${opts.vertexTransform ?? ''}`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 crossWP = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          crossWP = instanceMatrix * crossWP;
          #endif
          vCrossWorldPos = (modelMatrix * crossWP).xyz;
        }`,
      );

    let frag = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      varying vec3 vCrossWorldPos;
      ${PATCH_UNIFORMS}
      ${GLSL_COMMON}
      ${GLSL_SEA}
      ${GLSL_WALL_SHADOW}
      ${opts.fragmentPars ?? ''}`,
    );
    if (opts.colorFragment) frag = frag.replace('#include <color_fragment>', `#include <color_fragment>\n${opts.colorFragment}`);
    if (opts.roughnessFragment) {
      frag = frag.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${opts.roughnessFragment}`);
    }
    if (opts.normalFragment) {
      frag = frag.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         {
           vec3 crossWorldNormalOffset = vec3(0.0);
           ${opts.normalFragment}
           normal = normalize(normal + (viewMatrix * vec4(crossWorldNormalOffset, 0.0)).xyz);
         }`,
      );
    }
    if (opts.emissiveFragment) {
      frag = frag.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${opts.emissiveFragment}`);
    }
    if (passage) {
      const lightsBegin = THREE.ShaderChunk.lights_fragment_begin.replace(
        DIR_LIGHT_HOOK,
        `${DIR_LIGHT_HOOK}\n directLight.color *= crossingWallShadow;`,
      );
      frag = frag
        .replace(
          '#include <lights_fragment_begin>',
          `float crossingWallShadow = wallShadow(vCrossWorldPos, normalize(uLightDir));
           ${lightsBegin}`,
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
           reflectedLight.indirectDiffuse *= corridorAO(vCrossWorldPos);
           reflectedLight.indirectDiffuse += corridorBounce(vCrossWorldPos) * diffuseColor.rgb;
           reflectedLight.indirectDiffuse += corridorFill(vCrossWorldPos) * diffuseColor.rgb;`,
        );
    }
    shader.fragmentShader = declareOnce(frag);
    shader.vertexShader = declareOnce(shader.vertexShader);
  };
  material.customProgramCacheKey = () => `crossing:${opts.key}`;
  material.needsUpdate = true;
  return material;
}
