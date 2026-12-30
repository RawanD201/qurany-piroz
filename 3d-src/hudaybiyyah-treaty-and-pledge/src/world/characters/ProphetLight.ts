import * as THREE from 'three';
import { damp } from '../../core/math';
import type { FrameContext, ProphetState } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { type Column, type ColumnPose } from './column';

const MOTES = 28;
/** Rank (metres behind the head of the column) at which the light travels. */
const COLUMN_RANK = 9;

/**
 * The Prophet ﷺ is NOT depicted. This soft, abstract light only marks where
 * the reports place him in a scene — never a figure, a face or a silhouette.
 * It is a respectful artistic convention: it does not mean that he emitted
 * light, and the Quran does not describe him in this way.
 */
export class ProphetLight {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly light: THREE.PointLight;
  private readonly glow: THREE.Mesh;
  private readonly motes: THREE.Points;
  private readonly hit: THREE.Mesh;
  private readonly glowUniforms: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number> };
  private readonly moteUniforms: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number>; uScale: THREE.IUniform<number> };
  private _state: ProphetState = 'hidden';
  private intensity = 0;
  /** 0..1 fade used when the light moves between distant places. */
  private presence = 0;
  private jumping = false;
  private readonly pos = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly pose: ColumnPose = { x: 0, z: 0, heading: 0, moving: false };

  constructor(private readonly opts: { shared: SharedUniforms; grid: HeightGrid; column: Column }) {
    this.object.name = 'ProphetLight';
    this.glowUniforms = { uIntensity: { value: 0 }, uTime: opts.shared.uTime };
    const glowMat = new THREE.ShaderMaterial({
      name: 'ProphetLightGlow',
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
          // A round, soft glow: deliberately without any human outline.
          float core = exp(-r * r * 10.0);
          float halo = exp(-r * r * 2.6) * 0.4;
          float a = (core + halo) * uIntensity;
          if (a < 0.003) discard;
          vec3 col = mix(vec3(1.0, 0.9, 0.7), vec3(1.0, 0.98, 0.93), core);
          gl_FragColor = vec4(col * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
    this.glow.scale.setScalar(2.6);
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
      name: 'ProphetLightMotes',
      uniforms: this.moteUniforms,
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        varying float vA;
        void main() {
          float a = aSeed * 6.2831 * 5.0 + uTime * (0.18 + aSeed * 0.2);
          float r = 0.5 + fract(aSeed * 13.7) * 1.4;
          float y = sin(uTime * 0.4 + aSeed * 40.0) * 0.8;
          vec3 p = vec3(cos(a) * r, y, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uScale * 0.06 / -mv.z, 1.0, 18.0);
          vA = 0.5 + 0.5 * sin(uTime * 1.6 + aSeed * 30.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.0, 0.5, d)) * vA * uIntensity * 0.7;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * a, a);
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
    this.hit = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.userData.hotspot = 'prophet';

    this.light = new THREE.PointLight(0xfff0d8, 0, 26, 1.8);
    this.light.name = 'ProphetLightPoint';
    this.object.add(this.glow, this.motes, this.hit, this.light);
    this.pickables.push(this.hit);
  }

  get state(): ProphetState {
    return this._state;
  }

  setState(s: ProphetState, instant = false): void {
    const prev = this._state;
    this._state = s;
    this.resolveTarget();
    if (instant || prev === 'hidden') {
      this.pos.copy(this.target);
      this.jumping = false;
    } else if (this.pos.distanceTo(this.target) > 45) {
      // Distant places: fade out, move, fade in.
      this.jumping = true;
    }
  }

  private resolveTarget(): void {
    const g = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    const at = (x: number, z: number, h: number) => this.target.set(x, g(x, z) + h, z);
    const t = LOCATIONS.tree;
    const toCamp = Math.hypot(t.x, t.z);
    switch (this._state) {
      case 'camp':
        at(LOCATIONS.campCentre.x, LOCATIONS.campCentre.z, 1.5);
        break;
      case 'tree':
        // Seated beneath the tree, on the side facing the gathering (Muslim 1856).
        at(t.x - (t.x / toCamp) * 1.1, t.z - (t.z / toCamp) * 1.1, 1.2);
        break;
      case 'meeting':
        at(LOCATIONS.meeting.x - 1.6, LOCATIONS.meeting.z, 1.2);
        break;
      case 'hady':
        at(LOCATIONS.hady.x + 12, LOCATIONS.hady.z + 9, 1.5);
        break;
      case 'caravan':
      case 'departing':
      case 'nextYear': {
        this.opts.column.pose(COLUMN_RANK, 0, this.pose);
        at(this.pose.x, this.pose.z, 2.7);
        break;
      }
      default:
        break;
    }
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.pos);
  }

  /** Whether a body of radius `r` there would come too close to the place that the light marks; on the way it travels with everyone. */
  marks(x: number, z: number, r: number): boolean {
    if (this._state === 'hidden' || this._state === 'caravan' || this._state === 'departing' || this._state === 'nextYear') return false;
    return Math.hypot(x - this.target.x, z - this.target.z) < 0.5 + r;
  }

  /** Pixel scale for mote sizes (viewport height / (2 tan(fov/2))). */
  setViewportScale(scale: number): void {
    this.moteUniforms.uScale.value = scale;
  }

  update(ctx: FrameContext): void {
    const onColumn = this._state === 'caravan' || this._state === 'departing' || this._state === 'nextYear';
    if (onColumn) this.resolveTarget();
    const visible = this._state !== 'hidden';
    if (this.jumping) {
      this.presence += (0 - this.presence) * damp(3, ctx.realDt);
      if (this.presence < 0.03) {
        this.pos.copy(this.target);
        this.jumping = false;
      }
    } else {
      this.presence += ((visible ? 1 : 0) - this.presence) * damp(1.5, ctx.realDt);
      if (onColumn) this.pos.copy(this.target);
      else this.pos.lerp(this.target, damp(0.9, ctx.dt));
    }
    this.intensity = this.presence * 0.55;
    const pulse = ctx.reducedMotion ? 1 : 0.94 + 0.06 * Math.sin(ctx.time * 1.1);
    const k = this.intensity * pulse;
    this.glowUniforms.uIntensity.value = k;
    this.moteUniforms.uIntensity.value = k;
    for (const o of [this.glow, this.motes, this.hit, this.light]) o.position.copy(this.pos);
    this.light.intensity = k * 14;
    const show = k > 0.01;
    this.glow.visible = show;
    this.motes.visible = show;
    this.hit.visible = show;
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
