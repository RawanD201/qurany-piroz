/** Small waters: pools, troughs, and springs running down a rock. */
import { ShaderMaterial, type IUniform } from 'three';
import { GLSL_COMMON, GLSL_FOG, GLSL_OUTPUT, GLSL_SHARED_UNIFORMS, GLSL_SKY } from '../../world/shaders/chunks';
import type { SharedUniforms } from '../../world/sharedUniforms';

const VERT = /* glsl */ `
varying vec3 vWorld;
varying vec2 vUv2;
varying vec3 vN;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vUv2 = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

/** A still pool, `stirred` 0..1. */
export function poolMaterial(shared: SharedUniforms, stirred: IUniform<number> = { value: 0.3 }, soft = false, body: readonly [number, number, number] = [0.045, 0.06, 0.045]): ShaderMaterial {
  return new ShaderMaterial({
    name: 'Pool',
    uniforms: { ...shared, uStirred: stirred },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SKY}
${GLSL_FOG}
uniform float uStirred;
varying vec3 vWorld;
varying vec2 vUv2;
varying vec3 vN;
void main() {
  vec3 V = normalize(uCameraPos - vWorld);
  vec2 p = vWorld.xz;
  vec2 a = texture2D(uWaterTex, p * 0.31 + vec2(uTime * 0.05, uTime * 0.03)).rg - 0.5;
  vec2 b = texture2D(uWaterTex, p * vec2(-0.83, 0.9) + vec2(uTime * 0.11, -uTime * 0.08)).rg - 0.5;
  vec3 N = normalize(vec3(-(a.x + b.x) * uStirred, 1.0, -(a.y + b.y) * uStirred));
  float F = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  vec3 L = normalize(uLightDir);
  vec3 light = uAmbientSky * 0.6 + uLightColor * max(L.y, 0.0) * 0.3;
  vec3 col = mix(vec3(${body.map((v) => v.toFixed(3)).join(', ')}) * light, skyColor(R, 0.0), F);
  float g = max(dot(N, normalize(L + V)), 0.0);
  col += uLightColor * min(pow(g, 380.0) * 2.2, 3.0);
  // In a shallow pool the sand shows through toward the edge, and the small waves throw their light on it.
  float deep = ${soft ? 'smoothstep(1.0, 0.35, length(vUv2 - 0.5) * 2.0)' : '1.0'};
  float edge = ${soft ? 'smoothstep(1.0, 0.9, length(vUv2 - 0.5) * 2.0) * mix(0.42, 0.9, deep)' : '0.94'};
  ${soft ? 'float net = texture2D(uWaterTex, p * 0.5 + (a - b) * 0.1 + uTime * 0.02).b;\n  col += light * vec3(0.16, 0.2, 0.17) * smoothstep(0.5, 0.8, net);' : ''}
  gl_FragColor = vec4(applyFog(col, vWorld), max(edge, F * ${soft ? 'smoothstep(1.0, 0.9, length(vUv2 - 0.5) * 2.0)' : '1.0'}));
  ${GLSL_OUTPUT}
}`,
    transparent: true,
  });
}

/** Water running down: uv.x across (0..1), uv.y metres along the flow; `uFlow` 0..1 how much comes. */
export function streamMaterial(shared: SharedUniforms, flow: IUniform<number>): ShaderMaterial {
  return new ShaderMaterial({
    name: 'Stream',
    uniforms: { ...shared, uFlow: flow },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SKY}
${GLSL_FOG}
uniform float uFlow;
varying vec3 vWorld;
varying vec2 vUv2;
varying vec3 vN;
void main() {
  // The first water runs down from the opening; behind its front the stream stays.
  float front = uFlow * 26.0;
  if (vUv2.y > front || uFlow < 0.005) discard;
  float speed = 2.6;
  float along = vUv2.y - uTime * speed;
  vec4 a = texture2D(uNoiseTex, vec2(vUv2.x * 0.34 + floor(vWorld.x) * 0.0, along * 0.11));
  vec4 b = texture2D(uNoiseTex, vec2(vUv2.x * 0.9 + 0.4, along * 0.27));
  float edge = smoothstep(0.0, 0.24, vUv2.x + (a.g - 0.5) * 0.24) * smoothstep(0.0, 0.24, 1.0 - vUv2.x + (b.g - 0.5) * 0.24);
  float white = smoothstep(0.42, 0.8, a.r * 0.6 + b.b * 0.5) * (0.35 + 0.65 * smoothstep(0.9, 0.2, vN.y));
  vec3 V = normalize(uCameraPos - vWorld);
  vec3 N = normalize(vN + vec3(a.r - 0.5, 0.0, b.r - 0.5) * 0.9);
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.05;
  vec3 L = normalize(uLightDir);
  // White water takes the light of the ground and the sun as much as the blue of the sky.
  vec3 light = mix(uAmbientSky, vec3(dot(uAmbientSky, vec3(0.3, 0.5, 0.2))), 0.65) * 0.7 + uLightColor * (0.25 + 0.4 * max(dot(N, L), 0.0)) * 0.4;
  vec3 col = mix(vec3(0.11, 0.13, 0.11) * light, skyColor(R, 0.0), F * 0.55);
  col = mix(col, vec3(0.93, 0.96, 0.97) * light, white * 0.85);
  col += uLightColor * pow(max(dot(N, normalize(L + V)), 0.0), 90.0) * 0.5;
  float alpha = edge * (0.5 + 0.5 * white + F * 0.4) * smoothstep(0.0, 0.6, front - vUv2.y);
  gl_FragColor = vec4(applyFog(col, vWorld), min(alpha, 1.0));
  ${GLSL_OUTPUT}
}`,
    transparent: true,
    depthWrite: false,
    side: 2,
  });
}
