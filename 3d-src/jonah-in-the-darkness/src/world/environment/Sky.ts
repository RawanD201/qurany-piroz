import * as THREE from 'three';

/** Uniforms of the sky (written by TimeOfDay, shared with the ocean for reflections). Colours are linear. */
export interface SkyUniforms {
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uMoonDir: THREE.IUniform<THREE.Vector3>;
  uZenith: THREE.IUniform<THREE.Color>;
  uHorizon: THREE.IUniform<THREE.Color>;
  uSkyFog: THREE.IUniform<THREE.Color>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uGlowColor: THREE.IUniform<THREE.Color>;
  uGlow: THREE.IUniform<number>;
  uSunDisc: THREE.IUniform<number>;
  uStars: THREE.IUniform<number>;
  uMoon: THREE.IUniform<number>;
  uCloudCover: THREE.IUniform<number>;
  uCloudLit: THREE.IUniform<THREE.Color>;
  uCloudShadow: THREE.IUniform<THREE.Color>;
  uTime: THREE.IUniform<number>;
  /** 1 = draw a flat colour instead of the sky (under water, within the darkness). */
  uOverride: THREE.IUniform<number>;
  uOverrideColor: THREE.IUniform<THREE.Color>;
}

export function createSkyUniforms(time: THREE.IUniform<number>): SkyUniforms {
  return {
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uSkyFog: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uGlowColor: { value: new THREE.Color() },
    uGlow: { value: 0.5 },
    uSunDisc: { value: 0 },
    uStars: { value: 0 },
    uMoon: { value: 0 },
    uCloudCover: { value: 0.3 },
    uCloudLit: { value: new THREE.Color(1, 1, 1) },
    uCloudShadow: { value: new THREE.Color(0.5, 0.5, 0.55) },
    uTime: time,
    uOverride: { value: 0 },
    uOverrideColor: { value: new THREE.Color() },
  };
}

/**
 * `vec3 skyColor(vec3 d, float detail)` — the sky in direction d. Shared by
 * the sky dome and the water's reflections (detail 0 skips stars and clouds).
 */
export const GLSL_SKY = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uSkyFog;
uniform vec3 uSunColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uSunDisc;
uniform float uStars;
uniform float uMoon;
uniform float uCloudCover;
uniform vec3 uCloudLit;
uniform vec3 uCloudShadow;

float skyH21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float skyNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(skyH21(i), skyH21(i + vec2(1.0, 0.0)), u.x), mix(skyH21(i + vec2(0.0, 1.0)), skyH21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float skyFbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * skyNoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

vec3 skyColor(vec3 d, float detail, float time) {
  float y = d.y;
  float t = pow(clamp(y, 0.0, 1.0), 0.45);
  vec3 col = mix(uHorizon, uZenith, t);
  col = mix(col, uSkyFog, exp(-max(y, 0.0) * 10.0) * 0.55);
  col = mix(col, uSkyFog, smoothstep(0.0, -0.08, y));

  vec3 sd = normalize(uSunDir);
  float cs = dot(d, sd);
  float glow = pow(max(cs, 0.0), 4.0) * 0.5 + pow(max(cs, 0.0), 48.0) * 0.8;
  float low = 1.0 - smoothstep(0.0, 0.45, abs(sd.y));
  col += uGlowColor * glow * uGlow * (0.5 + 0.5 * low) * smoothstep(-0.3, 0.0, sd.y);
  float ang = acos(clamp(cs, -1.0, 1.0));
  col += uSunColor * (1.0 - smoothstep(0.0085, 0.0105, ang)) * 12.0 * uSunDisc * smoothstep(-0.02, 0.02, y);

  vec3 md = normalize(uMoonDir);
  float cm = dot(d, md);
  float moonAng = acos(clamp(cm, -1.0, 1.0));
  col += vec3(0.85, 0.88, 0.95) * (1.0 - smoothstep(0.0085, 0.0102, moonAng)) * 1.6 * uMoon;
  col += vec3(0.16, 0.2, 0.32) * (pow(max(cm, 0.0), 24.0) * 0.5 + pow(max(cm, 0.0), 6.0) * 0.12) * uMoon;

  if (detail > 0.5 && uStars > 0.001 && y > 0.0) {
    vec2 sp = d.xz / (y + 0.35) * 230.0;
    vec2 cell = floor(sp);
    float r = skyH21(cell);
    float star = step(0.986, r) * (1.0 - smoothstep(0.0, 0.42, length(fract(sp) - 0.5)));
    float tw = 0.7 + 0.3 * sin(time * (1.3 + r * 2.5) + r * 40.0);
    col += vec3(0.92, 0.94, 1.0) * star * tw * uStars * smoothstep(0.03, 0.3, y) * 1.3;
  }
  if (detail > 0.5 && y > 0.0 && uCloudCover > 0.01) {
    vec2 cp = d.xz / (y + 0.12) * 1.1 + vec2(time * 0.003, time * 0.0012);
    float n = skyFbm(cp * 1.5);
    float c = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.34, n);
    float lit = clamp(0.5 + 0.5 * dot(normalize(vec3(d.x, 0.0, d.z) + 0.0001), normalize(vec3(sd.x, 0.0, sd.z) + 0.0001)), 0.0, 1.0);
    vec3 cc = mix(uCloudShadow, uCloudLit, 0.3 + 0.5 * lit + 0.2 * (1.0 - n));
    cc += uGlowColor * glow * 0.5 * uGlow;
    col = mix(col, cc, c * smoothstep(0.0, 0.12, y) * 0.9);
  }
  return max(col, vec3(0.0));
}
`;

/**
 * Procedural sky dome: gradient, sun glow, moon, stars and thin clouds.
 * Follows the camera; drawn first, never writes depth.
 */
export class Sky {
  readonly mesh: THREE.Mesh;

  constructor(readonly uniforms: SkyUniforms) {
    const mat = new THREE.ShaderMaterial({
      name: 'Sky',
      uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOverride;
        uniform vec3 uOverrideColor;
        ${GLSL_SKY}
        varying vec3 vDir;
        void main() {
          if (uOverride > 0.5) {
            // Like three's scene fog and background: the colour as it is, not tone-mapped.
            gl_FragColor = linearToOutputTexel(vec4(uOverrideColor, 1.0));
            return;
          }
          gl_FragColor = vec4(skyColor(normalize(vDir), 1.0, uTime), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), mat);
    this.mesh.name = 'Sky';
    this.mesh.renderOrder = -1000;
    this.mesh.frustumCulled = false;
  }

  update(camera: THREE.Camera): void {
    this.mesh.position.copy(camera.position);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.removeFromParent();
  }
}
