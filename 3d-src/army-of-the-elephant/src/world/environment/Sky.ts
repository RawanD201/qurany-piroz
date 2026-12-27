import * as THREE from 'three';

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
  uStars: THREE.IUniform<number>;
  uMoon: THREE.IUniform<number>;
  uCloudCover: THREE.IUniform<number>;
  uCloudLit: THREE.IUniform<THREE.Color>;
  uCloudShadow: THREE.IUniform<THREE.Color>;
  uTime: THREE.IUniform<number>;
}

/**
 * Procedural sky dome: gradient, sun and glow, moon, stars and a drifting
 * cloud layer. Follows the camera; drawn first, never writes depth.
 */
export class Sky {
  readonly mesh: THREE.Mesh;
  readonly uniforms: SkyUniforms;

  constructor(time: THREE.IUniform<number>) {
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() },
      uSunColor: { value: new THREE.Color() },
      uGlowColor: { value: new THREE.Color() },
      uGlow: { value: 0.5 },
      uSunSize: { value: 0.012 },
      uStars: { value: 0 },
      uMoon: { value: 0 },
      uCloudCover: { value: 0.3 },
      uCloudLit: { value: new THREE.Color(1, 1, 1) },
      uCloudShadow: { value: new THREE.Color(0.5, 0.5, 0.55) },
      uTime: time,
    };
    const mat = new THREE.ShaderMaterial({
      name: 'Sky',
      uniforms: this.uniforms as unknown as Record<string, THREE.IUniform>,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform vec3 uGlowColor;
        uniform float uGlow;
        uniform float uSunSize;
        uniform float uStars;
        uniform float uMoon;
        uniform float uCloudCover;
        uniform vec3 uCloudLit;
        uniform vec3 uCloudShadow;
        uniform float uTime;
        varying vec3 vDir;

        float h21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
          float s = 0.0;
          float a = 0.5;
          for (int i = 0; i < 5; i++) {
            s += a * vnoise(p);
            p = p * 2.03 + vec2(1.7, 9.2);
            a *= 0.5;
          }
          return s;
        }

        void main() {
          vec3 d = normalize(vDir);
          float y = d.y;
          float t = pow(clamp(y, 0.0, 1.0), 0.42);
          vec3 col = mix(uHorizon, uZenith, t);
          // Haze towards the horizon and below it (matches the scene fog).
          col = mix(col, uFogColor, exp(-max(y, 0.0) * 9.0) * 0.6);
          col = mix(col, uFogColor, smoothstep(0.0, -0.06, y));

          // Sun glow and disc.
          float cs = dot(d, normalize(uSunDir));
          float glow = pow(max(cs, 0.0), 5.0) * 0.45 + pow(max(cs, 0.0), 60.0) * 0.8;
          float nearHorizon = 1.0 - smoothstep(0.0, 0.5, abs(uSunDir.y));
          col += uGlowColor * glow * uGlow * (0.55 + 0.45 * nearHorizon) * smoothstep(-0.25, 0.0, uSunDir.y);
          float ang = acos(clamp(cs, -1.0, 1.0));
          float disc = 1.0 - smoothstep(uSunSize * 0.85, uSunSize, ang);
          col += uSunColor * disc * 14.0 * smoothstep(-0.03, 0.01, uSunDir.y) * smoothstep(-0.02, 0.02, y);

          // Moon (soft disc) and stars at night.
          float cm = dot(d, normalize(uMoonDir));
          float moonAng = acos(clamp(cm, -1.0, 1.0));
          col += vec3(0.9, 0.92, 1.0) * (1.0 - smoothstep(0.009, 0.011, moonAng)) * 2.2 * uMoon;
          col += vec3(0.25, 0.3, 0.45) * pow(max(cm, 0.0), 30.0) * 0.25 * uMoon;
          if (uStars > 0.001 && y > 0.0) {
            vec2 sp = d.xz / (y + 0.35) * 220.0;
            vec2 cell = floor(sp);
            float r = h21(cell);
            float star = step(0.985, r) * (1.0 - smoothstep(0.0, 0.42, length(fract(sp) - 0.5)));
            float tw = 0.65 + 0.35 * sin(uTime * (1.5 + r * 3.0) + r * 40.0);
            col += vec3(0.95, 0.95, 1.0) * star * tw * uStars * smoothstep(0.02, 0.25, y) * 1.6;
          }

          // Cloud layers: billowing clouds with self-shadowing and lit rims, and high streaks.
          if (y > 0.0 && uCloudCover > 0.01) {
            vec2 cp = d.xz / (y + 0.12) * 1.1 + vec2(uTime * 0.004, uTime * 0.0015);
            float n = fbm(cp * 1.6);
            float n2 = fbm(cp * 4.6 + 3.1);
            float dens = n * 0.78 + n2 * 0.22;
            float c = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.26, dens);
            vec2 sunXZ = normalize(uSunDir.xz + vec2(1e-4));
            float ns = fbm((cp + sunXZ * 0.16) * 1.6) * 0.78 + n2 * 0.22;
            float shade = clamp((dens - ns) * 4.0 + 0.5, 0.0, 1.0);
            float lit = clamp(0.5 + 0.5 * dot(normalize(vec3(d.x, 0.0, d.z) + 0.0001), normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + 0.0001)), 0.0, 1.0);
            vec3 cc = mix(uCloudShadow, uCloudLit, clamp(0.25 + 0.55 * shade + 0.3 * lit, 0.0, 1.0));
            // Bright rims where thin cloud is lit from behind, near the sun.
            float rim = (1.0 - smoothstep(0.0, 0.35, c)) * c * 4.0;
            cc += uGlowColor * (glow * 0.8 + pow(max(cs, 0.0), 6.0) * rim * 1.4) * uGlow;
            col = mix(col, cc, c * smoothstep(0.0, 0.1, y) * 0.95);
            vec2 hp = d.xz / (y + 0.3) * 0.7 + vec2(uTime * 0.002, 0.0);
            float ci = fbm(vec2(hp.x * 0.5, hp.y * 3.2) + 7.0);
            float cirrus = smoothstep(0.56, 0.86, ci) * 0.32 * smoothstep(0.03, 0.3, y) * smoothstep(0.05, 0.3, uCloudCover);
            col = mix(col, mix(uCloudLit, uGlowColor, 0.35 * uGlow), cirrus * (1.0 - c));
          }
          gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(9500, 48, 24), mat);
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
