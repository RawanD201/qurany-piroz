import * as THREE from 'three';
import { clamp01, damp, lerp, smoothstep } from '../../core/math';
import { PERSON, inTheWay, type Body, type Embodied, type Visitor } from '../../controls/solid/bodies';
import type { FrameContext, QueenState, WorldSystem } from '../../core/types';
import { PLACES, PROCESSION_PATH, SHEBA, alongPath, facingYaw, pathLength, sx } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

interface Pose {
  /** 0 standing .. 1 seated. */
  seated: number;
  /** Forward lean of the upper body (radians). */
  bend: number;
  headDown: number;
  /** Shoulder pitch (negative = forward), roll (outward), elbow bend (negative = forward). Left = +x side. */
  lPitch: number;
  lRoll: number;
  lElbow: number;
  rPitch: number;
  rRoll: number;
  rElbow: number;
  /** 0..1 the hem gathered up (27:44). */
  hem: number;
}

const POSES: Record<'stand' | 'seated' | 'council' | 'read' | 'pickUp' | 'liftHem' | 'gesture' | 'statement', Pose> = {
  stand: { seated: 0, bend: 0, headDown: 0.05, lPitch: -0.12, lRoll: 0.12, lElbow: -0.2, rPitch: -0.12, rRoll: 0.12, rElbow: -0.2, hem: 0 },
  seated: { seated: 1, bend: -0.05, headDown: 0.02, lPitch: -0.7, lRoll: 0.28, lElbow: -0.75, rPitch: -0.7, rRoll: 0.28, rElbow: -0.75, hem: 0 },
  council: { seated: 1, bend: 0.04, headDown: 0.05, lPitch: -0.55, lRoll: 0.05, lElbow: -0.9, rPitch: -0.95, rRoll: 0.32, rElbow: -0.55, hem: 0 },
  read: { seated: 0, bend: 0.08, headDown: 0.32, lPitch: -0.75, lRoll: -0.08, lElbow: -0.95, rPitch: -0.75, rRoll: -0.08, rElbow: -0.95, hem: 0 },
  pickUp: { seated: 0, bend: 0.85, headDown: 0.45, lPitch: -0.55, lRoll: 0.0, lElbow: -0.1, rPitch: -0.55, rRoll: 0.0, rElbow: -0.1, hem: 0 },
  liftHem: { seated: 0, bend: 0.14, headDown: 0.38, lPitch: -0.22, lRoll: 0.3, lElbow: -0.3, rPitch: -0.22, rRoll: 0.3, rElbow: -0.3, hem: 1 },
  gesture: { seated: 0, bend: 0.02, headDown: 0.12, lPitch: -0.12, lRoll: 0.12, lElbow: -0.2, rPitch: -0.85, rRoll: 0.18, rElbow: -0.3, hem: 0 },
  statement: { seated: 0, bend: 0.1, headDown: 0.3, lPitch: -0.5, lRoll: -0.18, lElbow: -1.45, rPitch: -0.5, rRoll: -0.18, rElbow: -1.45, hem: 0 },
};

const ROBE = new THREE.Color(0x8e2328);
const GOLD = new THREE.Color(0xd8a84a);
const MANTLE = new THREE.Color(0x27305e);
const VEIL = new THREE.Color(0xeee3cf);
const FACE = new THREE.Color(0x7a5a46);

/** Feet position when seated on the throne, in the throne's frame (see Throne.ts). */
const SEAT_FEET = { y: 0.64, z: 0.72 };
/** Hips relative to the feet: standing and seated. */
const HIPS_STAND = new THREE.Vector3(0, 0.95, 0);
const HIPS_SEAT = new THREE.Vector3(0, 0.54, -0.5);
const WALK_SPEED = 1.15;
const NONE: readonly Body[] = [];

interface WalkPlan {
  path: Array<[number, number]>;
  u: number;
  len: number;
  speed: number;
  then: () => void;
}

/**
 * The Queen of Sheba: a stylised, featureless figure (no face is modelled).
 * Her clothing, colours, diadem and bearing are artistic reconstruction — the
 * Quran describes neither her appearance nor her name.
 */
export class Queen implements WorldSystem, Embodied {
  readonly object = new THREE.Group();
  private readonly body: Body[] = [{ x: 0, z: 0, r: PERSON.r + 0.06, y0: 0, y1: 0 }];
  readonly pickables: THREE.Object3D[] = [];
  state: QueenState = 'hidden';
  private readonly upper = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly skirt: THREE.Mesh;
  private readonly seatedLower = new THREE.Group();
  private readonly shins = new THREE.Group();
  private readonly arms: Array<{ shoulder: THREE.Group; elbow: THREE.Group; hand: THREE.Mesh }> = [];
  private readonly skirtU = { uHem: { value: 0 }, uWalk: { value: 0 }, uPhase: { value: 0 } };
  private readonly mats: THREE.Material[] = [];
  private pose: Pose = { ...POSES.stand };
  private target: Pose = { ...POSES.stand };
  private walkAmt = 0;
  private phase = 0;
  private walk: WalkPlan | null = null;
  private script: { t: number; run: (t: number, dt: number) => boolean } | null = null;
  private gestureTimer = 4;
  private gestureHold = 0;
  private stepDist = 0;
  /** Distance along the procession route (for the attendants). */
  processionU = -1;
  /** Supplied by the App: the visitor on foot. She stops before them, and when her attendants have to. */
  visitor: Visitor | null = null;
  attendantsHeld: () => boolean = () => false;
  onPickUp: () => void = () => undefined;
  onStep: () => void = () => undefined;

  constructor(
    _shared: SharedUniforms,
    private readonly ground: (x: number, z: number) => number,
  ) {
    this.object.name = 'Queen';
    const robeMat = this.colorMat(ROBE, 0.85);
    const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.9, roughness: 0.35 });
    const mantleMat = this.colorMat(MANTLE, 0.9);
    const veilMat = this.colorMat(VEIL, 0.95);
    const faceMat = this.colorMat(FACE, 0.8);
    this.mats.push(goldMat);
    mantleMat.side = THREE.DoubleSide;
    veilMat.side = THREE.DoubleSide;

    // Standing skirt with a gilded hem band (vertex colours) and a hem that can be gathered up.
    const prof: Array<[number, number]> = [
      [0.0, 0.0],
      [0.4, 0.0],
      [0.37, 0.12],
      [0.31, 0.45],
      [0.22, 0.8],
      [0.17, 0.97],
      [0.0, 0.97],
    ];
    const skirtGeo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 18);
    skirtGeo.scale(1, 1, 0.85);
    const sc = new Float32Array(skirtGeo.attributes.position.count * 3);
    for (let i = 0; i < skirtGeo.attributes.position.count; i++) {
      const y = skirtGeo.attributes.position.getY(i);
      const c = y < 0.1 ? GOLD : ROBE;
      sc.set([c.r, c.g, c.b], i * 3);
    }
    skirtGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    const skirtMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    skirtMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.skirtU);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uHem;\nuniform float uWalk;\nuniform float uPhase;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float low = 1.0 - smoothstep(0.0, 0.55, transformed.y);
          transformed.y += uHem * 0.24 * low;
          transformed.xz *= 1.0 - uHem * 0.12 * low;
          transformed.z += uHem * 0.06 * low;
          transformed.x += sin(uPhase) * 0.045 * low * uWalk;
          transformed.z += cos(uPhase) * 0.03 * low * uWalk;`,
        );
    };
    this.mats.push(skirtMat);
    this.skirt = new THREE.Mesh(skirtGeo, skirtMat);
    this.object.add(this.skirt);

    // Shins and sandals (only seen when the hem is gathered up).
    const shinMat = this.colorMat(new THREE.Color(0x8a6a52), 0.8);
    const sandal = this.colorMat(new THREE.Color(0x3a2618), 0.9);
    for (const s of [-1, 1]) {
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.3, 8), shinMat);
      shin.position.set(s * 0.09, 0.17, 0.02);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.22), sandal);
      foot.position.set(s * 0.09, 0.02, 0.06);
      this.shins.add(shin, foot);
    }
    this.object.add(this.shins);

    // Seated lower body: lap and drape over the shins.
    const lap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.56), robeMat);
    lap.position.set(0, 0.52, -0.22);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.56, 14), robeMat);
    drape.scale.set(1, 1, 0.65);
    drape.position.set(0, 0.28, 0.02);
    const hemBand = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.37, 0.06, 14, 1, true), goldMat);
    hemBand.scale.set(1, 1, 0.66);
    hemBand.position.set(0, 0.03, 0.02);
    this.seatedLower.add(lap, drape, hemBand);
    this.object.add(this.seatedLower);

    // Upper body, pivoting at the hips.
    const bodiceProf: Array<[number, number]> = [
      [0.0, -0.02],
      [0.17, -0.02],
      [0.16, 0.12],
      [0.18, 0.32],
      [0.2, 0.41],
      [0.12, 0.46],
      [0.055, 0.48],
      [0.0, 0.48],
    ];
    const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodiceProf.map(([r, y]) => new THREE.Vector2(r, y)), 16), robeMat);
    bodice.scale.set(1, 1, 0.78);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.018, 6, 20), goldMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1, 0.8, 1);
    belt.position.y = 0.03;
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 6, 20), goldMat);
    necklace.rotation.x = Math.PI / 2 - 0.5;
    necklace.position.set(0, 0.43, 0.04);
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.4, 1.25, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), mantleMat);
    mantle.position.set(0, -0.18, -0.02);
    mantle.scale.set(1, 1, 0.85);
    const mantleEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.05, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), goldMat);
    mantleEdge.position.set(0, -0.79, -0.02);
    mantleEdge.scale.set(1, 1, 0.85);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 10), faceMat);
    neck.position.y = 0.5;
    this.upper.add(bodice, belt, necklace, mantle, mantleEdge, neck);

    // Head: a smooth, featureless shape framed by a veil, with a gold diadem.
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), faceMat);
    skull.scale.set(0.92, 1.12, 1.0);
    // The veil covers the top, back and sides of the head and leaves the (featureless) front open.
    const veilCap = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 10, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.62), veilMat);
    veilCap.scale.set(1, 1.1, 1.05);
    veilCap.rotation.x = -0.35;
    veilCap.position.set(0, 0.01, -0.012);
    const veilDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.2, 0.4, 16, 1, true, Math.PI * 0.55, Math.PI * 0.9), veilMat);
    veilDrape.position.set(0, -0.14, -0.03);
    const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.013, 6, 24), goldMat);
    diadem.rotation.x = Math.PI / 2 - 0.25;
    diadem.position.set(0, 0.07, 0.0);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc02030, emissive: 0x501010, roughness: 0.2 }));
    this.mats.push(jewel.material as THREE.Material);
    jewel.position.set(0, 0.095, 0.1);
    this.head.add(skull, veilCap, veilDrape, diadem, jewel);
    this.head.position.y = 0.6;
    this.upper.add(this.head);

    // Arms: shoulder -> elbow -> hand, with sleeves and gold cuffs.
    for (const s of [1, -1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(s * 0.2, 0.4, 0);
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.29, 10), robeMat);
      upperArm.position.y = -0.145;
      const elbow = new THREE.Group();
      elbow.position.y = -0.29;
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.25, 10), robeMat);
      fore.position.y = -0.125;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 10), goldMat);
      cuff.position.y = -0.24;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), faceMat);
      hand.scale.set(0.8, 1.2, 0.6);
      hand.position.y = -0.29;
      elbow.add(fore, cuff, hand);
      shoulder.add(upperArm, elbow);
      this.upper.add(shoulder);
      this.arms.push({ shoulder, elbow, hand });
    }
    this.object.add(this.upper);
    this.object.traverse((o) => {
      o.userData.hotspot = 'queen';
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.pickables.push(this.object);
    this.object.visible = false;
  }

  private colorMat(c: THREE.Color, roughness: number): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness });
    this.mats.push(m);
    return m;
  }

  // ---------------------------------------------------------------- placement helpers

  /** Root position (feet) and yaw for the seated pose on the Sheba throne. */
  private placeOnThrone(): void {
    const t = PLACES.shebaThroneSeat;
    this.object.position.set(t.x, t.y + SEAT_FEET.y, t.z + SEAT_FEET.z);
    this.object.rotation.y = 0;
  }

  private placeAt(x: number, z: number, yaw: number): void {
    this.object.position.set(x, this.ground(x, z), z);
    this.object.rotation.y = yaw;
  }

  /** World position between the hands (for the letter). */
  handsCenter(out: THREE.Vector3): THREE.Vector3 {
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    this.object.updateMatrixWorld(true);
    this.arms[0].hand.getWorldPosition(a);
    this.arms[1].hand.getWorldPosition(b);
    return out.copy(a).add(b).multiplyScalar(0.5);
  }

  /** World position of the left hand (holding the letter while seated). */
  leftHand(out: THREE.Vector3): THREE.Vector3 {
    this.object.updateMatrixWorld(true);
    return this.arms[0].hand.getWorldPosition(out);
  }

  get yaw(): number {
    return this.object.rotation.y;
  }

  focus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.object.position).setY(this.object.position.y + 1.3);
  }

  get bodies(): readonly Body[] {
    if (!this.object.visible) return NONE;
    const [b] = this.body;
    const p = this.object.position;
    b.x = p.x;
    b.z = p.z;
    b.y0 = p.y;
    b.y1 = p.y + PERSON.h;
    return this.body;
  }

  get walking(): boolean {
    return this.walk !== null && !this.held;
  }

  /** Whether the visitor stands before her or her attendants. */
  private held = false;

  private mustWait(): boolean {
    const { walk } = this;
    if (!walk || !this.visitor) return false;
    const p = alongPath(walk.path, walk.u);
    return inTheWay(this.visitor, this.object.position.x, this.object.position.z, p.dx, p.dz) || this.attendantsHeld();
  }

  // ---------------------------------------------------------------- states

  setState(s: QueenState, instant: boolean): void {
    this.state = s;
    this.walk = null;
    this.script = null;
    this.object.visible = s !== 'hidden';
    if (s !== 'procession' && s !== 'enterHall') this.processionU = -1;
    const SH = SHEBA;
    switch (s) {
      case 'hidden':
        break;
      case 'enthroned':
        this.placeOnThrone();
        this.setPose(POSES.seated, instant);
        break;
      case 'council':
        this.placeOnThrone();
        this.setPose(POSES.council, instant);
        break;
      case 'reading':
        this.placeAt(PLACES.shebaReading.x, PLACES.shebaReading.z, 0);
        this.setPose(POSES.read, instant);
        break;
      case 'receiving': {
        this.placeOnThrone();
        this.setPose(POSES.seated, true);
        const front: [number, number] = [sx(0), SH.throne.z + 1.5];
        const path: Array<[number, number]> = [front, [sx(0), SH.daisSteps.z0 - 0.1], [sx(0), SH.daisSteps.z1 + 0.05], [PLACES.shebaReading.x, PLACES.shebaReading.z]];
        this.script = {
          t: 0,
          run: (t) => {
            if (t < 1.6) {
              // Rise and step forward off the seat.
              const u = smoothstep(0, 1.6, t);
              const seat = PLACES.shebaThroneSeat;
              this.object.position.set(seat.x, lerp(seat.y + SEAT_FEET.y, seat.y, u), lerp(seat.z + SEAT_FEET.z, front[1], u));
              this.setPose(POSES.stand, false);
              return true;
            }
            if (!this.walk && t < 2) this.startWalk(path, 0, 1.0, () => undefined);
            if (this.walk) return true;
            if (t < 9.6) {
              this.setPose(t < 8.2 ? POSES.pickUp : POSES.read, false);
              if (t >= 7.4 && this.pickupPending) {
                this.pickupPending = false;
                this.onPickUp();
              }
              return true;
            }
            this.state = 'reading';
            return false;
          },
        };
        this.pickupPending = true;
        break;
      }
      case 'procession':
      case 'enterHall': {
        const len = pathLength(PROCESSION_PATH);
        const u0 = s === 'procession' ? 0 : len - 34;
        this.setPose(POSES.stand, true);
        const p = alongPath(PROCESSION_PATH, u0);
        this.placeAt(p.x, p.z, facingYaw(p.dx, p.dz));
        this.processionU = u0;
        this.startWalk(PROCESSION_PATH, u0, WALK_SPEED, () => {
          this.state = 'beforeThrone';
          this.faceThrone();
          this.setPose(POSES.stand, false);
          this.gestureTimer = 2.5;
        });
        break;
      }
      case 'beforeThrone':
        this.placeAt(PLACES.queenBeforeThrone.x, PLACES.queenBeforeThrone.z, 0);
        this.faceThrone();
        this.processionU = pathLength(PROCESSION_PATH);
        this.setPose(POSES.stand, instant);
        this.gestureTimer = 2.5;
        break;
      case 'threshold':
        this.placeAt(PLACES.queenThreshold.x, PLACES.queenThreshold.z, -Math.PI / 2);
        this.setPose(POSES.stand, instant);
        break;
      case 'liftHem':
        this.placeAt(PLACES.queenThreshold.x, PLACES.queenThreshold.z, -Math.PI / 2);
        this.setPose(POSES.liftHem, instant);
        break;
      case 'crossing': {
        this.placeAt(PLACES.queenThreshold.x, PLACES.queenThreshold.z, -Math.PI / 2);
        const path: Array<[number, number]> = [
          [PLACES.queenThreshold.x, PLACES.queenThreshold.z],
          [PLACES.queenStatement.x, PLACES.queenStatement.z],
        ];
        this.script = {
          t: 0,
          run: (t) => {
            if (t < 1.4) {
              this.setPose(POSES.stand, false);
              return true;
            }
            if (!this.walk && t < 1.8) this.startWalk(path, 0, 0.85, () => undefined);
            if (this.walk) return true;
            this.state = 'statement';
            this.setPose(POSES.statement, false);
            return false;
          },
        };
        break;
      }
      case 'statement':
        this.placeAt(PLACES.queenStatement.x, PLACES.queenStatement.z, -Math.PI / 2);
        this.setPose(POSES.statement, instant);
        break;
    }
    if (instant) this.applyPose();
  }

  private pickupPending = false;

  private faceThrone(): void {
    const t = PLACES.courtThrone;
    const p = this.object.position;
    this.object.rotation.y = facingYaw(t.x - p.x, t.z - p.z);
  }

  private setPose(p: Pose, instant: boolean): void {
    this.target = { ...p };
    if (instant) this.pose = { ...p };
  }

  private startWalk(path: Array<[number, number]>, u0: number, speed: number, then: () => void): void {
    this.walk = { path, u: u0, len: pathLength(path), speed, then };
  }

  // ---------------------------------------------------------------- frame

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    const dt = ctx.dt;
    this.held = this.mustWait();
    if (this.script && !this.held) {
      this.script.t += dt;
      if (!this.script.run(this.script.t, dt)) this.script = null;
    }
    let moving = false;
    if (this.walk && !this.held) {
      const w = this.walk;
      w.u = Math.min(w.len, w.u + w.speed * dt);
      const p = alongPath(w.path, w.u);
      const targetYaw = facingYaw(p.dx, p.dz);
      let dy = targetYaw - this.object.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      this.object.rotation.y += dy * damp(6, dt);
      this.object.position.set(p.x, this.ground(p.x, p.z), p.z);
      if (w.path === PROCESSION_PATH) this.processionU = w.u;
      moving = true;
      this.stepDist += w.speed * dt;
      if (this.stepDist > 0.62) {
        this.stepDist = 0;
        this.onStep();
      }
      if (w.u >= w.len) {
        this.walk = null;
        w.then();
      }
    }
    this.walkAmt += ((moving ? 1 : 0) - this.walkAmt) * damp(5, dt);
    this.phase += dt * 5.6 * this.walkAmt;
    // Idle gestures in some states.
    if ((this.state === 'council' || this.state === 'beforeThrone') && !this.walk) {
      const base = this.state === 'council' ? POSES.council : POSES.stand;
      if (this.gestureHold > 0) {
        this.gestureHold -= dt;
        if (this.gestureHold <= 0) this.setPose(base, false);
      }
      this.gestureTimer -= dt;
      if (this.gestureTimer <= 0) {
        this.gestureTimer = 7 + Math.random() * 5;
        this.gestureHold = 2.6;
        this.setPose(this.state === 'council' ? { ...base, rPitch: -1.25, rRoll: 0.4 } : POSES.gesture, false);
      }
    }
    const k = damp(this.state === 'liftHem' ? 1.8 : 2.6, dt);
    for (const key of Object.keys(this.pose) as Array<keyof Pose>) this.pose[key] += (this.target[key] - this.pose[key]) * k;
    this.applyPose();
  }

  private applyPose(): void {
    const p = this.pose;
    const s = clamp01(p.seated);
    this.upper.position.copy(HIPS_STAND).lerp(HIPS_SEAT, s);
    this.upper.position.y += Math.abs(Math.sin(this.phase)) * 0.025 * this.walkAmt;
    this.upper.rotation.x = p.bend + 0.05 * this.walkAmt;
    this.head.rotation.x = p.headDown;
    this.skirt.visible = s < 0.5;
    this.seatedLower.visible = s >= 0.5;
    this.shins.visible = s < 0.5 && p.hem > 0.02;
    this.skirtU.uHem.value = p.hem;
    this.skirtU.uWalk.value = this.walkAmt;
    this.skirtU.uPhase.value = this.phase;
    const swing = Math.sin(this.phase) * 0.28 * this.walkAmt;
    const [l, r] = this.arms;
    l.shoulder.rotation.set(p.lPitch + swing, 0, p.lRoll);
    r.shoulder.rotation.set(p.rPitch - swing, 0, -p.rRoll);
    l.elbow.rotation.x = p.lElbow;
    r.elbow.rotation.x = p.rElbow;
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.mats) m.dispose();
    this.object.removeFromParent();
  }
}
