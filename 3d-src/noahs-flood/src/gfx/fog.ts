/**
 * Atmospheric fog for every material in the scene. Replaces three's flat
 * exponential fog with mist that is thicker near the water or ground level,
 * thins out with altitude (so mountain tops rise out of it instead of turning
 * into cut-out silhouettes) and warms up toward the sun.
 *
 * The replacement lives in three's shader chunks, so built-in materials, their
 * onBeforeCompile variants and the custom ShaderMaterials all share it. Scene
 * FogExp2 still provides fogColor and fogDensity.
 */
import { Mesh, Points, ShaderChunk, ShaderMaterial, type Color, type Material, type Object3D } from 'three';
import type { SharedUniforms } from '../core/uniforms';

ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogRay;
#endif
`;

ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vFogRay = transpose(mat3(viewMatrix)) * mvPosition.xyz;
#endif
`;

ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  #ifdef FOG_OWN_COLOR
    uniform vec3 uFogLinear;
    #define FOG_COLOR uFogLinear
  #else
    uniform vec3 fogColor;
    #define FOG_COLOR fogColor
  #endif
  varying vec3 vFogRay;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  uniform vec3 uFogSun;
  uniform vec3 uFogSunColor;
  uniform float uFogBase;
  /** rgb: fog colour toward this fragment, a: how much of it covers the fragment. */
  vec4 atmosphericFog() {
    #ifdef FOG_EXP2
      float fd = length(vFogRay);
      vec3 dir = vFogRay / max(fd, 1e-3);
      const float FALL = 0.0052;
      float k = vFogRay.y * FALL;
      float thin = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0;
      float start = exp(-max(cameraPosition.y - uFogBase, 0.0) * FALL);
      float amount = 1.0 - exp(-fogDensity * fd * start * thin);
      float toSun = max(dot(dir, uFogSun), 0.0);
      return vec4(FOG_COLOR + uFogSunColor * (pow(toSun, 6.0) * 0.55 + pow(toSun, 2.0) * 0.12), amount);
    #else
      return vec4(FOG_COLOR, smoothstep(fogNear, fogFar, length(vFogRay)));
    #endif
  }
#endif
`;

ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  vec4 fogC = atmosphericFog();
  #ifdef FOG_ADDITIVE
    gl_FragColor.rgb *= 1.0 - fogC.a;
  #else
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogC.rgb, fogC.a);
  #endif
#endif
`;

/** Colour of the sunlit haze (black under an overcast sky), written by the atmosphere. */
export interface FogUniforms {
  uFogSunColor: { value: Color };
  uFogBase: { value: number };
}

/** Uniform objects a fogged ShaderMaterial needs besides UniformsLib.fog. */
export function fogUniforms(u: SharedUniforms): Record<string, { value: unknown }> {
  return { uFogSun: u.uSunDir, uFogSunColor: u.uFogSunColor, uFogBase: u.uFogBase };
}

/**
 * Hooks the shared fog uniforms into every material under `root`. Call once,
 * after the scene has been assembled and before shaders compile.
 */
export function connectFog(root: Object3D, u: SharedUniforms): void {
  const seen = new Set<Material>();
  const extra = fogUniforms(u);
  root.traverse((o) => {
    if (!(o instanceof Mesh || o instanceof Points)) return;
    const mats = (Array.isArray(o.material) ? o.material : [o.material]) as Material[];
    for (const m of mats) {
      if (seen.has(m)) continue;
      seen.add(m);
      if (m instanceof ShaderMaterial) {
        // These mix the fog in before the picture is encoded. Without post-processing three hands over
        // a fog colour that is encoded already, and the far sea would end in a white line.
        Object.assign(m.uniforms, extra, { uFogLinear: u.uFogColor });
        m.defines = { ...m.defines, FOG_OWN_COLOR: '' };
        continue;
      }
      const original = m.onBeforeCompile.bind(m);
      m.onBeforeCompile = (shader, renderer) => {
        original(shader, renderer);
        Object.assign(shader.uniforms, extra);
      };
      // Each patched material gets its own program: several of them build different
      // GLSL from the same callback source, which three would otherwise treat as equal.
      const id = m.uuid;
      m.customProgramCacheKey = () => `nf-${id}`;
    }
  });
}
