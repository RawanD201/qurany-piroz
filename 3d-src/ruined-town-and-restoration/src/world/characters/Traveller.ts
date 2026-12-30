import * as THREE from 'three';
import { clamp01, damp, lerp, smooth01 } from '../../core/math';
import type { Bodies, Shape } from '../../controls/solid/bodies';
import { PERSON_SHAPE } from '../../controls/solid/bodies';
import type { FrameContext, TravellerState, WorldSystem } from '../../core/types';
import { LOCATIONS, ROAD_SW, closestOnPolyline, pointOnPolyline } from '../layout';
import { turned } from '../turned';

/**
 * The man who passed by the town (2:259). The Quran does not name him or
 * describe him, so he is shown only as a faceless, robed silhouette of no
 * particular identity (an original, generic model), mostly at a distance.
 * His death is never shown: during the hundred years his form is veiled
 * (it fades away in the shade) and it returns when he is brought back to life.
 */

/** Joint angles of a pose (radians; hips height in metres above the feet). */
interface Pose {
  hipsY: number;
  /** Whole body pitch about the hips (lying on the back = -PI/2: legs forward, head behind). */
  bodyPitch: number;
  torso: number;
  headPitch: number;
  headYaw: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  shL: number;
  shR: number;
  rollL: number;
  rollR: number;
  elL: number;
  elR: number;
  /** Vertical scale of the robe's skirt (short when seated). */
  skirt: number;
}

const STAND: Pose = { hipsY: 0.95, bodyPitch: 0, torso: 0, headPitch: 0.04, headYaw: 0, hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, shL: 0.05, shR: 0.05, rollL: 0.08, rollR: -0.08, elL: -0.15, elR: -0.15, skirt: 1 };
/** Standing, looking up at the ruins, one hand lifted a little (the question). */
const ASK: Pose = { ...STAND, headPitch: -0.2, headYaw: 0.05, shR: -0.75, rollR: -0.2, elR: -0.7, torso: -0.04 };
/** Seated on the ground, knees up, hands resting on the knees. */
const SIT: Pose = { hipsY: 0.22, bodyPitch: 0, torso: 0.08, headPitch: 0.1, headYaw: 0, hipL: -1.85, hipR: -1.8, kneeL: 1.2, kneeR: 1.15, shL: -0.75, shR: -0.72, rollL: 0.15, rollR: -0.15, elL: -0.35, elR: -0.38, skirt: 0.34 };
/** Lying on his back in the shade, resting. */
const LIE: Pose = { hipsY: 0.15, bodyPitch: -Math.PI / 2, torso: 0, headPitch: -0.12, headYaw: 0.2, hipL: 0, hipR: 0.05, kneeL: 0.12, kneeR: 0.05, shL: 0.0, shR: 0.0, rollL: 0.18, rollR: -0.18, elL: -0.2, elR: -0.2, skirt: 1 };
/** Standing again at the end, head slightly bowed. */
const RISEN: Pose = { ...STAND, headPitch: 0.28, shL: -0.12, shR: -0.12, elL: -0.5, elR: -0.5 };

function lerpPose(a: Pose, b: Pose, t: number, out: Pose): Pose {
  for (const k of Object.keys(a) as Array<keyof Pose>) out[k] = lerp(a[k], b[k], t);
  return out;
}

const ROBE = new THREE.Color(0x9c8a70);
const CLOTH = new THREE.Color(0xcfc2a8);
const SASH = new THREE.Color(0x5a4636);
const SKIN = new THREE.Color(0x5e4434);
const SANDAL = new THREE.Color(0x3a2c22);

/** Where he walks from (on the road) and the path to the resting place. */
const WALK_START_U = 46;

/** Room he takes up when he sits, knees up, and when he lies on his back, and how high that is. */
const SITTING: Shape = [[-0.1, 0.3], [0.45, 0.25]];
const LYING: Shape = [[-0.75, 0.25], [-0.3, 0.3], [0.15, 0.3], [0.65, 0.25]];

export class Traveller implements WorldSystem {
  readonly object = new THREE.Group();
  /** Meshes that can be picked (userData.hotspot = 'traveller'). */
  readonly pickables: THREE.Object3D[] = [];
  /** Right hand world position (for the lead rope). */
  readonly hand = new THREE.Vector3();
  private readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly hips = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly skirt: THREE.Mesh;
  private readonly legs: Array<{ hip: THREE.Group; knee: THREE.Group }> = [];
  private readonly arms: Array<{ sh: THREE.Group; el: THREE.Group; hand: THREE.Object3D }> = [];
  private readonly materials: THREE.MeshStandardMaterial[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly pose: Pose = { ...STAND };
  private readonly from: Pose = { ...STAND };
  private poseT = 1;
  private poseDur = 1;
  private target: Pose = STAND;
  private st: TravellerState = 'hidden';
  private stTime = 0;
  private opacity = 0;
  private walkPhase = 0;
  private walkAmount = 0;
  /** Distance along the walk to the resting place. */
  private u = 0;
  private readonly route: Array<[number, number]>;
  private readonly routeLen: number;
  private heading = 0;
  private readonly groundAt: (x: number, z: number) => number;
  private readonly tmp = new THREE.Vector3();

  constructor(opts: { groundAt: (x: number, z: number) => number }) {
    this.object.name = 'Traveller';
    this.groundAt = opts.groundAt;
    const mat = (c: THREE.Color, rough = 1) => {
      const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 });
      m.alphaHash = true;
      this.materials.push(m);
      return m;
    };
    const robe = mat(ROBE);
    const cloth = mat(CLOTH);
    // The head cloth hangs open: it is also seen from inside.
    cloth.side = THREE.DoubleSide;
    const sash = mat(SASH);
    const skin = mat(SKIN, 0.85);
    const sandal = mat(SANDAL);
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
      this.geometries.push(g);
      const me = new THREE.Mesh(g, m);
      me.castShadow = true;
      me.receiveShadow = true;
      me.userData.hotspot = 'traveller';
      this.pickables.push(me);
      return me;
    };
    const limb = (len: number, r0: number, r1: number) => {
      const g = new THREE.CylinderGeometry(r1, r0, len, 8, 1);
      g.translate(0, -len / 2, 0);
      return g;
    };

    // Hierarchy: root (feet, heading) > body (lying pitch) > hips > torso > head / arms; hips > legs, skirt.
    this.root.add(this.body);
    this.body.add(this.hips);
    this.hips.add(this.torso);
    // Torso: a robe over the chest, tapering to the shoulders.
    const torsoGeo = turned(
      [
        [0.0, 0.0],
        [0.17, 0.0],
        [0.19, 0.12],
        [0.2, 0.32],
        [0.21, 0.46],
        [0.16, 0.54],
        [0.07, 0.6],
        [0.0, 0.6],
      ],
      12,
    );
    torsoGeo.scale(1.1, 1, 0.78);
    this.torso.add(mesh(torsoGeo, robe));
    const sashGeo = new THREE.CylinderGeometry(0.185, 0.18, 0.07, 12, 1, true);
    sashGeo.scale(1.1, 1, 0.8);
    sashGeo.translate(0, 0.04, 0);
    this.torso.add(mesh(sashGeo, sash));
    // Head wrapped in a cloth that falls to the shoulders — no face is modelled.
    this.head.position.set(0, 0.6, 0.0);
    this.torso.add(this.head);
    const headGeo = new THREE.SphereGeometry(0.115, 12, 10);
    headGeo.scale(1, 1.12, 1.06);
    headGeo.translate(0, 0.14, 0.01);
    this.head.add(mesh(headGeo, cloth));
    const drapeGeo = new THREE.ConeGeometry(0.19, 0.36, 12, 1, true);
    drapeGeo.translate(0, 0.06, -0.02);
    this.head.add(mesh(drapeGeo, cloth));
    // Arms.
    for (const side of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(0.2 * side, 0.5, 0);
      const upper = mesh(limb(0.3, 0.07, 0.06), robe);
      sh.add(upper);
      const el = new THREE.Group();
      el.position.set(0, -0.3, 0);
      sh.add(el);
      el.add(mesh(limb(0.26, 0.065, 0.055), robe));
      const handGeo = new THREE.SphereGeometry(0.045, 8, 6);
      handGeo.scale(0.9, 1.3, 0.7);
      handGeo.translate(0, -0.3, 0);
      const hand = mesh(handGeo, skin);
      el.add(hand);
      this.torso.add(sh);
      this.arms.push({ sh, el, hand });
    }
    // Legs (mostly hidden by the robe when standing).
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(0.09 * side, 0, 0);
      hip.add(mesh(limb(0.47, 0.09, 0.075), robe));
      const knee = new THREE.Group();
      knee.position.set(0, -0.47, 0);
      hip.add(knee);
      knee.add(mesh(limb(0.44, 0.07, 0.055), robe));
      const footGeo = new THREE.BoxGeometry(0.09, 0.05, 0.22);
      footGeo.translate(0, -0.45, 0.05);
      knee.add(mesh(footGeo, sandal));
      this.hips.add(hip);
      this.legs.push({ hip, knee });
    }
    // The skirt of the robe, from the waist to the ankles.
    const skirtGeo = turned(
      [
        [0.0, 0.02],
        [0.2, 0.02],
        [0.22, -0.2],
        [0.25, -0.55],
        [0.29, -0.86],
        [0.0, -0.86],
      ],
      12,
    );
    skirtGeo.scale(1.08, 1, 0.86);
    this.skirt = mesh(skirtGeo, robe);
    this.hips.add(this.skirt);
    this.object.add(this.root);

    // The walk: along the road to where he stops, then off the road to the shade.
    const roadHit = closestOnPolyline(ROAD_SW.pts, LOCATIONS.question.x, LOCATIONS.question.z);
    const pts: Array<[number, number]> = [];
    for (let u = roadHit.u - WALK_START_U; u <= roadHit.u; u += 6) {
      const p = pointOnPolyline(ROAD_SW.pts, u);
      pts.push([p.x, p.z]);
    }
    pts.push([LOCATIONS.question.x, LOCATIONS.question.z]);
    this.route = pts;
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    this.routeLen = len;
    this.setState('hidden');
  }

  /** Enters him among those who are there, as he stands, sits or lies at this moment. */
  enter(bodies: Bodies): void {
    if (this.st === 'hidden' || this.opacity <= 0.01) return;
    const { x, y, z } = this.root.position;
    const { hipsY, bodyPitch } = this.pose;
    const [shape, top] = bodyPitch < -0.5 ? [LYING, 0.45] : hipsY < 0.6 ? [SITTING, 1.15] : [PERSON_SHAPE, 1.85];
    bodies.add(this, x, z, this.heading, shape, 1, y + top);
  }

  get state(): TravellerState {
    return this.st;
  }

  /** World position of the figure (feet) for camera follow shots. */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.root.position).add(this.tmp.set(0, 1.2, 0));
  }

  /** Seconds of walking along the road before he stops. */
  get walkDuration(): number {
    return this.routeLen / 1.15;
  }

  /** True while he walks (the donkey follows him). */
  get walking(): boolean {
    return this.walkAmount > 0.1;
  }

  /** Heading (radians about +y, 0 faces +z). */
  get yaw(): number {
    return this.heading;
  }

  private blendTo(p: Pose, seconds: number): void {
    Object.assign(this.from, this.pose);
    this.target = p;
    this.poseT = 0;
    this.poseDur = Math.max(0.001, seconds);
  }

  setState(s: TravellerState, instant = false): void {
    this.st = s;
    this.stTime = 0;
    const L = LOCATIONS;
    const toTown = Math.atan2(0 - L.question.x, 0 - L.question.z);
    switch (s) {
      case 'hidden':
        this.opacity = 0;
        break;
      case 'arriving': {
        this.u = 0;
        this.opacity = 1;
        this.blendTo(STAND, 0.01);
        const a = this.routeAt(0);
        const b = this.routeAt(1.5);
        this.place(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z));
        break;
      }
      case 'standing':
      case 'asking':
        this.place(L.question.x, L.question.z, toTown);
        this.opacity = 1;
        this.blendTo(s === 'asking' ? ASK : STAND, instant ? 0.01 : 1.6);
        break;
      case 'resting':
        // Off the road into the shade, then sits, then lies down.
        this.opacity = 1;
        if (instant) {
          // Starts standing where he asked the question, facing the shade.
          this.place(L.question.x, L.question.z, Math.atan2(L.rest.x - L.question.x, L.rest.z - L.question.z));
          this.blendTo(STAND, 0.01);
        }
        break;
      case 'veiled':
        this.place(L.rest.x, L.rest.z, Math.atan2(-L.rest.x, -L.rest.z));
        this.blendTo(LIE, 0.01);
        if (instant) this.opacity = 0;
        break;
      case 'revived':
        this.place(L.rest.x, L.rest.z, Math.atan2(-L.rest.x, -L.rest.z));
        this.blendTo(LIE, 0.01);
        this.opacity = instant ? 1 : 0;
        break;
      case 'sitting':
        this.place(L.rest.x, L.rest.z, Math.atan2(-L.rest.x, -L.rest.z));
        this.opacity = 1;
        this.blendTo(SIT, instant ? 0.01 : 2.5);
        break;
      case 'risen':
        this.place(L.recognition.x, L.recognition.z, Math.atan2(-L.recognition.x, -L.recognition.z));
        this.opacity = 1;
        this.blendTo(RISEN, instant ? 0.01 : 2.5);
        break;
    }
    if (instant) {
      this.poseT = 1;
      Object.assign(this.pose, this.target);
    }
  }

  private place(x: number, z: number, yaw: number): void {
    this.root.position.set(x, this.groundAt(x, z), z);
    this.heading = yaw;
    this.root.rotation.y = yaw;
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    this.stTime += dt;
    const L = LOCATIONS;
    let walking = 0;
    switch (this.st) {
      case 'arriving': {
        this.u = Math.min(this.routeLen, this.u + dt * 1.15);
        const p = this.routeAt(this.u);
        const ahead = this.routeAt(Math.min(this.routeLen, this.u + 1.5));
        const want = Math.atan2(ahead.x - p.x, ahead.z - p.z);
        if (this.u < this.routeLen - 0.05) {
          this.heading = want;
          walking = 1;
        } else {
          // Arrived: turn towards the town.
          const toTown = Math.atan2(-p.x, -p.z);
          this.heading += Math.atan2(Math.sin(toTown - this.heading), Math.cos(toTown - this.heading)) * damp(2, dt);
        }
        this.root.position.set(p.x, this.groundAt(p.x, p.z), p.z);
        this.root.rotation.y = this.heading;
        break;
      }
      case 'resting': {
        // Walk the few steps into the shade, sit, then lie down.
        const sx = L.question.x;
        const sz = L.question.z;
        const walkT = clamp01(this.stTime / 16);
        if (this.stTime < 16) {
          const x = lerp(sx, L.rest.x, smooth01(walkT));
          const z = lerp(sz, L.rest.z, smooth01(walkT));
          const want = Math.atan2(L.rest.x - sx, L.rest.z - sz);
          this.heading += Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading)) * damp(3, dt);
          this.root.position.set(x, this.groundAt(x, z), z);
          walking = walkT > 0.04 && walkT < 0.96 ? 1 : 0;
          if (this.target !== STAND && this.stTime < 1) this.blendTo(STAND, 0.8);
        } else {
          const want = Math.atan2(-L.rest.x, -L.rest.z);
          this.heading += Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading)) * damp(2.5, dt);
          if (this.target !== SIT && this.target !== LIE) this.blendTo(SIT, 2.6);
          if (this.stTime > 23 && this.target === SIT) this.blendTo(LIE, 3.2);
        }
        this.root.rotation.y = this.heading;
        break;
      }
      case 'veiled':
        // His form fades in the shade: the death itself is not shown.
        this.opacity = Math.max(0, this.opacity - dt / 3.5);
        break;
      case 'revived':
        this.opacity = Math.min(1, this.opacity + dt / 3);
        if (this.stTime > 4 && this.target === LIE) this.blendTo(SIT, 3.5);
        break;
      default:
        break;
    }
    // Walking cycle.
    this.walkAmount += (walking - this.walkAmount) * damp(6, dt);
    if (this.walkAmount > 0.01) this.walkPhase += dt * 1.15 * 5.4 * (ctx.reducedMotion ? 0.8 : 1);
    // Pose blending.
    if (this.poseT < 1) {
      this.poseT = Math.min(1, this.poseT + dt / this.poseDur);
      lerpPose(this.from, this.target, smooth01(this.poseT), this.pose);
    } else if (this.target !== this.pose) {
      Object.assign(this.pose, this.target);
    }
    this.applyPose(ctx.time);
    // Visibility.
    const vis = this.st !== 'hidden' && this.opacity > 0.01;
    this.root.visible = vis;
    for (const m of this.materials) {
      m.opacity = this.opacity;
      m.transparent = false;
    }
    this.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = this.opacity > 0.6;
    });
    this.arms[1].hand.getWorldPosition(this.hand);
  }

  private routeAt(u: number): { x: number; z: number } {
    const p = pointOnPolyline(this.route, u);
    return { x: p.x, z: p.z };
  }

  private applyPose(time: number): void {
    const p = this.pose;
    const w = this.walkAmount;
    const ph = this.walkPhase;
    const swing = Math.sin(ph) * 0.42 * w;
    const lift = Math.max(0, Math.sin(ph)) * 0.5 * w;
    const lift2 = Math.max(0, -Math.sin(ph)) * 0.5 * w;
    // The body pitches about the hips (sitting up from lying keeps the legs on the ground).
    const lying = clamp01(-p.bodyPitch / (Math.PI / 2));
    this.body.rotation.x = p.bodyPitch;
    this.body.position.set(0, p.hipsY + Math.abs(Math.cos(ph)) * 0.025 * w, 0);
    this.torso.rotation.x = p.torso + 0.05 * w;
    // A slow breath while standing or seated (not while veiled).
    const breath = Math.sin(time * 1.1) * 0.012 * (1 - lying);
    this.torso.rotation.x += breath;
    this.head.rotation.set(p.headPitch, p.headYaw, 0);
    const [L, R] = this.legs;
    L.hip.rotation.x = p.hipL - swing;
    R.hip.rotation.x = p.hipR + swing;
    L.knee.rotation.x = p.kneeL + lift;
    R.knee.rotation.x = p.kneeR + lift2;
    const [AL, AR] = this.arms;
    AL.sh.rotation.set(p.shL + swing * 0.7, 0, p.rollL);
    AR.sh.rotation.set(p.shR - swing * 0.7 * (this.st === 'arriving' ? 0.3 : 1), 0, p.rollR);
    AL.el.rotation.x = p.elL;
    AR.el.rotation.x = p.elR;
    this.skirt.scale.set(1, p.skirt, 1);
    this.skirt.rotation.x = Math.sin(ph) * 0.05 * w;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}
