import * as THREE from 'three';
import { clamp01 } from '../core/math';
import { MOON_GLSL } from './glsl';
import { MILKY_WAY_GLSL, NightSky } from './nightSky';
import type { SkyTurn } from './stars/stars';

/** Uniforms of the sky dome (written by TimeOfDay). Colours are linear. */
export interface SkyUniforms {
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uMoonDir: THREE.IUniform<THREE.Vector3>;
  uZenith: THREE.IUniform<THREE.Color>;
  uHorizon: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uGlowColor: THREE.IUniform<THREE.Color>;
  uGlow: THREE.IUniform<number>;
  uSunSize: THREE.IUniform<number>;
  /** 0 day .. 1 the full dark of night, when every star is out. */
  uStars: THREE.IUniform<number>;
  uMoon: THREE.IUniform<number>;
  /** One star brighter than the others: where it is, and how bright (0: none). */
  uStarDir: THREE.IUniform<THREE.Vector3>;
  uStar: THREE.IUniform<number>;
  uCloudCover: THREE.IUniform<number>;
  uCloudLit: THREE.IUniform<THREE.Color>;
  uCloudShadow: THREE.IUniform<THREE.Color>;
  uTime: THREE.IUniform<number>;
}

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

/** The clouds, for the dome and for the stars behind them: `float openSky(dir)` is the light they let through. */
const CLOUD_GLSL = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform float uStars;
uniform float uCloudCover;
uniform float uTime;
float cloudField(vec2 p, vec2 drift) {
  vec2 w = texture2D(uNoiseTex, p * 0.038 + drift * 0.4).rg - 0.5;
  vec2 q = p * 0.085 + w * 0.13 + drift;
  float n = texture2D(uNoiseTex, q).r * 0.56 + texture2D(uNoiseTex, q * 2.6 + 0.31).g * 0.26;
#if CLOUD_OCTAVES > 3
  n += texture2D(uNoiseTex, q * 6.1 - drift * 1.5).r * 0.13;
#else
  n += 0.065;
#endif
#if CLOUD_OCTAVES > 4
  n += texture2D(uNoiseTex, q * 13.0 + 0.7).a * 0.05;
#else
  n += 0.025;
#endif
  return n;
}
vec2 cloudPlane(vec3 d) { return d.xz / (max(d.y, 0.0) + 0.13) * 2.3; }
vec2 cloudDrift() { return vec2(0.0011, 0.0006) * uTime; }
/** High, thin cirrus; at night, unlit, hardly any of it is seen. */
float cirrus(vec2 p, vec2 drift, float up) {
  float c = texture2D(uNoiseTex, vec2(p.x * 0.018 + p.y * 0.012, p.y * 0.075 - p.x * 0.03) + drift * 0.3).g;
  c *= texture2D(uNoiseTex, p * 0.03 + 0.4).r * 2.0;
  return smoothstep(0.4, 0.95, c) * smoothstep(0.04, 0.26, up) * 0.42 * (1.0 - 0.75 * uStars);
}
float cloudEdge() { return mix(0.585, 0.3, smoothstep(0.1, 0.95, uCloudCover)); }
float cloudDensity(float n, float edge) { return smoothstep(edge, edge + 0.15 + uCloudCover * 0.1, n); }
float cloudFade(float up) { return smoothstep(0.0, 0.13, up); }
float openSky(vec3 d) {
  vec2 p = cloudPlane(d);
  vec2 drift = cloudDrift();
  float open = 1.0 - cirrus(p, drift, d.y) * 0.8;
  if (uCloudCover > 0.01) open *= 1.0 - cloudDensity(cloudField(p, drift), cloudEdge()) * cloudFade(d.y);
  return open;
}
`;

const FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uFogColor;
uniform vec3 uSunColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uSunSize;
uniform float uMoon;
uniform vec3 uStarDir;
uniform float uStar;
uniform vec3 uCloudLit;
uniform vec3 uCloudShadow;
varying vec3 vDir;
${CLOUD_GLSL}
${MOON_GLSL}
${MILKY_WAY_GLSL}

void main() {
  vec3 d = normalize(vDir);
  vec3 sun = normalize(uSunDir);
  float up = max(d.y, 0.0);
  float toZenith = 1.0 - exp(-up * 3.1);
  vec3 col = mix(uHorizon, uZenith, toZenith);

  // The glow around the sun, and along the horizon beneath it when it is low.
  float sd = max(dot(d, sun), 0.0);
  float low = 1.0 - smoothstep(0.0, 0.5, abs(sun.y));
  float risen = smoothstep(-0.25, 0.0, sun.y);
  float halo = pow(sd, 3.0) * 0.24 * (0.3 + low) * (1.0 - toZenith * 0.7) + pow(sd, 16.0) * 0.26 + pow(sd, 180.0) * 0.7;
  float side = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
  col += uGlowColor * uGlow * risen * (halo + low * side * side * exp(-up * 6.5) * 0.3);
  float disc = 1.0 - smoothstep(uSunSize * 0.86, uSunSize, acos(clamp(dot(d, sun), -1.0, 1.0)));
  disc *= smoothstep(-0.03, 0.01, sun.y) * smoothstep(-0.02, 0.02, d.y) * 16.0;

  float open = 1.0;
  if (d.y > 0.0) {
    vec2 p = cloudPlane(d);
    vec2 drift = cloudDrift();
    float thin = cirrus(p, drift, up);
    vec3 veil = mix(uCloudLit, uGlowColor, risen * low * 0.4 * side) + uGlowColor * uGlow * pow(sd, 6.0) * 0.5;
    col = mix(col, veil, thin);
    open *= 1.0 - thin * 0.8;

    float n = cloudField(p, drift);
    float edge = cloudEdge();
    float dens = cloudDensity(n, edge);
    if (dens > 0.001 && uCloudCover > 0.01) {
      // Self-shadowing: how much cloud lies between this point and the light.
      vec3 L = sun.y > -0.12 ? sun : normalize(uMoonDir);
      vec2 toLight = L.xz / (max(L.y, 0.0) + 0.35);
      float shadow = 0.0;
      for (int i = 1; i <= CLOUD_STEPS; i++) shadow += smoothstep(edge, edge + 0.3, cloudField(p + toLight * float(i) * 0.34, drift));
      shadow *= 3.0 / float(CLOUD_STEPS);
      float light = exp(-shadow * 0.75) * 0.88 + 0.12 * (1.0 - dens);
      vec3 cloud = mix(uCloudShadow, uCloudLit, light);
      cloud += uGlowColor * uGlow * risen * (pow(sd, 5.0) * 0.9 * (1.0 - dens * 0.75) + low * side * light * 0.12);
      float fade = cloudFade(up);
      col = mix(col, cloud, dens * fade * 0.96);
      disc *= 1.0 - dens * fade;
      open *= 1.0 - dens * fade;
    }
    if (uMilky > 0.0001) col += milkyWay(d) * open;
    if (uStar > 0.001) {
      // A hard point, a small halo, and the slight trembling of the air low in the sky.
      vec3 s = normalize(uStarDir);
      float a = acos(clamp(dot(d, s), -1.0, 1.0));
      float air = 1.0 - 0.18 * (1.0 - smoothstep(0.05, 0.5, s.y)) * sin(uTime * 9.0 + sin(uTime * 5.3) * 2.0);
      vec3 tint = mix(vec3(1.0, 0.78, 0.52), vec3(0.95, 0.97, 1.0), smoothstep(0.02, 0.35, s.y));
      float set = smoothstep(-0.004, 0.02, s.y);
      col += tint * uStar * air * set * (0.3 + 0.7 * open) * (9.0 * (1.0 - smoothstep(0.0011, 0.0027, a)) + 0.55 * exp(-a * 210.0) + 0.09 * exp(-a * 38.0));
    }
    if (uMoon > 0.001) {
      vec3 m = normalize(uMoonDir);
      float md = max(dot(d, m), 0.0);
      col += vec3(0.32, 0.4, 0.58) * (pow(md, 24.0) * 0.05 + pow(md, 420.0) * 0.22) * uMoon * (0.4 + 0.6 * open);
      vec4 disk = moonDisc(d, m, 0.0095, 0.93);
      // The lit air is in front of the moon: its dark part is never darker than the sky beside it.
      col = mix(col, max(col, disk.rgb * 0.95), disk.a * uMoon * mix(0.35, 1.0, open));
    }
  }
  col += uSunColor * disc;
  // Haze gathers along the horizon and hides what is below it (it matches the fog).
  col = mix(col, uFogColor, 0.62 * exp(-up * 8.5));
  col = mix(col, uFogColor, smoothstep(0.0, -0.05, d.y));
  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/**
 * Sky dome: gradient, sun and glow, self-shadowed clouds, the moon, and the real
 * stars and Milky Way. Follows the camera; drawn behind everything.
 */
export class Sky {
  readonly mesh: THREE.Mesh;
  readonly uniforms: SkyUniforms;
  private readonly night: NightSky;

  constructor(time: THREE.IUniform<number>, noise: THREE.IUniform<THREE.DataTexture | null>, detail: 0 | 1 | 2) {
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() },
      uSunColor: { value: new THREE.Color() },
      uGlowColor: { value: new THREE.Color() },
      uGlow: { value: 0.5 },
      uSunSize: { value: 0.0125 },
      uStars: { value: 0 },
      uMoon: { value: 0 },
      uStarDir: { value: new THREE.Vector3(0, 1, 0) },
      uStar: { value: 0 },
      uCloudCover: { value: 0.3 },
      uCloudLit: { value: new THREE.Color(1, 1, 1) },
      uCloudShadow: { value: new THREE.Color(0.5, 0.5, 0.55) },
      uTime: time,
    };
    const defines = { CLOUD_OCTAVES: 3 + detail, CLOUD_STEPS: 2 + detail };
    const { uStars, uCloudCover, uTime, uMoonDir } = this.uniforms;
    this.night = new NightSky({ clouds: CLOUD_GLSL, defines, uniforms: { uNoiseTex: noise, uStars, uCloudCover, uTime }, moonDir: uMoonDir }, 8800);
    const mat = new THREE.ShaderMaterial({
      name: 'Sky',
      uniforms: { ...this.uniforms, ...this.night.milky, uNoiseTex: noise },
      defines,
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), mat);
    this.mesh.name = 'Sky';
    // After the solid ground, so only what is left of the sky is shaded.
    this.mesh.renderOrder = 20;
    this.mesh.frustumCulled = false;
    this.mesh.add(this.night.stars);
  }

  /** Turns the stars over the place. */
  turn(turn: SkyTurn): void {
    this.night.turn(turn);
  }

  /** still: the stars do not twinkle. */
  update(camera: THREE.Camera, still: boolean): void {
    const u = this.uniforms;
    this.mesh.position.copy(camera.position);
    // A moon low in the sky lights the air less.
    this.night.update(u.uStars.value, u.uMoon.value * clamp01(0.25 + u.uMoonDir.value.y * 1.6), still);
  }

  dispose(): void {
    this.night.dispose();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.removeFromParent();
  }
}
