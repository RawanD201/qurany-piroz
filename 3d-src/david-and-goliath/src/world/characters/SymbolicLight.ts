import * as THREE from 'three';
import { damp } from '../../core/math';
import type { FrameContext, HotspotId } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';

export interface SymbolicLightOptions {
  name: string;
  shared: SharedUniforms;
  hotspot: HotspotId;
  /** Core colour (sRGB hex). */
  color: number;
  /** Halo colour (sRGB hex). */
  halo: number;
  /** Width and height of the glow (m). */
  size: [number, number];
  motes: number;
  lightIntensity: number;
}

/**
 * A soft, upright light used as a SYMBOLIC REPRESENTATION — of the prophet in
 * 2:246–248 and of Dawud. It is a visual convention of this experience so that
 * no prophet is depicted; it is not a claim that either emitted light.
 */
export class SymbolicLight {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly position = new THREE.Vector3();
  private readonly glow: THREE.Mesh;
  private readonly motes: THREE.Points;
  private readonly hit: THREE.Mesh;
  private readonly light: THREE.PointLight;
  private readonly glowU: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uCore: THREE.IUniform<THREE.Color>; uHalo: THREE.IUniform<THREE.Color> };
  private readonly moteU: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uScale: THREE.IUniform<number>; uHalo: THREE.IUniform<THREE.Color> };
  private intensity = 0;
  private target = 0;
  private flare = 0;
  private readonly baseLight: number;

  constructor(opts: SymbolicLightOptions) {
    this.object.name = opts.name;
    this.baseLight = opts.lightIntensity;
    this.glowU = { uIntensity: { value: 0 }, uTime: opts.shared.uTime, uCore: { value: new THREE.Color(opts.color) }, uHalo: { value: new THREE.Color(opts.halo) } };
    const glowMat = new THREE.ShaderMaterial({
      name: `${opts.name}:glow`,
      uniforms: this.glowU,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
          mv.xy += position.xy * s;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uTime;
        uniform vec3 uCore;
        uniform vec3 uHalo;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          // A soft, upright core inside a round halo (no figure, no features).
          float core = exp(-(p.x * p.x * 26.0 + p.y * p.y * 4.5));
          float halo = exp(-r * r * 3.2) * 0.42;
          float shimmer = 0.92 + 0.08 * sin(uTime * 1.3 + p.y * 3.0);
          float a = (core + halo) * uIntensity * shimmer;
          if (a < 0.003) discard;
          vec3 col = mix(uHalo, uCore, clamp(core * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
    this.glow.scale.set(opts.size[0], opts.size[1], 1);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 35;

    const n = Math.max(1, opts.motes);
    const mp = new Float32Array(n * 3);
    const seeds = new Float32Array(n);
    for (let i = 0; i < n; i++) seeds[i] = i / n;
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    mg.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.moteU = { uIntensity: { value: 0 }, uTime: opts.shared.uTime, uScale: { value: 600 }, uHalo: { value: new THREE.Color(opts.halo) } };
    const moteMat = new THREE.ShaderMaterial({
      name: `${opts.name}:motes`,
      uniforms: this.moteU,
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        varying float vA;
        void main() {
          float a = aSeed * 6.2831 * 7.0 + uTime * (0.2 + aSeed * 0.25);
          float r = 0.35 + fract(aSeed * 13.7) * 1.1;
          float y = fract(aSeed * 5.3 + uTime * 0.05) * 2.6 - 1.1;
          vec3 p = vec3(cos(a) * r, y, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uScale * 0.06 / -mv.z, 1.0, 18.0);
          vA = (0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 30.0)) * (1.0 - smoothstep(1.0, 1.5, y));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform vec3 uHalo;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.0, 0.5, d)) * vA * uIntensity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uHalo * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.motes = new THREE.Points(mg, moteMat);
    this.motes.frustumCulled = false;
    this.motes.renderOrder = 36;

    this.hit = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.scale.set(opts.size[0] * 0.8, opts.size[1] * 0.9, opts.size[0] * 0.8);
    this.hit.userData.hotspot = opts.hotspot;

    this.light = new THREE.PointLight(opts.halo, 0, 28, 1.6);
    this.light.name = `${opts.name}:light`;
    this.object.add(this.glow, this.motes, this.hit, this.light);
    this.pickables.push(this.hit);
  }

  /** Target brightness 0..~1.5 (0 hides). */
  setTarget(intensity: number, instant = false): void {
    this.target = intensity;
    if (instant) this.intensity = intensity;
  }

  /** A gentle, temporary brightening (never a strobe). */
  pulse(amount: number): void {
    this.flare = Math.max(this.flare, amount);
  }

  setViewportScale(scale: number): void {
    this.moteU.uScale.value = scale;
  }

  get visible(): boolean {
    return this.intensity > 0.02;
  }

  update(ctx: FrameContext): void {
    this.intensity += (this.target - this.intensity) * damp(1.4, ctx.realDt);
    this.flare = Math.max(0, this.flare - ctx.realDt * 0.45);
    const breathe = ctx.reducedMotion ? 1 : 0.94 + 0.06 * Math.sin(ctx.time * 1.1);
    const k = (this.intensity + this.flare) * breathe;
    this.glowU.uIntensity.value = k;
    this.moteU.uIntensity.value = k * 0.9;
    for (const o of [this.glow, this.motes, this.hit, this.light]) o.position.copy(this.position);
    this.light.intensity = k * this.baseLight;
    const vis = k > 0.02;
    this.glow.visible = vis;
    this.motes.visible = vis;
    this.hit.visible = vis;
    this.light.visible = vis;
  }

  dispose(): void {
    for (const o of [this.glow, this.motes, this.hit]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.light.dispose();
    this.object.removeFromParent();
  }
}
