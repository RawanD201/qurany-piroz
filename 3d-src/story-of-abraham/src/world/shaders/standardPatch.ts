import * as THREE from 'three';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_COMMON, GLSL_SHARED_UNIFORMS } from './chunks';

export interface StandardPatchOptions {
  /** Unique key per distinct patch (shader program cache). */
  key: string;
  /** Extra GLSL declarations for the fragment shader (functions, uniforms). */
  fragmentPars?: string;
  /** GLSL run after `color_fragment`; may modify `diffuseColor` (uses vLandWorldPos). */
  colorFragment?: string;
  /** GLSL run after `roughnessmap_fragment`; may modify `roughnessFactor`. */
  roughnessFragment?: string;
  /** GLSL run after `emissivemap_fragment`; may modify `totalEmissiveRadiance`. */
  emissiveFragment?: string;
  /**
   * GLSL run after `normal_fragment_maps`; may set `vec3 landWorldNormalOffset`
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

/**
 * Patches a built-in lit material (Standard / Lambert / Phong), after any patch it already has, so it:
 *  - exposes the world position as `vLandWorldPos` (instancing-aware),
 *  - binds the shared uniforms and shared GLSL helpers,
 *  - optionally runs extra colour / emissive code.
 */
export function patchStandardMaterial<T extends THREE.Material>(material: T, shared: SharedUniforms, opts: StandardPatchOptions): T {
  const before = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    Object.assign(shader.uniforms, shared, opts.uniforms ?? {});

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vLandWorldPos;\n${PATCH_UNIFORMS}\n${opts.vertexPars ?? ''}`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${opts.vertexTransform ?? ''}`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 landWP = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          landWP = instanceMatrix * landWP;
          #endif
          vLandWorldPos = (modelMatrix * landWP).xyz;
        }`,
      );

    let frag = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      varying vec3 vLandWorldPos;
      ${PATCH_UNIFORMS}
      ${GLSL_COMMON}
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
           vec3 landWorldNormalOffset = vec3(0.0);
           ${opts.normalFragment}
           normal = normalize(normal + (viewMatrix * vec4(landWorldNormalOffset, 0.0)).xyz);
         }`,
      );
    }
    if (opts.emissiveFragment) {
      frag = frag.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${opts.emissiveFragment}`);
    }
    shader.fragmentShader = declareOnce(frag);
    shader.vertexShader = declareOnce(shader.vertexShader);
  };
  material.customProgramCacheKey = () => `land:${opts.key}`;
  material.needsUpdate = true;
  return material;
}
