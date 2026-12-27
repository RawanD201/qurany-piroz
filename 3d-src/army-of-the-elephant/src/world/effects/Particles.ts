import * as THREE from 'three';
import type { SharedUniforms } from '../sharedUniforms';

/** 0 dust (billows, settles), 1 smoke (rises), 2 debris (falls). */
export type ParticleKind = 0 | 1 | 2;

export interface EmitOptions {
  x: number;
  y: number;
  z: number;
  count: number;
  /** Horizontal radius of the emission area (m). */
  spread: number;
  /** Vertical spread (m). */
  spreadY?: number;
  vel: [number, number, number];
  /** Random velocity added in every direction (m/s). */
  velSpread: number;
  life: [number, number];
  /** Start and end size (m). */
  size: [number, number];
  color: [number, number, number];
  kind: ParticleKind;
}

/**
 * A ring buffer of GPU-animated particles: only spawning touches the CPU;
 * motion, growth, fading, lighting and fog are computed in the vertex shader.
 */
export class Particles {
  readonly points: THREE.Points;
  private readonly cap: number;
  private head = 0;
  private dirtyMin = Infinity;
  private dirtyMax = -1;
  private readonly start: Float32Array;
  private readonly vel: Float32Array;
  private readonly birth: Float32Array;
  private readonly life: Float32Array;
  private readonly size: Float32Array;
  private readonly color: Float32Array;
  private readonly kind: Float32Array;
  private readonly attrs: THREE.BufferAttribute[];
  private readonly uniforms: { uScale: THREE.IUniform<number>; uWindV: THREE.IUniform<THREE.Vector2> };
  private seed = 1;

  constructor(private readonly shared: SharedUniforms, capacity: number) {
    this.cap = Math.max(64, Math.floor(capacity));
    const n = this.cap;
    this.start = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.birth = new Float32Array(n).fill(-1e6);
    this.life = new Float32Array(n).fill(1);
    this.size = new Float32Array(n * 2);
    this.color = new Float32Array(n * 3);
    this.kind = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    const mk = (a: Float32Array, s: number) => new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage);
    this.attrs = [mk(this.start, 3), mk(this.vel, 3), mk(this.birth, 1), mk(this.life, 1), mk(this.size, 2), mk(this.color, 3), mk(this.kind, 1)];
    const names = ['position', 'aVel', 'aBirth', 'aLife', 'aSize', 'aColor', 'aKind'];
    names.forEach((nm, i) => geo.setAttribute(nm, this.attrs[i]));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.uniforms = { uScale: { value: 600 }, uWindV: { value: new THREE.Vector2(1.2, 0.4) } };
    const mat = new THREE.ShaderMaterial({
      name: 'Particles',
      uniforms: {
        ...this.uniforms,
        uTime: shared.uTime,
        uSunDir: shared.uSunDir,
        uSunColor: shared.uSunColor,
        uSkyColor: shared.uSkyColor,
        uFogColor: shared.uFogColor,
        uFogDensity: shared.uFogDensity,
      },
      vertexShader: /* glsl */ `
        attribute vec3 aVel;
        attribute float aBirth;
        attribute float aLife;
        attribute vec2 aSize;
        attribute vec3 aColor;
        attribute float aKind;
        uniform float uTime;
        uniform float uScale;
        uniform vec2 uWindV;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          float age = uTime - aBirth;
          if (age < 0.0 || age > aLife) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            return;
          }
          float t = age / aLife;
          float k = aKind < 0.5 ? 0.55 : (aKind < 1.5 ? 0.3 : 0.08);
          vec3 p = position + aVel * (1.0 - exp(-k * age)) / k;
          if (aKind > 1.5) p.y -= 4.9 * age * age;
          else if (aKind > 0.5) p.y += 1.2 * age;
          else p.y += 0.25 * age;
          if (aKind < 1.5) p.xz += uWindV * age;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float size = mix(aSize.x, aSize.y, sqrt(t));
          gl_PointSize = clamp(size * uScale / max(1.0, -mv.z), 0.0, 280.0);
          float fade = smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.5, 1.0, t));
          vAlpha = fade * (aKind > 1.5 ? 0.95 : (aKind > 0.5 ? 0.2 : 0.3));
          // Lit like the scene (uSunColor is the key light scaled by 1/3), plus forward
          // scattering when looking towards the sun; slightly desaturated.
          vec3 toCam = normalize(cameraPosition - p);
          float fwd = pow(max(0.0, dot(-toCam, normalize(uSunDir))), 4.0);
          vec3 lit = uSkyColor * 0.34 + uSunColor * (0.62 + 0.12 * fwd);
          if (aKind > 1.5) lit = uSkyColor * 0.3 + uSunColor * 0.55;
          vec3 c = aColor * lit;
          float lum = dot(c, vec3(0.299, 0.587, 0.114));
          vColor = mix(vec3(lum), c, aKind > 1.5 ? 1.0 : 0.45);
          float dist = length(mv.xyz);
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          vColor = mix(vColor, uFogColor, clamp(fogF, 0.0, 1.0));
          vSeed = fract(aBirth * 13.17 + position.x * 0.31);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        float ph(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c) * 2.0;
          // Soft, irregular puff: gaussian falloff broken up by coarse noise.
          vec2 q = (gl_PointCoord + vSeed * 7.0) * 4.0;
          vec2 i = floor(q);
          vec2 f = fract(q);
          f = f * f * (3.0 - 2.0 * f);
          float n = mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + vec2(1.0, 1.0)), f.x), f.y);
          float a = exp(-d * d * 3.2) * (0.55 + 0.45 * n) * (1.0 - smoothstep(0.85, 1.0, d)) * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor * a, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.NormalBlending,
      fog: false,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 30;
    this.points.name = 'Particles';
  }

  setViewportScale(scale: number): void {
    this.uniforms.uScale.value = scale;
  }

  setWind(x: number, z: number): void {
    this.uniforms.uWindV.value.set(x, z);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  emit(o: EmitOptions): void {
    const now = this.shared.uTime.value;
    for (let n = 0; n < o.count; n++) {
      const i = this.head;
      this.head = (this.head + 1) % this.cap;
      const a = this.rand() * Math.PI * 2;
      const r = Math.sqrt(this.rand()) * o.spread;
      this.start[i * 3] = o.x + Math.cos(a) * r;
      this.start[i * 3 + 1] = o.y + (this.rand() - 0.5) * (o.spreadY ?? 0);
      this.start[i * 3 + 2] = o.z + Math.sin(a) * r;
      const vs = o.velSpread;
      this.vel[i * 3] = o.vel[0] + (this.rand() - 0.5) * 2 * vs;
      this.vel[i * 3 + 1] = o.vel[1] + (this.rand() - 0.5) * 2 * vs;
      this.vel[i * 3 + 2] = o.vel[2] + (this.rand() - 0.5) * 2 * vs;
      this.birth[i] = now - this.rand() * 0.05;
      this.life[i] = o.life[0] + this.rand() * (o.life[1] - o.life[0]);
      const sj = 0.8 + this.rand() * 0.4;
      this.size[i * 2] = o.size[0] * sj;
      this.size[i * 2 + 1] = o.size[1] * sj;
      const cj = 0.9 + this.rand() * 0.2;
      this.color[i * 3] = o.color[0] * cj;
      this.color[i * 3 + 1] = o.color[1] * cj;
      this.color[i * 3 + 2] = o.color[2] * cj;
      this.kind[i] = o.kind;
      this.dirtyMin = Math.min(this.dirtyMin, i);
      this.dirtyMax = Math.max(this.dirtyMax, i);
    }
  }

  /** Kills every particle (e.g. when jumping to another chapter). */
  clear(): void {
    this.birth.fill(-1e6);
    this.dirtyMin = 0;
    this.dirtyMax = this.cap - 1;
  }

  /** Uploads what changed since the last frame. */
  flush(): void {
    if (this.dirtyMax < 0) return;
    const sizes = [3, 3, 1, 1, 2, 3, 1];
    this.attrs.forEach((attr, k) => {
      const s = sizes[k];
      attr.clearUpdateRanges();
      attr.addUpdateRange(this.dirtyMin * s, (this.dirtyMax - this.dirtyMin + 1) * s);
      attr.needsUpdate = true;
    });
    this.dirtyMin = Infinity;
    this.dirtyMax = -1;
  }

  dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
    this.points.removeFromParent();
  }
}
