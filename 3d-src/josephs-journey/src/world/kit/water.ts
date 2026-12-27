/**
 * Water surfaces (the river, the courtyard pool, the bottom of the well, the
 * dream's still water): sky reflection with Fresnel, sun glint, gentle ripples
 * and an optional slow flow.
 */
import { ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector3 } from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { NOISE_GLSL } from './surface';

const VERT = /* glsl */ `
varying vec3 vWp;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uDaylight;
uniform float uDream;
uniform vec2 uFlow;
uniform vec3 uDeep;
uniform float uScale;
varying vec3 vWp;
#include <fog_pars_fragment>
${NOISE_GLSL}
void main() {
  vec2 p = vWp.xz * uScale + uFlow * uTime;
  float n1 = jj_vnoise(vec3(p * 1.3 + uTime * 0.12, uTime * 0.15));
  float n2 = jj_vnoise(vec3(p * 2.7 - uTime * 0.08, 3.0));
  float n3 = jj_vnoise(vec3(p * 0.35, uTime * 0.05));
  vec3 N = normalize(vec3((n1 - 0.5) * 0.14 + (n3 - 0.5) * 0.1, 1.0, (n2 - 0.5) * 0.14));
  vec3 V = normalize(cameraPosition - vWp);
  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, clamp(R.y, 0.0, 1.0));
  vec3 deep = uDeep * (0.12 + 0.88 * uDaylight);
  vec3 col = mix(deep, sky, fres);
  col += uSunColor * pow(max(dot(R, uSunDir), 0.0), 260.0) * 2.4;
  col = mix(col, col * vec3(0.8, 0.85, 1.25) + vec3(0.02, 0.02, 0.06), uDream * 0.5);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

export interface WaterOptions {
  /** Deep colour (linear RGB components 0..1, sRGB-ish authoring). */
  deep?: [number, number, number];
  /** Flow direction × speed in noise units per second. */
  flow?: [number, number];
  /** Ripple scale (1 = small ponds; smaller for a wide river). */
  scale?: number;
}

export function createWaterMaterial(U: SharedUniforms, o: WaterOptions = {}): ShaderMaterial {
  const deep = o.deep ?? [0.05, 0.08, 0.07];
  const m = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { DETAIL_OCTAVES: 1 },
    uniforms: UniformsUtils.merge([
      UniformsLib.fog,
      {
        uFlow: { value: new Vector2(...(o.flow ?? [0, 0])) },
        uDeep: { value: new Vector3(...deep) },
        uScale: { value: o.scale ?? 1 },
      },
    ]),
    fog: true,
  });
  m.uniforms.uTime = U.uTime;
  m.uniforms.uSkyZenith = U.uSkyZenith;
  m.uniforms.uSkyHorizon = U.uSkyHorizon;
  m.uniforms.uSunDir = U.uSunDir;
  m.uniforms.uSunColor = U.uSunColor;
  m.uniforms.uDaylight = U.uDaylight;
  m.uniforms.uDream = U.uDream;
  return m;
}
