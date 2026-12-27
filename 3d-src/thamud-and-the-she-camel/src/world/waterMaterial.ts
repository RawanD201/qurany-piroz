/**
 * Small still-water surfaces (the well, the troughs, the spring pool): sky
 * reflection with Fresnel, sun glint, gentle wind ripples, rings where the
 * she-camel drinks, and a film of dust after the event.
 */
import { ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from 'three';
import type { SharedUniforms } from '../core/uniforms';
import { NOISE_GLSL } from './shaders';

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
uniform float uDust;
uniform vec3 uRipple;
varying vec3 vWp;
#include <fog_pars_fragment>
${NOISE_GLSL}
void main() {
  vec2 p = vWp.xz;
  float n1 = th_vnoise(vec3(p * 1.7 + uTime * 0.15, uTime * 0.2));
  float n2 = th_vnoise(vec3(p * 3.1 - uTime * 0.1, 3.0));
  vec2 d = p - uRipple.xy;
  float dr = length(d) + 1e-3;
  float ring = sin(dr * 16.0 - uTime * 6.0) * exp(-dr * 1.4) * uRipple.z;
  vec3 N = normalize(vec3((n1 - 0.5) * 0.12 + ring * 0.35 * d.x / dr, 1.0, (n2 - 0.5) * 0.12 + ring * 0.35 * d.y / dr));
  vec3 V = normalize(cameraPosition - vWp);
  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, clamp(R.y, 0.0, 1.0));
  vec3 deep = th_srgb(vec3(0.13, 0.16, 0.12)) * (0.15 + 0.85 * uDaylight);
  vec3 col = mix(deep, sky, fres);
  col += uSunColor * pow(max(dot(R, uSunDir), 0.0), 220.0) * 2.5;
  col = mix(col, th_srgb(vec3(0.62, 0.53, 0.41)) * (0.2 + 0.8 * uDaylight), uDust * 0.45);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

export function createWaterMaterial(U: SharedUniforms): ShaderMaterial {
  const m = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { DETAIL_OCTAVES: 1 },
    uniforms: UniformsUtils.merge([UniformsLib.fog, { uRipple: { value: new Vector3(0, 0, 0) } }]),
    fog: true,
  });
  m.uniforms.uTime = U.uTime;
  m.uniforms.uSkyZenith = U.uSkyZenith;
  m.uniforms.uSkyHorizon = U.uSkyHorizon;
  m.uniforms.uSunDir = U.uSunDir;
  m.uniforms.uSunColor = U.uSunColor;
  m.uniforms.uDaylight = U.uDaylight;
  m.uniforms.uDust = U.uDust;
  return m;
}
