import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import type { FrameContext } from '../../core/types';
import type { P3 } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

const GLSL_NOISE3 = /* glsl */ `
  float thash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float tnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(thash(i + vec3(0, 0, 0)), thash(i + vec3(1, 0, 0)), f.x),
                   mix(thash(i + vec3(0, 1, 0)), thash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(thash(i + vec3(0, 0, 1)), thash(i + vec3(1, 0, 1)), f.x),
                   mix(thash(i + vec3(0, 1, 1)), thash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
`;

interface DissolveUniforms {
  uPresence: THREE.IUniform<number>;
  uEdge: THREE.IUniform<THREE.Color>;
  /** World position of the throne (the dissolve pattern is anchored to it). */
  uOrigin: THREE.IUniform<THREE.Vector3>;
}

/** Adds a soft, noisy dissolve with a faint glowing edge to a standard material. */
function dissolvable(m: THREE.MeshStandardMaterial, u: DissolveUniforms): THREE.MeshStandardMaterial {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uPresence = u.uPresence;
    shader.uniforms.uEdge = u.uEdge;
    shader.uniforms.uOrigin = u.uOrigin;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uOrigin;\nvarying vec3 vDissolvePos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDissolvePos = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrigin;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uPresence;\nuniform vec3 uEdge;\nvarying vec3 vDissolvePos;\n${GLSL_NOISE3}`)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float dn = tnoise(vDissolvePos * 5.0) * 0.55 + tnoise(vDissolvePos * 13.0) * 0.3 + (vDissolvePos.y / 3.4) * 0.15;
        if (dn > uPresence * 1.02) discard;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float edgeGlow = (1.0 - smoothstep(0.0, 0.07, uPresence * 1.02 - dn)) * step(uPresence, 0.999);
        totalEmissiveRadiance += uEdge * edgeGlow * 2.5;`,
      );
  };
  m.customProgramCacheKey = () => 'dissolve';
  return m;
}

export interface ThroneOptions {
  shared: SharedUniforms;
  gold: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  reflect: (m: THREE.MeshStandardMaterial) => void;
  anchor: P3;
  /** Yaw (radians); the throne is modelled facing +z. */
  yaw: number;
}

const CRIMSON = new THREE.Color(0x8e1f22);
const INDIGO = new THREE.Color(0x26306a);
const RUBY = new THREE.Color(0xd0283a);
const EMERALD = new THREE.Color(0x1f9a64);

/**
 * The Queen's throne — "hers is a mighty throne" (27:23). Its form, gilding,
 * cushions and gems are invented. Two instances exist (Sheba and Solomon's
 * court); the transfer (27:40) fades one out and the other in with a soft
 * light. The effect only marks that something happened: the Quran does not
 * describe how the throne was brought. `disguise` alters its appearance
 * (27:41) — the actual changes are not described either.
 */
export class Throne {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly body = new THREE.Group();
  private readonly uniforms: DissolveUniforms = { uPresence: { value: 1 }, uEdge: { value: new THREE.Color(0xffd9a0) }, uOrigin: { value: new THREE.Vector3() } };
  private readonly mats: THREE.MeshStandardMaterial[] = [];
  private readonly clothMat: THREE.MeshStandardMaterial;
  private readonly gemMat: THREE.MeshStandardMaterial;
  private readonly crest: THREE.Object3D;
  private readonly rosette: THREE.Object3D;
  private readonly pillar: THREE.Mesh;
  private readonly pillarU = { uIntensity: { value: 0 }, uTime: { value: 0 } };
  private readonly sparks: THREE.Points;
  private readonly sparkU = { uIntensity: { value: 0 }, uTime: { value: 0 }, uScale: { value: 400 } };
  /** 0 absent .. 1 present. */
  private presence = 1;
  private disguise = 0;
  private disguiseTarget = 0;
  private anim: { kind: 'vanish' | 'appear'; t: number; duration: number } | null = null;
  private reducedMotion = false;

  constructor(opts: ThroneOptions) {
    this.object.name = 'QueensThrone';
    this.object.position.set(opts.anchor.x, opts.anchor.y, opts.anchor.z);
    this.object.rotation.y = opts.yaw;
    this.uniforms.uOrigin.value.set(opts.anchor.x, opts.anchor.y, opts.anchor.z);
    const gold = dissolvable(opts.gold.clone(), this.uniforms);
    gold.vertexColors = false;
    opts.reflect(gold);
    const stone = dissolvable(opts.stone.clone(), this.uniforms);
    this.clothMat = dissolvable(new THREE.MeshStandardMaterial({ color: CRIMSON, roughness: 0.92 }), this.uniforms);
    this.gemMat = dissolvable(new THREE.MeshStandardMaterial({ color: RUBY, emissive: RUBY, emissiveIntensity: 0.25, roughness: 0.2, metalness: 0.1 }), this.uniforms);
    this.mats.push(gold, stone, this.clothMat, this.gemMat);

    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): THREE.Mesh => {
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.body.add(mesh);
      return mesh;
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    // Plinth and footstool.
    add(box(2.7, 0.35, 2.3), stone, 0, 0.175, 0.2);
    add(box(2.82, 0.08, 2.42), gold, 0, 0.36, 0.2);
    add(box(1.3, 0.24, 0.55), gold, 0, 0.52, 0.86);
    add(box(1.1, 0.06, 0.45), this.clothMat, 0, 0.67, 0.86);
    // Seat block with a gilded front and gems.
    add(box(1.6, 0.62, 1.1), gold, 0, 0.71, 0.05);
    add(box(1.42, 0.16, 0.96), this.clothMat, 0, 1.1, 0.08);
    const gem = new THREE.SphereGeometry(0.05, 10, 8);
    for (let k = -2; k <= 2; k++) add(gem, this.gemMat, k * 0.26, 0.72, 0.61);
    // Tall back with a rounded crest, inset panel and a frame of gems.
    add(box(1.62, 2.1, 0.2), gold, 0, 2.15, -0.42);
    const crestShape = new THREE.CylinderGeometry(0.81, 0.81, 0.2, 32, 1, false, -Math.PI / 2, Math.PI);
    add(crestShape, gold, 0, 3.2, -0.42, -Math.PI / 2, 0, 0);
    add(box(1.2, 1.6, 0.06), this.clothMat, 0, 2.05, -0.3);
    for (let k = 0; k < 7; k++) {
      add(gem, this.gemMat, -0.7, 1.35 + k * 0.28, -0.3);
      add(gem, this.gemMat, 0.7, 1.35 + k * 0.28, -0.3);
    }
    // The crest emblem (a disc) and, after the disguise, a rosette in its place.
    this.crest = add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 28), gold, 0, 3.22, -0.3, Math.PI / 2, 0, 0);
    const ros = new THREE.Group();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), this.gemMat);
      petal.scale.set(1, 1.9, 0.5);
      petal.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
      petal.rotation.z = a - Math.PI / 2;
      ros.add(petal);
    }
    ros.position.set(0, 3.22, -0.28);
    ros.scale.setScalar(0.001);
    this.body.add(ros);
    this.rosette = ros;
    // Arms with gilded finials and side panels.
    for (const s of [-1, 1]) {
      add(box(0.16, 0.12, 1.0), gold, s * 0.74, 1.62, 0.1);
      add(new THREE.CylinderGeometry(0.06, 0.07, 0.6, 10), gold, s * 0.74, 1.3, 0.52);
      add(new THREE.SphereGeometry(0.1, 12, 10), gold, s * 0.74, 1.72, 0.6);
      add(box(0.08, 0.5, 0.9), this.clothMat, s * 0.74, 1.3, 0.05);
      add(gem, this.gemMat, s * 0.79, 1.3, 0.3);
    }
    this.body.traverse((o) => {
      o.userData.hotspot = 'throne';
    });
    this.object.add(this.body);
    this.pickables.push(this.body);

    // Soft column of light (the transfer marker) and slow sparkles.
    const pillarMat = new THREE.ShaderMaterial({
      uniforms: this.pillarU,
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vView;
        varying float vY;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vView = normalize(cameraPosition - wp.xyz);
          vY = uv.y;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uTime;
        varying vec3 vN;
        varying vec3 vView;
        varying float vY;
        void main() {
          float facing = abs(dot(normalize(vN), normalize(vView)));
          float soft = pow(facing, 1.6);
          float fade = smoothstep(0.0, 0.15, vY) * (1.0 - smoothstep(0.55, 1.0, vY));
          float shimmer = 0.85 + 0.15 * sin(vY * 30.0 - uTime * 3.0);
          float a = soft * fade * shimmer * uIntensity * 0.55;
          gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 7, 32, 1, true), pillarMat);
    this.pillar.position.y = 3.3;
    this.pillar.visible = false;
    this.pillar.renderOrder = 20;
    this.object.add(this.pillar);

    const n = 140;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.3 + Math.random() * 1.6;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 4;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seed[i] = Math.random();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const sm = new THREE.ShaderMaterial({
      uniforms: this.sparkU,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uScale;
        attribute float aSeed;
        varying float vA;
        void main() {
          vec3 p = position;
          float t = uTime * (0.25 + aSeed * 0.35) + aSeed * 10.0;
          p.y = mod(p.y + t, 4.2);
          float a = t * 0.6 + aSeed * 6.28;
          p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (0.05 + aSeed * 0.05) * uScale / -mv.z;
          vA = sin(p.y / 4.2 * 3.14159);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.1, 0.5, d)) * vA * uIntensity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.sparks = new THREE.Points(sg, sm);
    this.sparks.frustumCulled = false;
    this.sparks.visible = false;
    this.sparks.renderOrder = 21;
    this.object.add(this.sparks);
    this.apply();
  }

  get isPresent(): boolean {
    return this.presence > 0.5;
  }

  /** Viewport scale for particle sizes (pixels per unit at distance 1). */
  setViewportScale(s: number): void {
    this.sparkU.uScale.value = s;
  }

  setPresent(on: boolean): void {
    this.anim = null;
    this.presence = on ? 1 : 0;
    this.pillarU.uIntensity.value = 0;
    this.sparkU.uIntensity.value = 0;
    this.apply();
  }

  setDisguised(on: boolean, instant = true): void {
    this.disguiseTarget = on ? 1 : 0;
    if (instant) this.disguise = this.disguiseTarget;
    this.apply();
  }

  /** The throne fades away in a soft light. */
  vanish(reducedMotion: boolean): void {
    this.reducedMotion = reducedMotion;
    this.presence = 1;
    this.anim = { kind: 'vanish', t: 0, duration: reducedMotion ? 1.4 : 2.6 };
  }

  /** The throne appears ("set in his presence", 27:40) in a soft light. */
  appear(reducedMotion: boolean): void {
    this.reducedMotion = reducedMotion;
    this.presence = 0;
    this.anim = { kind: 'appear', t: 0, duration: reducedMotion ? 1.4 : 2.8 };
  }

  get animating(): boolean {
    return this.anim !== null;
  }

  update(ctx: FrameContext): void {
    this.pillarU.uTime.value = ctx.time;
    this.sparkU.uTime.value = ctx.time;
    if (this.anim) {
      const a = this.anim;
      a.t += ctx.dt;
      const u = clamp01(a.t / a.duration);
      let glow: number;
      if (a.kind === 'vanish') {
        this.presence = 1 - smoothstep(0.12, 0.62, u);
        glow = smoothstep(0, 0.15, u) * (1 - smoothstep(0.55, 1, u));
      } else {
        this.presence = smoothstep(0.22, 0.72, u);
        glow = smoothstep(0, 0.2, u) * (1 - smoothstep(0.6, 1, u));
      }
      this.pillarU.uIntensity.value = glow;
      this.sparkU.uIntensity.value = this.reducedMotion ? 0 : glow;
      if (u >= 1) {
        this.presence = a.kind === 'vanish' ? 0 : 1;
        this.anim = null;
        this.pillarU.uIntensity.value = 0;
        this.sparkU.uIntensity.value = 0;
      }
    }
    if (this.disguise !== this.disguiseTarget) {
      const step = ctx.dt / 3;
      this.disguise = this.disguiseTarget > this.disguise ? Math.min(this.disguiseTarget, this.disguise + step) : Math.max(this.disguiseTarget, this.disguise - step);
    }
    this.apply();
  }

  private apply(): void {
    this.uniforms.uPresence.value = this.presence;
    this.body.visible = this.presence > 0.002;
    const solid = this.presence >= 0.999;
    this.body.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = solid;
    });
    this.pillar.visible = this.pillarU.uIntensity.value > 0.002;
    this.sparks.visible = this.sparkU.uIntensity.value > 0.002;
    const d = smoothstep(0, 1, this.disguise);
    this.clothMat.color.copy(CRIMSON).lerp(INDIGO, d);
    this.gemMat.color.copy(RUBY).lerp(EMERALD, d);
    this.gemMat.emissive.copy(this.gemMat.color);
    this.crest.scale.setScalar(Math.max(0.001, 1 - d));
    this.rosette.scale.setScalar(Math.max(0.001, d));
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });
    for (const m of this.mats) m.dispose();
    (this.pillar.material as THREE.Material).dispose();
    (this.sparks.material as THREE.Material).dispose();
    this.object.removeFromParent();
  }
}
