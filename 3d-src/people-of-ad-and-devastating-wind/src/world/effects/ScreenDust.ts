import * as THREE from 'three';

/**
 * A subtle veil of dust over the whole view while the camera is inside the
 * storm: faint streaks moving in the screen-space direction of the wind, and
 * a darker edge. Drawn after the scene with its own orthographic camera.
 * Much weaker (and slower) with reduced motion.
 */
export class ScreenDust {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly mesh: THREE.Mesh;
  private readonly u: {
    uTime: THREE.IUniform<number>;
    uAmount: THREE.IUniform<number>;
    uDir: THREE.IUniform<THREE.Vector2>;
    uSpeed: THREE.IUniform<number>;
    uColor: THREE.IUniform<THREE.Color>;
    uAspect: THREE.IUniform<number>;
    uStreak: THREE.IUniform<number>;
  };

  constructor() {
    this.u = {
      uTime: { value: 0 },
      uAmount: { value: 0 },
      uDir: { value: new THREE.Vector2(1, 0) },
      uSpeed: { value: 1 },
      uColor: { value: new THREE.Color(0.5, 0.36, 0.22) },
      uAspect: { value: 1 },
      uStreak: { value: 1 },
    };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const mat = new THREE.ShaderMaterial({
      name: 'ScreenDust',
      uniforms: this.u,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = position.xy * 0.5 + 0.5;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uAmount;
        uniform vec2 uDir;
        uniform float uSpeed;
        uniform vec3 uColor;
        uniform float uAspect;
        uniform float uStreak;
        varying vec2 vUv;
        float h21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float vn(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
          vec2 d = normalize(uDir + vec2(1e-5));
          vec2 n = vec2(-d.y, d.x);
          float a = dot(p, d);
          float b = dot(p, n);
          float s1 = vn(vec2(a * 2.2 - uTime * uSpeed * 1.6, b * 46.0));
          float s2 = vn(vec2(a * 0.9 - uTime * uSpeed * 0.7, b * 11.0 + 3.0));
          float streak = (smoothstep(0.8, 0.99, s1) * 0.5 + smoothstep(0.66, 0.95, s2) * 0.5) * uStreak;
          float veil = 0.55 + 0.45 * vn(p * 1.6 - d * uTime * uSpeed * 0.35);
          float edge = smoothstep(0.35, 0.95, length(vUv - 0.5) * 1.5);
          float alpha = uAmount * clamp(veil * 0.3 + streak * 0.16 + edge * 0.32, 0.0, 0.75);
          if (alpha < 0.003) discard;
          gl_FragColor = vec4(uColor * alpha, alpha);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      premultipliedAlpha: true,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  get active(): boolean {
    return this.u.uAmount.value > 0.004;
  }

  update(time: number, amount: number, dir: THREE.Vector2, color: THREE.Color, aspect: number, reducedMotion: boolean): void {
    this.u.uTime.value = time;
    this.u.uAmount.value = amount * (reducedMotion ? 0.4 : 1);
    this.u.uSpeed.value = reducedMotion ? 0.35 : 1;
    // Wind is horizontal: keep the streaks close to horizontal on screen, and let them
    // fade when looking straight along the wind (the projected direction is then unstable).
    const mag = dir.length();
    this.u.uStreak.value = Math.min(1, Math.max(0, (mag - 0.03) / 0.15));
    if (mag > 1e-4) this.u.uDir.value.set(dir.x, dir.y * 0.35).normalize();
    this.u.uColor.value.copy(color);
    this.u.uAspect.value = aspect;
  }

  render(renderer: THREE.WebGLRenderer): void {
    if (!this.active) return;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(this.scene, this.camera);
    renderer.autoClear = auto;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
