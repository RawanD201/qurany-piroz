import * as THREE from 'three';
import { clamp01, damp, easeInOutCubic, lerp, smooth01, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { Bodies, Shape } from '../../controls/solid/bodies';
import type { DonkeyState, FrameContext, WorldSystem } from '../../core/types';
import { DONKEY_TETHER_YAW, LOCATIONS, REMAINS_SPREAD } from '../layout';

/**
 * His donkey ("Look at thine ass!", 2:259) — an original procedural model
 * with a simple rig: walking, grazing, ear flicks and tail swish.
 *
 * The restoration ("look at the bones, how We adjust them and then cover
 * them with flesh!") is shown symbolically and without anatomical detail: a
 * few smooth, pale fragments rise from the sand and come together into the
 * animal's outline, then its form fills in from a soft, warm light. How it
 * happened is not described in the Quran; this is a visual reconstruction.
 */

const COAT = new THREE.Color(0x8a7f72);
const PALE = new THREE.Color(0xd9d1c3);
const DARK = new THREE.Color(0x3a322c);
const BLANKET = new THREE.Color(0x7a3a2a);
const BASKET = new THREE.Color(0x9a7a4c);
const BONE = new THREE.Color(0xe6dcc6);

/** Seconds of the restoration sequence (then the state becomes 'restored'). */
export const RESTORE_SECONDS = 17;
/** Seconds the donkey's form takes to fade during the hundred years. */
export const FADE_SECONDS = 6;

/** Room it takes up, from the tail to the lowered head, with its panniers. */
const SHAPE: Shape = [[-0.45, 0.34], [0, 0.4], [0.42, 0.34], [0.85, 0.24]];

interface Leg {
  hip: THREE.Group;
  knee: THREE.Group;
  front: boolean;
  phase: number;
}

interface Piece {
  /** Index in the instanced mesh. */
  i: number;
  /** Standing pose: centre, orientation, scale. */
  standPos: THREE.Vector3;
  standQuat: THREE.Quaternion;
  scale: THREE.Vector3;
  /** Lying in the sand. */
  groundPos: THREE.Vector3;
  groundQuat: THREE.Quaternion;
  /** 0..1 order of assembly. */
  order: number;
}

const DISSOLVE_PARS = /* glsl */ `
uniform float uReveal;
uniform vec3 uEdgeColor;
uniform float uEdgeGlow;
uniform vec3 uRoot;
varying vec3 vRP;
float dh(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float dnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dh(i + vec3(0, 0, 0)), dh(i + vec3(1, 0, 0)), f.x), mix(dh(i + vec3(0, 1, 0)), dh(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(dh(i + vec3(0, 0, 1)), dh(i + vec3(1, 0, 1)), f.x), mix(dh(i + vec3(0, 1, 1)), dh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float revealField() {
  // Fills in from the core of the body outwards, broken up by noise.
  float n = dnoise(vRP * 7.0) * 0.55 + dnoise(vRP * 19.0) * 0.25;
  float core = length((vRP - vec3(0.0, 0.95, 0.05)) * vec3(1.6, 1.3, 0.9));
  return n + core * 0.32;
}
`;

export class Donkey implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly neck = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly ears: THREE.Group[] = [];
  private readonly tail = new THREE.Group();
  private readonly tack = new THREE.Group();
  private readonly legs: Leg[] = [];
  private readonly materials: THREE.MeshStandardMaterial[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly uniforms = {
    uReveal: { value: 1 },
    uEdgeColor: { value: new THREE.Color(1.0, 0.78, 0.45) },
    uEdgeGlow: { value: 0 },
    uRoot: { value: new THREE.Vector3() },
  };
  private readonly bones: THREE.InstancedMesh;
  private readonly boneMat: THREE.MeshStandardMaterial;
  private readonly pieces: Piece[] = [];
  private readonly glow: THREE.PointLight;
  private readonly sparks: THREE.Points;
  private readonly sparkMat: THREE.ShaderMaterial;
  private readonly sparkSeeds: Float32Array;
  private readonly rope: THREE.Line;
  private readonly ropePts: Float32Array;
  private st: DonkeyState = 'hidden';
  private stTime = 0;
  private walk = 0;
  private walkPhase = 0;
  private heading = DONKEY_TETHER_YAW;
  private graze = 0;
  private grazeTimer = 3;
  private earTimer = 1;
  private earFlick = 0;
  private earSide = 0;
  private reveal = 1;
  private readonly trail: Array<{ x: number; z: number }> = [];
  private readonly groundAt: (x: number, z: number) => number;
  private readonly m4 = new THREE.Matrix4();
  private readonly tmpQ = new THREE.Quaternion();
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpS = new THREE.Vector3();
  /** Where the lead rope is tied (the traveller's hand or the tree); null hides it. */
  ropeTarget: THREE.Vector3 | null = null;
  /** Leader position while arriving (the traveller), set by the App. */
  leader: { x: number; z: number; walking: boolean } | null = null;
  /** Called when the restoration completes. */
  onRestored: (() => void) | null = null;

  constructor(opts: { groundAt: (x: number, z: number) => number }) {
    this.object.name = 'Donkey';
    this.groundAt = opts.groundAt;
    const coat = this.mat(COAT);
    const pale = this.mat(PALE);
    const dark = this.mat(DARK);
    const blanket = this.mat(BLANKET);
    const basket = this.mat(BASKET);

    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => {
      this.geometries.push(g);
      const me = new THREE.Mesh(g, m);
      me.castShadow = true;
      me.receiveShadow = true;
      me.userData.hotspot = 'donkey';
      this.pickables.push(me);
      parent.add(me);
      return me;
    };
    const ell = (rx: number, ry: number, rz: number, x: number, y: number, z: number, seg = 14) => {
      const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75));
      g.scale(rx, ry, rz);
      g.translate(x, y, z);
      return g;
    };
    const seg = (len: number, r0: number, r1: number, sides = 8) => {
      const g = new THREE.CylinderGeometry(r1, r0, len, sides, 1);
      g.translate(0, -len / 2, 0);
      return g;
    };

    // Body (forward is +z).
    this.root.add(this.body);
    this.body.position.y = 0.92;
    add(this.body, ell(0.24, 0.26, 0.5, 0, 0, -0.02), coat);
    add(this.body, ell(0.22, 0.25, 0.26, 0, 0.02, 0.32), coat);
    add(this.body, ell(0.23, 0.25, 0.27, 0, 0.04, -0.36), coat);
    add(this.body, ell(0.18, 0.15, 0.38, 0, -0.12, 0), pale);
    // Neck, mane and head.
    this.neck.position.set(0, 0.12, 0.44);
    this.neck.rotation.x = 0.72;
    this.body.add(this.neck);
    const neckGeo = new THREE.CylinderGeometry(0.085, 0.14, 0.52, 10, 1);
    neckGeo.translate(0, 0.26, 0);
    add(this.neck, neckGeo, coat);
    const mane = new THREE.BoxGeometry(0.035, 0.5, 0.07);
    mane.translate(0, 0.27, -0.1);
    add(this.neck, mane, dark);
    this.head.position.set(0, 0.5, 0);
    this.neck.add(this.head);
    add(this.head, ell(0.095, 0.115, 0.24, 0, 0.01, 0.15), coat);
    add(this.head, ell(0.08, 0.085, 0.1, 0, -0.02, 0.36), pale);
    for (const side of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(0.05 * side, 0.1, 0.02);
      ear.rotation.set(-0.35, 0, -0.32 * side);
      const earGeo = new THREE.ConeGeometry(0.045, 0.27, 6);
      earGeo.scale(1, 1, 0.55);
      earGeo.translate(0, 0.135, 0);
      add(ear, earGeo, coat);
      const tip = new THREE.ConeGeometry(0.03, 0.07, 6);
      tip.translate(0, 0.25, 0);
      add(ear, tip, dark);
      this.head.add(ear);
      this.ears.push(ear);
    }
    // Legs.
    const legSpec: Array<[number, number, boolean, number]> = [
      [-0.13, 0.36, true, 0.25],
      [0.13, 0.36, true, 0.75],
      [-0.13, -0.38, false, 0.0],
      [0.13, -0.38, false, 0.5],
    ];
    for (const [x, z, front, phase] of legSpec) {
      const hip = new THREE.Group();
      hip.position.set(x, -0.08, z);
      add(hip, seg(0.42, 0.075, 0.05), coat);
      const knee = new THREE.Group();
      knee.position.set(0, -0.42, 0);
      hip.add(knee);
      add(knee, seg(0.4, 0.042, 0.036), pale);
      const hoof = new THREE.CylinderGeometry(0.043, 0.05, 0.07, 8);
      hoof.translate(0, -0.42, 0.005);
      add(knee, hoof, dark);
      this.body.add(hip);
      this.legs.push({ hip, knee, front, phase });
    }
    // Tail.
    this.tail.position.set(0, 0.12, -0.6);
    this.tail.rotation.x = 0.35;
    this.body.add(this.tail);
    add(this.tail, seg(0.42, 0.028, 0.02, 6), coat);
    const tuft = new THREE.SphereGeometry(0.05, 6, 5);
    tuft.scale(0.8, 1.6, 0.8);
    tuft.translate(0, -0.46, 0);
    add(this.tail, tuft, dark);
    // Blanket and panniers (the tack: it does not survive the hundred years).
    this.body.add(this.tack);
    const blanketGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.56, 14, 1, true, -Math.PI / 2, Math.PI);
    blanketGeo.rotateZ(Math.PI / 2);
    blanketGeo.rotateY(Math.PI / 2);
    blanketGeo.scale(1, 1.05, 1);
    blanketGeo.translate(0, 0.0, -0.04);
    add(this.tack, blanketGeo, blanket);
    for (const side of [-1, 1]) add(this.tack, new THREE.BoxGeometry(0.13, 0.28, 0.34).translate(0.29 * side, -0.06, -0.04), basket);
    this.root.rotation.y = this.heading;
    this.object.add(this.root);

    // The pale fragments ("the bones"), instanced: abstract smooth rods, no anatomy.
    const capsule = new THREE.CapsuleGeometry(0.5, 1, 4, 8);
    this.geometries.push(capsule);
    this.boneMat = new THREE.MeshStandardMaterial({ color: BONE, roughness: 0.75, metalness: 0, emissive: new THREE.Color(0xffc070), emissiveIntensity: 0 });
    this.boneMat.alphaHash = true;
    this.bones = new THREE.InstancedMesh(capsule, this.boneMat, 16);
    this.bones.name = 'Remains';
    this.bones.castShadow = true;
    this.bones.receiveShadow = true;
    this.bones.frustumCulled = false;
    this.bones.userData.hotspot = 'bones';
    this.bones.visible = false;
    this.object.add(this.bones);

    // A soft, warm light and drifting motes during the restoration.
    this.glow = new THREE.PointLight(0xffc27a, 0, 9, 1.6);
    this.glow.name = 'RestorationGlow';
    this.object.add(this.glow);
    const nSparks = 70;
    this.sparkSeeds = new Float32Array(nSparks * 4);
    const rng = createRng(77);
    for (let i = 0; i < nSparks * 4; i++) this.sparkSeeds[i] = rng();
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nSparks * 3), 3));
    sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(this.sparkSeeds, 4));
    this.geometries.push(sparkGeo);
    this.sparkMat = new THREE.ShaderMaterial({
      name: 'RestorationMotes',
      uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uScale: { value: 600 } },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uAmount;
        uniform float uScale;
        varying float vA;
        void main() {
          float t = fract(aSeed.x + uTime * (0.08 + aSeed.y * 0.08));
          float a = aSeed.z * 6.2831 + uTime * 0.3 * (aSeed.w - 0.5);
          float r = 0.25 + 0.9 * aSeed.y * (1.0 - t * 0.6);
          vec3 p = position + vec3(cos(a) * r, 0.1 + t * 1.9, sin(a) * r * 1.4);
          vA = uAmount * sin(t * 3.14159) * (0.4 + 0.6 * aSeed.w);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uScale * (0.025 + 0.02 * aSeed.x) / -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.1, 0.5, d)) * vA;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.sparks = new THREE.Points(sparkGeo, this.sparkMat);
    this.sparks.frustumCulled = false;
    this.sparks.visible = false;
    this.object.add(this.sparks);

    // Lead rope.
    this.ropePts = new Float32Array(9 * 3);
    const ropeGeo = new THREE.BufferGeometry();
    ropeGeo.setAttribute('position', new THREE.BufferAttribute(this.ropePts, 3));
    this.geometries.push(ropeGeo);
    const ropeMat = new THREE.LineBasicMaterial({ color: 0x3a2a1a });
    this.rope = new THREE.Line(ropeGeo, ropeMat);
    this.rope.frustumCulled = false;
    this.object.add(this.rope);

    this.buildPieces();
    this.setState('hidden', true);
  }

  private mat(color: THREE.Color, dissolve = true): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
    if (dissolve) {
      const u = this.uniforms;
      m.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, u);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uRoot;\nvarying vec3 vRP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRP = (modelMatrix * vec4(transformed, 1.0)).xyz - uRoot;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\n${DISSOLVE_PARS}`)
          .replace(
            '#include <clipping_planes_fragment>',
            `#include <clipping_planes_fragment>
            float rv = revealField();
            float thr = uReveal * 1.3 - 0.1;
            if (rv > thr) discard;
            float rEdge = 1.0 - smoothstep(0.0, 0.06, thr - rv);`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            totalEmissiveRadiance += uEdgeColor * rEdge * uEdgeGlow * step(uReveal, 0.999);`,
          );
      };
      m.customProgramCacheKey = () => 'donkey-dissolve';
    }
    this.materials.push(m);
    return m;
  }

  /** Lays out the fragments: their places in the standing animal and where they lie in the sand. */
  private buildPieces(): void {
    // Pose the rig standing at the tether point to read joint positions.
    const L = LOCATIONS.donkey;
    this.root.position.set(L.x, this.groundAt(L.x, L.z), L.z);
    this.root.rotation.y = DONKEY_TETHER_YAW;
    this.neck.rotation.x = 0.72;
    this.head.rotation.x = 0;
    for (const leg of this.legs) {
      leg.hip.rotation.x = 0;
      leg.knee.rotation.x = 0;
    }
    this.root.updateMatrixWorld(true);
    const wp = (o: THREE.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z));
    const rods: Array<{ a: THREE.Vector3; b: THREE.Vector3; r: number; order: number }> = [];
    rods.push({ a: wp(this.body, 0, 0.1, 0.36), b: wp(this.body, 0, 0.12, -0.42), r: 0.055, order: 0 });
    for (const leg of this.legs) {
      rods.push({ a: wp(leg.hip), b: wp(leg.knee), r: 0.04, order: 0.25 + (leg.front ? 0 : 0.05) });
      rods.push({ a: wp(leg.knee), b: wp(leg.knee, 0, -0.4, 0), r: 0.032, order: 0.4 + (leg.front ? 0 : 0.05) });
    }
    rods.push({ a: wp(this.neck, 0, 0.02, 0), b: wp(this.neck, 0, 0.48, 0), r: 0.045, order: 0.6 });
    rods.push({ a: wp(this.head, 0, 0.02, 0.0), b: wp(this.head, 0, -0.02, 0.36), r: 0.07, order: 0.75 });
    rods.push({ a: wp(this.body, -0.12, 0.08, 0.3), b: wp(this.body, -0.12, -0.12, 0.22), r: 0.045, order: 0.15 });
    rods.push({ a: wp(this.body, 0.12, 0.08, 0.3), b: wp(this.body, 0.12, -0.12, 0.22), r: 0.045, order: 0.15 });
    rods.push({ a: wp(this.body, -0.11, 0.12, -0.32), b: wp(this.body, 0.11, 0.12, -0.32), r: 0.05, order: 0.1 });
    rods.push({ a: wp(this.tail, 0, 0, 0), b: wp(this.tail, 0, -0.3, 0), r: 0.02, order: 0.85 });
    const rng = createRng(259);
    const up = new THREE.Vector3(0, 1, 0);
    rods.forEach((r, i) => {
      const mid = r.a.clone().add(r.b).multiplyScalar(0.5);
      const dir = r.b.clone().sub(r.a);
      const len = dir.length();
      dir.normalize();
      const standQuat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      const scale = new THREE.Vector3(r.r * 2, Math.max(0.05, len - r.r * 2) + r.r * 2, r.r * 2).multiply(new THREE.Vector3(1, 0.5, 1));
      // In the sand: scattered around where the animal stood, lying flat and half buried.
      const a = rng() * Math.PI * 2;
      const d = Math.sqrt(rng()) * REMAINS_SPREAD;
      const gx = L.x + Math.cos(a) * d;
      const gz = L.z + Math.sin(a) * d;
      const groundPos = new THREE.Vector3(gx, this.groundAt(gx, gz) + r.r * 0.35, gz);
      const lieDir = new THREE.Vector3(Math.cos(rng() * 6.28), 0.05, Math.sin(rng() * 6.28)).normalize();
      const groundQuat = new THREE.Quaternion().setFromUnitVectors(up, lieDir);
      this.pieces.push({ i, standPos: mid, standQuat, scale, groundPos, groundQuat, order: r.order });
    });
    this.bones.count = this.pieces.length;
  }

  /** Enters it among those who are there, unless only its remains lie in the sand. */
  enter(bodies: Bodies): void {
    if (this.st === 'hidden' || this.st === 'remains') return;
    const { x, y, z } = this.root.position;
    bodies.add(this, x, z, this.heading, SHAPE, 1, y + 1.75);
  }

  get state(): DonkeyState {
    return this.st;
  }

  /** 0..1 walking intensity (hooves). */
  get walkAmount(): number {
    return this.walk;
  }

  get position(): THREE.Vector3 {
    return this.root.position;
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    if (this.st === 'remains' || this.st === 'hidden') {
      const L = LOCATIONS.donkey;
      return out.set(L.x, this.groundAt(L.x, L.z) + 0.4, L.z);
    }
    return out.copy(this.root.position).add(this.tmpV.set(0, 0.95, 0));
  }

  /** Places the donkey (e.g. a few steps behind the man on the road) and starts its trail there. */
  placeAt(x: number, z: number, yaw: number): void {
    this.root.position.set(x, this.groundAt(x, z), z);
    this.heading = yaw;
    this.root.rotation.y = yaw;
    this.trail.length = 0;
    this.trail.push({ x, z });
  }

  setState(s: DonkeyState, instant = false): void {
    this.st = s;
    this.stTime = 0;
    const L = LOCATIONS.donkey;
    const atTether = () => {
      this.root.position.set(L.x, this.groundAt(L.x, L.z), L.z);
      this.heading = DONKEY_TETHER_YAW;
    };
    switch (s) {
      case 'hidden':
        this.reveal = 0;
        break;
      case 'arriving':
        this.trail.length = 0;
        this.reveal = 1;
        this.tack.visible = true;
        break;
      case 'tethered':
        this.reveal = 1;
        this.tack.visible = true;
        if (instant) atTether();
        break;
      case 'fading':
        atTether();
        this.reveal = 1;
        this.tack.visible = true;
        if (instant) this.setState('remains', true);
        return;
      case 'remains':
        atTether();
        this.reveal = 0;
        break;
      case 'restoring':
        atTether();
        this.reveal = 0;
        this.tack.visible = false;
        if (instant) this.setState('restored', true);
        return;
      case 'restored':
        atTether();
        this.reveal = 1;
        this.tack.visible = false;
        break;
    }
    this.root.rotation.y = this.heading;
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    this.stTime += dt;
    let walking = 0;
    const L = LOCATIONS.donkey;
    this.glow.intensity = 0;
    this.sparks.visible = false;
    this.uniforms.uEdgeGlow.value = 0;
    this.boneMat.emissiveIntensity = 0;
    switch (this.st) {
      case 'arriving': {
        // Follow the traveller along the road, about 2.4 m behind.
        if (this.leader) {
          const last = this.trail[this.trail.length - 1];
          if (!last || Math.hypot(last.x - this.leader.x, last.z - this.leader.z) > 0.25) this.trail.push({ x: this.leader.x, z: this.leader.z });
          if (this.trail.length > 400) this.trail.shift();
          const target = this.trailBehind(2.4);
          if (target) {
            const p = this.root.position;
            const dx = target.x - p.x;
            const dz = target.z - p.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.02) {
              const step = Math.min(dist, (dist > 3 ? 3 : 1.25) * dt);
              p.x += (dx / dist) * step;
              p.z += (dz / dist) * step;
              this.turnTo(Math.atan2(dx, dz), dt, 4);
              walking = step / dt > 0.3 ? 1 : 0;
            }
            p.y = this.groundAt(p.x, p.z);
          }
        }
        break;
      }
      case 'tethered':
      case 'restored': {
        // Walk to the tether point if needed, then stand, graze and flick ears.
        const p = this.root.position;
        const dx = L.x - p.x;
        const dz = L.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.05) {
          const step = Math.min(dist, 1.4 * dt);
          p.x += (dx / dist) * step;
          p.z += (dz / dist) * step;
          p.y = this.groundAt(p.x, p.z);
          this.turnTo(Math.atan2(dx, dz), dt, 3);
          walking = 1;
        } else {
          this.turnTo(DONKEY_TETHER_YAW, dt, 1.5);
        }
        break;
      }
      case 'fading':
        // The years pass: its form fades like dust; pale fragments remain in the sand.
        this.reveal = 1 - clamp01(this.stTime / FADE_SECONDS);
        this.uniforms.uEdgeColor.value.setRGB(0.75, 0.62, 0.45);
        if (this.stTime >= FADE_SECONDS) this.setState('remains', true);
        break;
      case 'restoring': {
        const t = this.stTime;
        const glowIn = smoothstep(0, 2, t) * (1 - smoothstep(14.5, 17, t));
        this.glow.intensity = glowIn * (ctx.reducedMotion ? 1.2 : 2.2);
        this.sparks.visible = !ctx.reducedMotion;
        this.sparkMat.uniforms.uAmount.value = glowIn;
        this.reveal = easeInOutCubic(clamp01((t - 9) / 6));
        this.uniforms.uEdgeColor.value.setRGB(1.0, 0.78, 0.45);
        this.uniforms.uEdgeGlow.value = 1.6 * glowIn;
        this.boneMat.emissiveIntensity = 0.35 * glowIn;
        if (t >= RESTORE_SECONDS) {
          this.setState('restored', true);
          this.onRestored?.();
        }
        break;
      }
      default:
        break;
    }
    this.walk += (walking - this.walk) * damp(5, dt);
    this.root.rotation.y = this.heading;
    this.animate(ctx);
    this.updatePieces();
    // Dissolve and visibility.
    const showBody = this.st !== 'hidden' && this.st !== 'remains' && this.reveal > 0.001;
    this.root.visible = showBody;
    this.uniforms.uReveal.value = this.reveal;
    this.uniforms.uRoot.value.copy(this.root.position);
    const castShadow = this.reveal > 0.6;
    for (const p of this.pickables) p.castShadow = castShadow;
    this.glow.position.set(L.x, this.groundAt(L.x, L.z) + 1.3, L.z);
    this.sparks.position.set(L.x, this.groundAt(L.x, L.z), L.z);
    this.sparkMat.uniforms.uTime.value = ctx.time;
    this.sparkMat.uniforms.uScale.value = (window.innerHeight || 800) * 0.9;
    this.updateRope();
  }

  private turnTo(yaw: number, dt: number, rate: number): void {
    this.heading += Math.atan2(Math.sin(yaw - this.heading), Math.cos(yaw - this.heading)) * damp(rate, dt);
  }

  private trailBehind(dist: number): { x: number; z: number } | null {
    if (!this.trail.length) return null;
    let acc = 0;
    for (let i = this.trail.length - 1; i > 0; i--) {
      const a = this.trail[i];
      const b = this.trail[i - 1];
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (acc + d >= dist) {
        const t = (dist - acc) / d;
        return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t) };
      }
      acc += d;
    }
    return this.trail[0];
  }

  private animate(ctx: FrameContext): void {
    const dt = ctx.dt;
    const w = this.walk;
    if (w > 0.01) this.walkPhase += dt * 1.3 * w;
    const t = ctx.time;
    // Grazing now and then while standing.
    const idle = this.st === 'tethered' || this.st === 'restored';
    this.grazeTimer -= dt;
    if (this.grazeTimer <= 0) {
      this.grazeTimer = 4 + Math.random() * 7;
      if (idle && w < 0.1) this.graze = this.graze > 0.5 ? 0 : 1;
      else this.graze = 0;
    }
    const restoringLook = this.st === 'restoring' ? smoothstep(14, 16.5, this.stTime) : 0;
    const grazeTarget = idle && w < 0.1 ? this.graze : 0;
    const g = (this.neck.userData.g as number | undefined) ?? 0;
    const ng = g + (grazeTarget - g) * damp(1.2, dt);
    this.neck.userData.g = ng;
    this.neck.rotation.x = lerp(0.72, 1.95, smooth01(ng)) + Math.sin(this.walkPhase * Math.PI * 4) * 0.05 * w - restoringLook * 0.15;
    this.head.rotation.x = lerp(0, -0.55, smooth01(ng)) + (idle ? Math.sin(t * 0.7) * 0.03 : 0);
    this.head.rotation.y = ng > 0.5 ? Math.sin(t * 1.7) * 0.08 : Math.sin(t * 0.31) * 0.12;
    // Ear flicks.
    this.earTimer -= dt;
    if (this.earTimer <= 0) {
      this.earTimer = 1.5 + Math.random() * 4;
      this.earFlick = 1;
      this.earSide = Math.random() < 0.5 ? 0 : 1;
    }
    this.earFlick = Math.max(0, this.earFlick - dt * 3);
    this.ears.forEach((ear, i) => {
      const flick = i === this.earSide ? Math.sin(this.earFlick * Math.PI) * 0.6 : 0;
      ear.rotation.x = -0.35 + flick * 0.5;
      ear.rotation.z = (i === 0 ? 0.32 : -0.32) + (i === 0 ? -flick : flick) * 0.3;
    });
    // Tail swish.
    this.tail.rotation.z = Math.sin(t * 1.3) * 0.12 + Math.sin(t * 3.7) * 0.04;
    // Four-beat walk.
    for (const leg of this.legs) {
      const ph = (this.walkPhase + leg.phase) * Math.PI * 2;
      const s = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      leg.hip.rotation.x = -s * 0.38 * w;
      leg.knee.rotation.x = (leg.front ? 0.75 : 0.55) * lift * w;
    }
    this.body.position.y = 0.92 + Math.abs(Math.sin(this.walkPhase * Math.PI * 2)) * 0.02 * w;
    this.body.rotation.z = Math.sin(this.walkPhase * Math.PI * 2) * 0.025 * w;
  }

  private updatePieces(): void {
    const s = this.st;
    const show = s === 'fading' || s === 'remains' || s === 'restoring';
    this.bones.visible = show;
    if (!show) return;
    let opacity = 1;
    if (s === 'fading') opacity = clamp01(this.stTime / FADE_SECONDS);
    if (s === 'restoring') opacity = 1 - smoothstep(12.5, 14.5, this.stTime);
    this.boneMat.opacity = opacity;
    this.bones.visible = opacity > 0.01;
    for (const p of this.pieces) {
      let k = 0;
      if (s === 'restoring') {
        const start = 1.5 + p.order * 6;
        k = easeInOutCubic(clamp01((this.stTime - start) / 2.6));
      }
      const pos = this.tmpV.copy(p.groundPos).lerp(p.standPos, k);
      pos.y += Math.sin(Math.PI * k) * 0.35;
      this.tmpQ.copy(p.groundQuat).slerp(p.standQuat, k);
      this.tmpS.copy(p.scale);
      this.m4.compose(pos, this.tmpQ, this.tmpS);
      this.bones.setMatrixAt(p.i, this.m4);
    }
    this.bones.instanceMatrix.needsUpdate = true;
  }

  private updateRope(): void {
    const target = this.ropeTarget;
    const show = !!target && this.root.visible && this.reveal > 0.98 && (this.st === 'arriving' || this.st === 'tethered');
    this.rope.visible = show;
    if (!show || !target) return;
    const a = this.head.localToWorld(this.tmpV.set(0, -0.06, 0.33));
    const ax = a.x;
    const ay = a.y;
    const az = a.z;
    const len = Math.hypot(target.x - ax, target.y - ay, target.z - az);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const sag = Math.sin(Math.PI * t) * Math.min(0.6, 0.12 + len * 0.08);
      this.ropePts[i * 3] = lerp(ax, target.x, t);
      this.ropePts[i * 3 + 1] = lerp(ay, target.y, t) - sag;
      this.ropePts[i * 3 + 2] = lerp(az, target.z, t);
    }
    (this.rope.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.boneMat.dispose();
    this.sparkMat.dispose();
    (this.rope.material as THREE.Material).dispose();
    this.bones.dispose();
    this.glow.dispose();
    this.object.removeFromParent();
  }
}
