import * as THREE from 'three';
import { clamp01, damp, easeInOutSine } from '../../core/math';
import type { FrameContext, MessengerState } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { DEPARTURE_ROUTE, LOCATIONS, ROUTE_PASS_U, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

/** Seconds the light takes from the pass to Lot's door. */
export const APPROACH_SECONDS = 36;

const MOTES = 48;

/**
 * The messengers are represented ONLY as an abstract, diffuse light — never as
 * figures. The Quran does not describe their appearance; this treatment makes
 * no claim about it, their number, or their route (all reconstruction).
 */
export class Messengers {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly light: THREE.PointLight;
  private readonly glow: THREE.Mesh;
  private readonly motes: THREE.Points;
  private readonly hit: THREE.Mesh;
  private readonly glowUniforms: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number> };
  private readonly moteUniforms: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uScale: THREE.IUniform<number> };
  private _state: MessengerState = 'hidden';
  private t = 0;
  private intensity = 0;
  private readonly pos = new THREE.Vector3();
  private readonly courtyard = new THREE.Vector3();
  private readonly doorway = new THREE.Vector3();

  constructor(private readonly opts: { shared: SharedUniforms; grid: HeightGrid }) {
    this.object.name = 'Messengers';
    const g = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    this.courtyard.set(LOCATIONS.lotsHouse.x - 2.5, g(LOCATIONS.lotsHouse.x, LOCATIONS.lotsHouse.z) + 2.2, LOCATIONS.lotsHouse.z - 2.5);
    this.doorway.set(LOCATIONS.lotsDoor.x, g(LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z) + 2.0, LOCATIONS.lotsDoor.z + 1.5);

    this.glowUniforms = { uIntensity: { value: 0 }, uTime: opts.shared.uTime };
    const glowMat = new THREE.ShaderMaterial({
      name: 'MessengerGlow',
      uniforms: this.glowUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float s = length(modelMatrix[0].xyz);
          mv.xy += position.xy * s;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float core = exp(-r * r * 9.0);
          float halo = exp(-r * r * 2.2) * 0.45;
          float rays = (0.5 + 0.5 * sin(atan(p.y, p.x) * 7.0 + uTime * 0.4)) * exp(-r * 3.0) * 0.12;
          float a = (core + halo + rays) * uIntensity;
          if (a < 0.003) discard;
          vec3 col = mix(vec3(1.0, 0.86, 0.62), vec3(1.0, 0.98, 0.92), core);
          gl_FragColor = vec4(col * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
    this.glow.scale.setScalar(4.5);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 35;

    const mp = new Float32Array(MOTES * 3);
    const seeds = new Float32Array(MOTES);
    for (let i = 0; i < MOTES; i++) seeds[i] = i / MOTES;
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    mg.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.moteUniforms = { uIntensity: { value: 0 }, uTime: opts.shared.uTime, uScale: { value: 600 } };
    const moteMat = new THREE.ShaderMaterial({
      name: 'MessengerMotes',
      uniforms: this.moteUniforms,
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        varying float vA;
        void main() {
          float a = aSeed * 6.2831 * 7.0 + uTime * (0.25 + aSeed * 0.3);
          float r = 0.6 + fract(aSeed * 13.7) * 2.2;
          float y = sin(uTime * 0.5 + aSeed * 40.0) * 1.3;
          vec3 p = vec3(cos(a) * r, y, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uScale * 0.09 / -mv.z, 1.0, 24.0);
          vA = 0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 30.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.0, 0.5, d)) * vA * uIntensity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.92, 0.75) * a, a);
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

    // Invisible, generous target for picking.
    this.hit = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.userData.hotspot = 'messengers';

    this.light = new THREE.PointLight(0xfff0d8, 0, 45, 1.6);
    this.light.name = 'MessengerLight';
    this.object.add(this.glow, this.motes, this.hit, this.light);
    this.pickables.push(this.hit);
    this.setState('hidden');
  }

  get state(): MessengerState {
    return this._state;
  }

  setState(s: MessengerState): void {
    this._state = s;
    this.t = 0;
    if (s === 'atHouse') this.pos.copy(this.courtyard);
    if (s === 'reveal') this.pos.copy(this.doorway);
    if (s === 'approaching') this.placeOnRoute(0);
  }

  private placeOnRoute(t: number): void {
    const u = ROUTE_PASS_U * (1 - easeInOutSine(t));
    const p = pointOnPolyline(DEPARTURE_ROUTE, u);
    this.pos.set(p.x, sampleGrid(this.opts.grid, p.x, p.z) + 2.4, p.z);
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.pos);
  }

  /** Pixel scale for mote sizes (viewport height / (2 tan(fov/2))). */
  setViewportScale(scale: number): void {
    this.moteUniforms.uScale.value = scale;
  }

  update(ctx: FrameContext): void {
    let target: number;
    switch (this._state) {
      case 'approaching': {
        this.t += ctx.dt / APPROACH_SECONDS;
        if (this.t >= 1) {
          this._state = 'atHouse';
          this.t = 0;
        } else {
          this.placeOnRoute(this.t);
        }
        target = 0.9;
        if (this._state === 'atHouse') this.pos.lerp(this.courtyard, 1);
        break;
      }
      case 'atHouse':
        target = 0.55;
        break;
      case 'reveal':
        this.t += ctx.dt;
        target = 0.6 + 0.9 * clamp01(this.t / 2.5);
        break;
      default:
        target = 0;
    }
    this.intensity += (target - this.intensity) * damp(1.6, ctx.realDt);
    const pulse = ctx.reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(ctx.time * 1.4);
    const k = this.intensity * pulse;
    this.glowUniforms.uIntensity.value = k;
    this.moteUniforms.uIntensity.value = k;
    this.glow.position.copy(this.pos);
    this.motes.position.copy(this.pos);
    this.hit.position.copy(this.pos);
    this.light.position.copy(this.pos);
    this.light.intensity = k * 26;
    const vis = k > 0.01;
    this.glow.visible = vis;
    this.motes.visible = vis;
    this.hit.visible = vis;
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
