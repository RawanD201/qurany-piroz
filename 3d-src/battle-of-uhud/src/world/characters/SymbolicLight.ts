import * as THREE from 'three';
import { damp } from '../../core/math';
import type { FrameContext, LightState } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * The symbolic light that stands for the Prophet Muhammad ﷺ.
 *
 * Depiction policy: this is an abstract, soft glow — no figure, no outline of
 * a body, no face and no physical detail. It is an artistic symbol for where
 * the Prophet is reported to have been; it is NOT a claim that he literally
 * emitted light. Visitors can hide it in Settings.
 */
export class SymbolicLight {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly glow: THREE.Mesh;
  private readonly halo: THREE.Mesh;
  private readonly hit: THREE.Mesh;
  private readonly light: THREE.PointLight;
  private readonly uniforms: { uTime: THREE.IUniform<number>; uOpacity: THREE.IUniform<number>; uDay: THREE.IUniform<number> };
  private state: LightState = 'hidden';
  private opacity = 0;
  private readonly pos = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private hasPos = false;
  /** Hidden by the visitor's setting. */
  enabled = true;

  constructor(shared: SharedUniforms, private readonly ground: (x: number, z: number) => number) {
    this.object.name = 'SymbolicLight';
    this.uniforms = { uTime: shared.uTime, uOpacity: { value: 0 }, uDay: { value: 1 } };
    // A tall, soft ellipse of light: brightest low and in the middle, fading upwards and outwards.
    const mat = new THREE.ShaderMaterial({
      name: 'SymbolicLight',
      uniforms: this.uniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          // Cylindrical billboard: always faces the camera around the vertical axis.
          vec4 c = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0);
          float sx = length(modelMatrix[0].xyz);
          c.x += position.x * sx;
          gl_Position = projectionMatrix * c;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOpacity;
        uniform float uDay;
        varying vec2 vUv;
        void main() {
          vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
          float w = 0.55 * (1.0 - 0.35 * p.y);
          float across = exp(-pow(p.x / w, 2.0) * 2.4);
          float up = smoothstep(0.0, 0.12, p.y) * (1.0 - smoothstep(0.55, 1.0, p.y));
          float shimmer = 0.92 + 0.08 * sin(uTime * 1.3 + p.y * 5.0);
          float a = across * up * shimmer * uOpacity;
          if (a < 0.003) discard;
          vec3 col = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.98, 0.92), across);
          // Brighter against daylight so it remains visible.
          float gain = mix(1.6, 3.2, uDay);
          gl_FragColor = vec4(col * a * gain, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    });
    const geo = new THREE.PlaneGeometry(1.5, 3.2, 1, 1).translate(0, 1.6, 0);
    this.glow = new THREE.Mesh(geo, mat);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 35;
    // A faint pool of light on the ground.
    const haloMat = new THREE.ShaderMaterial({
      name: 'SymbolicLightHalo',
      uniforms: this.uniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uDay;
        varying vec2 vUv;
        void main() {
          float d = length(vUv * 2.0 - 1.0);
          float a = exp(-d * d * 4.0) * uOpacity * mix(0.5, 0.25, uDay);
          if (a < 0.003) discard;
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), haloMat);
    this.halo.renderOrder = 34;
    this.hit = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.4, 8).translate(0, 1.7, 0), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.userData.hotspot = 'light';
    this.light = new THREE.PointLight(0xffe2b0, 0, 26, 1.8);
    this.light.position.y = 1.6;
    this.object.add(this.glow, this.halo, this.hit, this.light);
    this.pickables.push(this.hit);
  }

  get current(): LightState {
    return this.state;
  }

  /** Sets where the light is shown; `place` is the target position, applied immediately when `instant`. */
  setState(state: LightState, place: THREE.Vector3 | null, instant: boolean): void {
    this.state = state;
    if (place) {
      this.target.copy(place);
      if (instant || !this.hasPos || this.opacity < 0.05) {
        this.pos.copy(place);
        this.hasPos = true;
      }
    }
    if (state === 'hidden' && instant) this.opacity = 0;
  }

  /** Updates the target while following a moving group. */
  follow(place: THREE.Vector3): void {
    this.target.copy(place);
  }

  get position(): THREE.Vector3 {
    return this.pos;
  }

  update(ctx: FrameContext, daylight: number, night: number): void {
    const want = this.state !== 'hidden' && this.enabled ? 1 : 0;
    this.opacity += (want - this.opacity) * damp(2.2, ctx.realDt);
    // Glide towards the target at walking pace or faster.
    const d = this.pos.distanceTo(this.target);
    if (d > 0.01) {
      const step = Math.max(2.4, d * 0.8) * ctx.dt;
      if (d <= step) this.pos.copy(this.target);
      else this.pos.lerp(this.target, step / d);
    }
    const y = this.ground(this.pos.x, this.pos.z);
    this.object.position.set(this.pos.x, y, this.pos.z);
    this.uniforms.uOpacity.value = this.opacity;
    this.uniforms.uDay.value = daylight;
    const show = this.opacity > 0.01;
    this.glow.visible = show;
    this.halo.visible = show;
    this.halo.position.y = 0.08;
    this.hit.visible = show && this.opacity > 0.5;
    this.light.intensity = this.opacity * night * 14;
  }

  dispose(): void {
    for (const m of [this.glow, this.halo, this.hit]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.light.dispose();
    this.object.removeFromParent();
  }
}
