/**
 * Procedural animation of the she-camel's skeleton.
 *
 * Legs: feet are planted on the ground in world space and step when they fall
 * too far behind their "home" under the moving body. Camels pace: the two legs
 * of one side step together, then the other side. While a pair is in the air
 * the body rolls toward the supporting side and the neck nods. Each leg is
 * solved in model space with a two-bone IK (shoulder/hip → elbow/stifle →
 * knee/hock) after choosing the cannon bone's direction, which tucks back
 * during the swing.
 *
 * Neck and head blend between authored poses (standing, drinking at the
 * trough, grazing low shrubs, resting on the ground) with a small look-around.
 *
 * Falling (env.camelFall): the hind legs give way first, then the front legs
 * fold into the couched posture, then the head sinks to the ground. Shown only
 * at a distance and without any wound or detail (see the content policy).
 */
import { Euler, Matrix4, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { clamp, clamp01, damp, smoothstep } from '../../core/math';
import { worldNoise } from '../../core/noise';
import { B, BONES, FOOT_HOME, LEG_STARTS, PAD_OFFSET } from './camelShape';

export interface RigInput {
  dt: number;
  time: number;
  /** Speed along the route (m/s, ≥ 0). */
  speed: number;
  drink: number;
  graze: number;
  fall: number;
  /** Extra head turn (radians, + = to the camel's left). */
  look: number;
  /** 0..1: keeps her head straight before her (somebody stands close by). */
  steady?: number;
  reducedMotion: boolean;
}

/** Neck/head pose: local pitch (x) of neck0..neck3 and head, in radians. */
type NeckPose = readonly [number, number, number, number, number];

/**
 * Authored neck poses (found numerically so the muzzle reaches the trough water,
 * a low shrub, or the ground in the couched posture; see tests/camel.test.ts).
 */
export const NECK_POSES = {
  stand: [0, 0, 0, 0, 0] as NeckPose,
  drink: [0.096, 0.702, 0.702, 0.045, -1.039] as NeckPose,
  graze: [0.585, 0.564, 0.25, -0.174, -0.391] as NeckPose,
  rest: [0.828, -0.223, 0.03, -0.237, 0.088] as NeckPose,
};

const FRONT_TUCK = 1.05;
const HIND_TUCK = 0.62;
/** Couched (kneeling) posture, model space: fetlock targets and cannon directions. */
const COUCH_FOOT: readonly (readonly [number, number, number])[] = [
  [0.2, -0.09, 0.16],
  [-0.2, -0.09, 0.16],
  [0.24, -0.08, -0.4],
  [-0.24, -0.08, -0.4],
];
const COUCH_CANNON: readonly (readonly [number, number, number])[] = [
  [0, -0.12, -1],
  [0, -0.12, -1],
  [0, -0.08, 1],
  [0, -0.08, 1],
];
/** How far the body sinks in the couched posture. */
const COUCH_DROP = 0.9;

interface Leg {
  start: number;
  front: boolean;
  plant: Vector3;
  from: Vector3;
  t: number;
  stepping: boolean;
  /** Segment lengths: A→B, B→C, C→D. */
  L1: number;
  L2: number;
  L3: number;
  /** Rest directions of the three segments (model space, unit). */
  r0: Vector3;
  r1: Vector3;
  r2: Vector3;
}

const tmpV = new Vector3();
const AXIS_X = new Vector3(1, 0, 0);

export class CamelRig {
  /** Foot positions (world) after the last update — for tests and footstep sounds. */
  readonly feet: Vector3[] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  /** Called when a foot lands (index 0..3, world position). */
  onFootfall: ((leg: number, pos: Vector3) => void) | null = null;

  private readonly bones: Bone[];
  private readonly group: Object3D;
  private readonly legs: Leg[] = [];
  private lastPair = 1;
  private bodyRoll = 0;
  private bob = 0;
  private lookYaw = 0;
  private readonly groupInv = new Matrix4();
  private readonly qBody = new Quaternion();
  private readonly qTmp = new Quaternion();
  private readonly qA = new Quaternion();
  private readonly qB = new Quaternion();
  private readonly qC = new Quaternion();
  private readonly qD = new Quaternion();
  private readonly euler = new Euler();
  private readonly pBody = new Vector3();
  private readonly pParent = new Vector3();
  private readonly A = new Vector3();
  private readonly Bp = new Vector3();
  private readonly C = new Vector3();
  private readonly D = new Vector3();
  private readonly F = new Vector3();
  private readonly u = new Vector3();
  private readonly dir = new Vector3();
  private readonly perp = new Vector3();
  private readonly pole = new Vector3();
  private readonly fwd = new Vector3();
  private readonly couch = new Vector3();
  private readonly couchU = new Vector3();
  private readonly identity = new Quaternion();

  constructor(bones: Bone[], group: Object3D) {
    this.bones = bones;
    this.group = group;
    const rest = (i: number) => new Vector3(...BONES[i].pos);
    for (const s of LEG_STARTS) {
      const a = rest(s);
      const b = rest(s + 1);
      const c = rest(s + 2);
      const d = rest(s + 3);
      this.legs.push({
        start: s,
        front: s === B.FL || s === B.FR,
        plant: new Vector3(),
        from: new Vector3(),
        t: 0,
        stepping: false,
        L1: a.distanceTo(b),
        L2: b.distanceTo(c),
        L3: c.distanceTo(d),
        r0: b.clone().sub(a).normalize(),
        r1: c.clone().sub(b).normalize(),
        r2: d.clone().sub(c).normalize(),
      });
    }
  }

  /** Plant every foot at its home under the body (after a jump in the story). */
  reset(groundAt: (x: number, z: number) => number): void {
    this.group.updateMatrixWorld(true);
    for (let i = 0; i < 4; i++) {
      const L = this.legs[i];
      L.plant.set(FOOT_HOME[i][0], 0, FOOT_HOME[i][2]).applyMatrix4(this.group.matrixWorld);
      L.plant.y = groundAt(L.plant.x, L.plant.z);
      L.stepping = false;
      L.t = 0;
      this.feet[i].copy(L.plant);
    }
    this.bodyRoll = 0;
    this.bob = 0;
  }

  update(input: RigInput, groundAt: (x: number, z: number) => number): void {
    const { dt, time } = input;
    const fall = clamp01(input.fall);
    const fallHind = smoothstep(0, 0.45, fall);
    const fallFront = smoothstep(0.35, 0.8, fall);
    const fallHead = smoothstep(0.75, 1, fall);
    this.group.updateMatrixWorld(true);
    this.groupInv.copy(this.group.matrixWorld).invert();

    // ---- Stepping (world space) --------------------------------------------
    const speed = fall > 0.02 ? 0 : Math.max(0, input.speed);
    const T = clamp(0.62 - 0.15 * speed, 0.36, 0.62);
    // Feet land ahead of their home and lift once they trail behind it (stride ≈ 1.3 m at a walk).
    const lead = speed * T * 0.8;
    const threshold = Math.max(0.06, speed * T * 1.4);
    const yaw = this.group.rotation.y;
    this.fwd.set(Math.sin(yaw), 0, Math.cos(yaw));
    const homes = this.homesWorld(groundAt, lead);
    const pairStepping = (p: number) => this.legs[p].stepping || this.legs[p + 2].stepping;
    const pairLate = (p: number) => Math.min(this.legs[p].stepping ? this.legs[p].t : 1, this.legs[p + 2].stepping ? this.legs[p + 2].t : 1) > 0.6;
    const farOf = (p: number) => Math.max(this.legs[p].plant.distanceTo(homes[p]), this.legs[p + 2].plant.distanceTo(homes[p + 2]));
    // A pair may start when the other is planted — or nearly down again if this pair has fallen far behind.
    const canStart = (p: number) => !pairStepping(p) && (!pairStepping(1 - p) || (pairLate(1 - p) && farOf(p) > threshold * 1.3));
    if (fall <= 0.02 && (canStart(0) || canStart(1))) {
      // Choose the pair that is furthest from home (alternating when equal).
      let best = -1;
      let bestD = threshold;
      for (const p of [1 - this.lastPair, this.lastPair]) {
        if (!canStart(p)) continue;
        const d = farOf(p);
        if (d > bestD + (p === this.lastPair ? 0.04 : 0)) {
          bestD = d;
          best = p;
        }
      }
      if (best >= 0) {
        for (const i of [best, best + 2]) {
          const L = this.legs[i];
          L.stepping = true;
          L.t = 0;
          L.from.copy(L.plant);
        }
        this.lastPair = best;
      }
    }
    let swing = 0;
    let swingSide = 0;
    for (let i = 0; i < 4; i++) {
      const L = this.legs[i];
      const foot = this.feet[i];
      if (L.stepping) {
        L.t = Math.min(1, L.t + dt / T);
        const e = L.t * L.t * (3 - 2 * L.t);
        const target = homes[i];
        foot.lerpVectors(L.from, target, e);
        const lift = (L.front ? 0.16 : 0.12) + 0.05 * Math.min(1, speed);
        foot.y += Math.sin(Math.PI * L.t) * lift;
        if (L.t >= 1) {
          L.stepping = false;
          L.plant.copy(target);
          foot.copy(target);
          this.onFootfall?.(i, foot);
        }
        swing = Math.max(swing, Math.sin(Math.PI * L.t));
        swingSide = i % 2 === 0 ? 1 : -1;
      } else {
        foot.copy(L.plant);
      }
    }

    // ---- Body ----------------------------------------------------------------
    const walk = smoothstep(0.05, 0.6, speed);
    const rm = input.reducedMotion ? 0.4 : 1;
    this.bodyRoll = damp(this.bodyRoll, swingSide * swing * 0.04 * walk * rm, 10, dt);
    this.bob = damp(this.bob, -swing * 0.022 * walk, 12, dt);
    const breathe = Math.sin(time * 1.4) * 0.004;
    // A slight crouch while walking gives the nearly straight legs room to reach.
    const drop = fallHind * 0.32 + fallFront * (COUCH_DROP - 0.32) + walk * 0.035 * (1 - fallHind);
    const pitch = -0.2 * fallHind * (1 - fallFront) + 0.02 * fallFront;
    this.pBody.set(0, BONES[B.body].pos[1] + this.bob + breathe - drop, 0);
    this.euler.set(pitch, 0, this.bodyRoll + fallHead * 0.1, 'XYZ');
    this.qBody.setFromEuler(this.euler);
    const body = this.bones[B.body];
    body.position.copy(this.pBody);
    body.quaternion.copy(this.qBody);
    this.bones[B.hips].quaternion.identity();
    this.bones[B.chest].quaternion.identity();

    // ---- Legs (model space IK) ----------------------------------------------
    for (let i = 0; i < 4; i++) {
      const L = this.legs[i];
      const s = L.start;
      const parent = BONES[s].parent;
      // Shoulder/hip joint in model space.
      this.pParent.set(...BONES[parent].pos).sub(tmpV.set(...BONES[B.body].pos)).applyQuaternion(this.qBody).add(this.pBody);
      this.A.set(...BONES[s].pos).sub(tmpV.set(...BONES[parent].pos)).applyQuaternion(this.qBody).add(this.pParent);

      const legFall = L.front ? fallFront : fallHind;
      // Foot target (model space).
      this.F.copy(this.feet[i]).applyMatrix4(this.groupInv);
      this.couch.set(...COUCH_FOOT[i]);
      this.F.lerp(this.couch, legFall);
      this.D.set(this.F.x - PAD_OFFSET[0], this.F.y - PAD_OFFSET[1], this.F.z - PAD_OFFSET[2]);
      // The shoulder blade / pelvis lets the joint slide a little toward the reaching foot.
      const slide = clamp((this.F.z - FOOT_HOME[i][2]) * 0.3, -0.14, 0.14) * (1 - legFall);
      tmpV.set(0, 0, slide).applyQuaternion(this.qBody);
      this.A.add(tmpV);
      // Same offset on the bone itself, expressed in its parent's (body-aligned) frame.
      this.bones[s].position.set(BONES[s].pos[0] - BONES[parent].pos[0], BONES[s].pos[1] - BONES[parent].pos[1], BONES[s].pos[2] - BONES[parent].pos[2] + slide);
      // Cannon direction: leaning with the whole leg, tucked back during the swing.
      const tuckT = L.stepping ? Math.sin(Math.PI * L.t) : 0;
      const tuck = tuckT * (L.front ? FRONT_TUCK : HIND_TUCK);
      this.dir.copy(this.D).sub(this.A).normalize();
      this.u.set(0, -1, L.front ? 0.04 : 0).lerp(this.dir, 0.6).normalize();
      this.qTmp.setFromAxisAngle(AXIS_X, tuck);
      this.u.applyQuaternion(this.qTmp);
      this.couchU.set(...COUCH_CANNON[i]).normalize();
      this.u.lerp(this.couchU, legFall).normalize();
      this.C.copy(this.D).addScaledVector(this.u, -L.L3);

      // Two-bone IK A → B → C.
      this.pole.set(0, -0.15, L.front ? -1 : 1);
      this.dir.copy(this.C).sub(this.A);
      let d = this.dir.length();
      this.dir.divideScalar(d || 1);
      d = clamp(d, Math.abs(L.L1 - L.L2) + 1e-3, L.L1 + L.L2 - 1e-3);
      const cosA = clamp((L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d), -1, 1);
      const hgt = L.L1 * Math.sqrt(1 - cosA * cosA);
      this.perp.copy(this.pole).addScaledVector(this.dir, -this.pole.dot(this.dir));
      if (this.perp.lengthSq() < 1e-6) this.perp.set(0, 0, L.front ? -1 : 1);
      this.perp.normalize();
      this.Bp.copy(this.A).addScaledVector(this.dir, L.L1 * cosA).addScaledVector(this.perp, hgt);
      this.C.copy(this.A).addScaledVector(this.dir, d);

      // Segment rotations in model space → bone-local quaternions.
      this.qA.setFromUnitVectors(L.r0, tmpV.copy(this.Bp).sub(this.A).normalize());
      this.qB.setFromUnitVectors(L.r1, tmpV.copy(this.C).sub(this.Bp).normalize());
      this.qC.setFromUnitVectors(L.r2, this.u);
      // The pad stays flat while planted and follows the cannon in the air or when folded.
      this.qD.copy(this.identity).slerp(this.qC, Math.max(tuckT, legFall));
      this.setLocal(s, this.qBody, this.qA);
      this.setLocal(s + 1, this.qA, this.qB);
      this.setLocal(s + 2, this.qB, this.qC);
      this.setLocal(s + 3, this.qC, this.qD);
    }

    // ---- Neck and head -------------------------------------------------------
    const drink = clamp01(input.drink) * (1 - fallHead);
    const graze = clamp01(input.graze) * (1 - drink) * (1 - fallHead);
    const nod = (input.reducedMotion ? 0.3 : 1) * swing * 0.05 * walk;
    const gulp = drink > 0.9 ? Math.sin(time * 2.6) * 0.035 : 0;
    const idleLook = worldNoise.noise(time * 0.08, 3.3) * 0.5 * (1 - walk) * (1 - drink) * (1 - graze);
    this.lookYaw = damp(this.lookYaw, clamp(input.look + idleLook, -1, 1) * (1 - fallHead) * (1 - (input.steady ?? 0)), 2.5, dt);
    for (let k = 0; k < 5; k++) {
      let a = NECK_POSES.stand[k];
      a += (NECK_POSES.drink[k] - a) * drink;
      a += (NECK_POSES.graze[k] - a) * graze;
      a += (NECK_POSES.rest[k] - a) * fallHead;
      if (k === 0) a += nod - pitch * (1 - fallHead) * 0.8;
      if (k === 3) a += gulp;
      if (k === 4) a += graze > 0.8 ? Math.sin(time * 1.9) * 0.05 : 0;
      const bone = this.bones[B.neck0 + k];
      this.euler.set(a, k < 4 ? this.lookYaw * 0.22 : this.lookYaw * 0.12, 0, 'YXZ');
      bone.quaternion.setFromEuler(this.euler);
    }
    // Chewing (camels chew the cud while resting) and the tail.
    const chew = (1 - walk) * (1 - drink) * (1 - fallHead) * (input.reducedMotion ? 0.5 : 1);
    this.euler.set(Math.max(0, Math.sin(time * 4.2)) * 0.07 * chew, 0, 0);
    this.bones[B.jaw].quaternion.setFromEuler(this.euler);
    const swish = Math.sin(time * 1.3) * 0.12 + Math.sin(time * 3.7) * 0.05 * smoothstep(0.6, 1, Math.sin(time * 0.31));
    this.euler.set(0.08 + walk * 0.1, 0, swish * (1 - fallHead * 0.8));
    this.bones[B.tail0].quaternion.setFromEuler(this.euler);
    this.euler.set(0.05, 0, swish * 0.6);
    this.bones[B.tail1].quaternion.setFromEuler(this.euler);
  }

  /** World home positions of the four feet, projected `lead` metres ahead. */
  private readonly homesBuf = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  private homesWorld(groundAt: (x: number, z: number) => number, lead: number): Vector3[] {
    for (let i = 0; i < 4; i++) {
      const h = this.homesBuf[i].set(FOOT_HOME[i][0], 0, FOOT_HOME[i][2]).applyMatrix4(this.group.matrixWorld);
      h.addScaledVector(this.fwd, lead);
      h.y = groundAt(h.x, h.z);
    }
    return this.homesBuf;
  }

  /** bone.quaternion = parentModel⁻¹ · model. */
  private setLocal(index: number, parentModel: Quaternion, model: Quaternion): void {
    this.qTmp.copy(parentModel).invert().multiply(model);
    this.bones[index].quaternion.copy(this.qTmp);
  }
}

export { BONES };
