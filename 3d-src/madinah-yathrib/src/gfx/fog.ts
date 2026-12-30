/**
 * Haze for every material in the scene. Replaces three's flat exponential fog with air
 * that is thicker near the ground, thins out with altitude (so mountain tops rise out of
 * it instead of turning into cut-out silhouettes) and takes the colour of the sky behind it.
 *
 * The replacement lives in three's shader chunks, so built-in materials, their
 * onBeforeCompile variants and the custom ShaderMaterials all share it. Scene
 * FogExp2 still provides fogColor (the night's share) and fogDensity.
 */
import { Mesh, Points, ShaderChunk, ShaderMaterial, type Material, type Object3D } from 'three';
import { LUT } from '../sky/SkyLight';
import type { FogUniforms } from './uniforms';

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
  uniform vec3 fogColor;
  varying vec3 vFogRay;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  uniform sampler2D uHazeLut;
  uniform vec3 uHazeSun;
  uniform vec3 uFogSun;
  uniform vec3 uFogSunColor;
  uniform float uFogBase;
  /** The daylight sky just over the horizon in this direction (sky/SkyLight.ts). */
  vec3 hazeLight(vec3 d) {
    float along = dot(d.xz, uHazeSun.xz) / max(length(d.xz) * length(uHazeSun.xz), 1e-4);
    float u = acos(clamp(along, -1.0, 1.0)) / 3.1415927;
    float x = (u * ${LUT.width - 1}.0 + 0.5) / ${LUT.width}.0;
    // Air close by also carries the colour of the sky above it.
    return mix(texture2D(uHazeLut, vec2(x, 0.27)).rgb, texture2D(uHazeLut, vec2(x, 0.56)).rgb, 0.4);
  }
  /** rgb: fog colour toward this fragment, a: how much of it covers the fragment. */
  vec4 atmosphericFog() {
    #ifdef FOG_EXP2
      float fd = length(vFogRay);
      vec3 dir = vFogRay / max(fd, 1e-3);
      const float FALL = 0.0021;
      float k = vFogRay.y * FALL;
      float thin = abs(k) > 1e-3 ? (1.0 - exp(-k)) / k : 1.0;
      float start = exp(-max(cameraPosition.y - uFogBase, 0.0) * FALL);
      float amount = 1.0 - exp(-fogDensity * fd * start * thin);
      float toSun = max(dot(dir, uFogSun), 0.0);
      return vec4(fogColor + hazeLight(dir) * 0.94 + uFogSunColor * (pow(toSun, 6.0) * 0.55 + pow(toSun, 2.0) * 0.12), amount);
    #else
      return vec4(fogColor, smoothstep(fogNear, fogFar, length(vFogRay)));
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

const seen = new WeakSet<Material>();

/** Uniform objects a fogged ShaderMaterial needs besides UniformsLib.fog. */
export function fogUniforms(u: FogUniforms): Record<string, { value: unknown }> {
  return { uHazeLut: u.uSkyLut, uHazeSun: u.uSunDir, uFogSun: u.uFogSun, uFogSunColor: u.uFogSunColor, uFogBase: u.uFogBase };
}

/** Gives one material the shared fog uniforms. One that has been given them before is left alone. */
export function connectFogTo(m: Material, u: FogUniforms): void {
  if (seen.has(m)) return;
  seen.add(m);
  const extra = fogUniforms(u);
  if (m instanceof ShaderMaterial) {
    Object.assign(m.uniforms, extra);
    return;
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

/**
 * Hooks the shared fog uniforms into every material under `root`. Call it after
 * the scene has been assembled and before shaders compile, and again when
 * something has been rebuilt. Materials made later need `connectFogTo`.
 */
export function connectFog(root: Object3D, u: FogUniforms): void {
  root.traverse((o) => {
    if (!(o instanceof Mesh || o instanceof Points)) return;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material]) as Material[]) connectFogTo(m, u);
  });
}
