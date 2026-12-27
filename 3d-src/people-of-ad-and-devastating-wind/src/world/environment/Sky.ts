import * as THREE from 'three';

/** Uniforms of the sky dome (written by TimeOfDay and the App). Colours are linear. */
export interface SkyUniforms {
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uZenith: THREE.IUniform<THREE.Color>;
  uHorizon: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uSunVisible: THREE.IUniform<number>;
  uGlowColor: THREE.IUniform<THREE.Color>;
  uGlow: THREE.IUniform<number>;
  uSunSize: THREE.IUniform<number>;
  uCloudCover: THREE.IUniform<number>;
  uCloudLit: THREE.IUniform<THREE.Color>;
  uCloudShadow: THREE.IUniform<THREE.Color>;
  /** Colour of the dust-filled sky. */
  uDustSky: THREE.IUniform<THREE.Color>;
  /** 0..1 the camera is inside the storm (the whole sky is dust). */
  uInside: THREE.IUniform<number>;
  /** 0..1 haze over the sky. */
  uHaze: THREE.IUniform<number>;
  /** Horizontal direction from the camera towards the approaching dust (unit x/z). */
  uWallDir: THREE.IUniform<THREE.Vector2>;
  /** Sky-dome height (sin of elevation) of the top of the approaching dust. */
  uWallTop: THREE.IUniform<number>;
  /** 0..1 how much of the upwind horizon the approaching dust fills. */
  uWallAmt: THREE.IUniform<number>;
  uWallColor: THREE.IUniform<THREE.Color>;
  uWindDir: THREE.IUniform<THREE.Vector2>;
  uTime: THREE.IUniform<number>;
}

/**
 * Procedural sky dome: gradient, sun and glow, a drifting cloud layer, a band
 * of dust rising on the upwind horizon as the storm approaches (continuing
 * the dust wall mesh beyond its ends), and, inside the storm, a sky of moving
 * dust in which the sun is at most a pale disc. Follows the camera; drawn
 * first, never writes depth.
 */
export class Sky {
  readonly mesh: THREE.Mesh;
  readonly uniforms: SkyUniforms;

  constructor(time: THREE.IUniform<number>, windDir: THREE.IUniform<THREE.Vector2>) {
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() },
      uSunColor: { value: new THREE.Color() },
      uSunVisible: { value: 1 },
      uGlowColor: { value: new THREE.Color() },
      uGlow: { value: 0.5 },
      uSunSize: { value: 0.012 },
      uCloudCover: { value: 0.2 },
      uCloudLit: { value: new THREE.Color(1, 1, 1) },
      uCloudShadow: { value: new THREE.Color(0.5, 0.5, 0.55) },
      uDustSky: { value: new THREE.Color(0.4, 0.28, 0.18) },
      uInside: { value: 0 },
      uHaze: { value: 0 },
      uWallDir: { value: new THREE.Vector2(-1, 0) },
      uWallTop: { value: 0 },
      uWallAmt: { value: 0 },
      uWallColor: { value: new THREE.Color(0.3, 0.2, 0.12) },
      uWindDir: windDir,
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
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform float uSunVisible;
        uniform vec3 uGlowColor;
        uniform float uGlow;
        uniform float uSunSize;
        uniform float uCloudCover;
        uniform vec3 uCloudLit;
        uniform vec3 uCloudShadow;
        uniform vec3 uDustSky;
        uniform float uInside;
        uniform float uHaze;
        uniform vec2 uWallDir;
        uniform float uWallTop;
        uniform float uWallAmt;
        uniform vec3 uWallColor;
        uniform vec2 uWindDir;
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
          col = mix(col, uFogColor, exp(-max(y, 0.0) * 9.0) * 0.6);
          col = mix(col, uFogColor, smoothstep(0.0, -0.06, y));

          // Sun glow and disc (dimmed and reddened by the dust).
          float cs = dot(d, normalize(uSunDir));
          float glow = pow(max(cs, 0.0), 5.0) * 0.45 + pow(max(cs, 0.0), 60.0) * 0.8;
          col += uGlowColor * glow * uGlow * smoothstep(-0.25, 0.0, uSunDir.y);
          float ang = acos(clamp(cs, -1.0, 1.0));
          float disc = 1.0 - smoothstep(uSunSize * 0.85, uSunSize, ang);
          col += uSunColor * disc * 14.0 * uSunVisible * uSunVisible * smoothstep(-0.03, 0.01, uSunDir.y) * smoothstep(-0.02, 0.02, y);

          // Fair-weather cloud layer.
          if (y > 0.0 && uCloudCover > 0.01) {
            vec2 cp = d.xz / (y + 0.12) * 1.1 + vec2(uTime * 0.004, uTime * 0.0015);
            float n = fbm(cp * 1.6);
            float c = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.32, n);
            vec3 cc = mix(uCloudShadow, uCloudLit, 0.45 + 0.35 * (1.0 - n));
            cc += uGlowColor * glow * 0.6 * uGlow;
            col = mix(col, cc, c * smoothstep(0.0, 0.1, y) * 0.9 * (1.0 - uHaze));
          }

          // Haze: the whole sky turns pale and dusty, most of all near the horizon.
          col = mix(col, uFogColor, uHaze * (0.35 + 0.45 * exp(-max(y, 0.0) * 3.5)));

          // The approaching dust on the upwind horizon, its top billowing.
          vec2 hz = normalize(d.xz + vec2(1e-5));
          float upwind = dot(hz, uWallDir);
          float azim = atan(hz.y, hz.x);
          float billow = fbm(vec2(azim * 9.0, uTime * 0.05)) - 0.5;
          float top = uWallTop * (0.85 + 0.3 * billow) * smoothstep(-0.2, 0.6, upwind);
          float wall = (1.0 - smoothstep(top - 0.015, top + 0.01, y)) * smoothstep(-0.25, 0.35, upwind);
          float shade = 0.65 + 0.35 * smoothstep(top * 0.6, top, y);
          col = mix(col, uWallColor * shade, wall * uWallAmt);

          // Inside the storm: a sky of moving dust.
          if (uInside > 0.001) {
            vec2 sp = vec2(dot(d.xz, uWindDir), dot(d.xz, vec2(-uWindDir.y, uWindDir.x))) / (abs(y) + 0.35);
            float n = fbm(vec2(sp.x * 2.2 - uTime * 0.45, sp.y * 5.0));
            // At the horizon the dust sky equals the fog colour, so fogged distant land blends into it.
            vec3 dust = mix(uFogColor, uDustSky * (0.75 + 0.5 * n) * (0.85 + 0.25 * y), smoothstep(0.02, 0.45, y));
            dust += uSunColor * pow(max(cs, 0.0), 12.0) * 0.12 * uSunVisible;
            col = mix(col, dust, uInside);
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
