import * as THREE from 'three';
import { GROUND_GLSL } from '../../gfx/ground';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * Land torn open: dark soil, red earth, gravel, then marl and rock, by the depth
 * below the surface at which each point lay (attribute `aDepth`, metres).
 */
export function earthMaterial(shared: SharedUniforms, move?: { pars: string; position: string; uniforms: Record<string, THREE.IUniform> }): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, side: THREE.DoubleSide });
  mat.name = 'PlateEarth';
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoiseTex: shared.uNoiseTex, uGroundTex: shared.uGroundTex, uRockTex: shared.uRockTex, ...move?.uniforms });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aDepth;\nvarying float vDepth;\nvarying vec3 vPos;\nvarying vec3 vWN;\n${move?.pars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPos = position;\nvWN = normal;\nvDepth = aDepth;\n${move?.position ?? ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GROUND_GLSL}\nvarying float vDepth;\nvarying vec3 vPos;\nvarying vec3 vWN;`)
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
{
vec3 N = normalize(vWN);
gdInit(vPos, length(vViewPosition));
gdBump = vec3(0.0);
// The rock texture is made for hillsides; here the beds are thinner.
vec3 p = vPos * vec3(1.7, 2.3, 1.7) + 17.0;
vec3 rock = vec3(0.3, 0.22, 0.15);
gdRock(p, N, 1.0, vec3(0.15, 0.1, 0.068), vec3(0.47, 0.35, 0.235), rock);
vec3 bump = gdBump;
// Down from the surface: dark soil with roots, red earth, a bed of gravel, then marl and rock.
float at = vDepth + (gdPatchy.r - 0.5) * 2.2 + (gd2.b - 0.5) * 1.1;
float grit = 0.7 + texture2D(uGroundTex, vec2(vPos.x + vPos.z, vPos.y * 1.3) * 0.19).b * 0.6;
vec3 soil = vec3(0.115, 0.078, 0.05) * grit;
vec3 clay = vec3(0.33, 0.195, 0.115) * grit * (0.8 + gdPatchy.g * 0.4);
vec3 gravel = vec3(0.4, 0.33, 0.25) * (0.55 + texture2D(uGroundTex, vec2(vPos.x - vPos.z, vPos.y) * 0.45).b * 0.9);
vec3 col = mix(soil, clay, smoothstep(0.9, 1.9, at));
col = mix(col, gravel, smoothstep(4.6, 5.4, at) * (1.0 - smoothstep(6.4, 7.1, at)));
col = mix(col, rock, smoothstep(6.6, 8.2, at));
// Earth still clings to the rock of the underside.
col = mix(col, clay * 0.7, smoothstep(12.0, 18.0, vDepth) * smoothstep(0.5, 0.75, gdPatchy.a) * 0.65);
gdBump = bump * 1.25;
diffuseColor.rgb = col;
}`,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + mat3(viewMatrix) * gdBump);');
  };
  return mat;
}
