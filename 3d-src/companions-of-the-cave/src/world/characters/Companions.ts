import * as THREE from 'three';
import { damp, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { CompanionsMode, FrameContext, WorldSystem } from '../../core/types';
import { type Bodies, PERSON_SHAPE, type Shape } from '../../controls/solid/bodies';
import { alongRoute, routePoint } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { ROBE_COLORS, figureGeometry, figureMaterial } from './figures';

/** Figures in the travelling group. A visual device only: the Quran reports differing claims about their number (18:22). */
const GROUP = 6;

/** The dog that walks with them, from its head to its tail. */
const DOG_SHAPE: Shape = [[0.35, 0.2], [0, 0.22], [-0.3, 0.2]];

interface Slot {
  /** Metres behind the leader along the route, and to the side. */
  back: number;
  side: number;
}

/**
 * The young men in the guided account: an indistinct group walking from the
 * city up the mountain path into the cave (18:10, 18:16), and later the one of
 * them sent to the city with the silver coin (18:19). Faceless silhouettes,
 * always shown from a distance; they are hidden once inside the cave, where
 * the sleepers are represented by the draped forms.
 */
export class Companions implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly walk: THREE.InstancedBufferAttribute;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.Material;
  private readonly slots: Slot[] = [];
  private mode: CompanionsMode = 'hidden';
  private u = 0;
  private tween: { from: number; to: number; t: number; dur: number } | null = null;
  private walkAmount = 0;
  private readonly phases: number[] = [];
  private readonly centre = new THREE.Vector3();
  /** Where the dog walks (beside the group). */
  readonly dogPos = new THREE.Vector3();
  dogYaw = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly p = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(
    shared: SharedUniforms,
    private readonly ground: (x: number, z: number) => number,
  ) {
    this.object.name = 'Companions';
    this.geometry = figureGeometry().clone();
    this.walk = new THREE.InstancedBufferAttribute(new Float32Array(GROUP * 2), 2);
    this.geometry.setAttribute('aWalk', this.walk);
    this.material = figureMaterial(shared, 'Companions');
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, GROUP);
    this.mesh.name = 'CompanionsGroup';
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'companions';
    const rng = createRng(1813);
    for (let i = 0; i < GROUP; i++) {
      this.slots.push({ back: Math.floor(i / 2) * 1.25 + (i % 2) * 0.45 + rng() * 0.3, side: (i % 2 === 0 ? -0.5 : 0.5) + (rng() - 0.5) * 0.25 });
      this.mesh.setColorAt(i, ROBE_COLORS[(i * 3) % ROBE_COLORS.length]);
      this.phases.push(rng() * Math.PI * 2);
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.object.visible = false;
  }

  get current(): CompanionsMode {
    return this.mode;
  }

  set(mode: CompanionsMode, u?: number, toU?: number, seconds?: number): void {
    this.mode = mode;
    this.object.visible = mode !== 'hidden';
    this.mesh.userData.hotspot = mode === 'messenger' ? 'coin' : 'companions';
    if (u !== undefined) this.u = u;
    this.tween = toU !== undefined && seconds !== undefined && seconds > 0 ? { from: this.u, to: toU, t: 0, dur: seconds } : null;
    if (toU !== undefined && (seconds === undefined || seconds <= 0)) this.u = toU;
    // At once, so that the camera finds them where they are.
    this.pose(0, 0);
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.centre);
  }

  update(ctx: FrameContext): void {
    this.pose(ctx.dt, ctx.realDt);
  }

  private pose(dt: number, realDt: number): void {
    if (this.mode === 'hidden') return;
    let du = 0;
    if (this.tween && dt > 0) {
      const tw = this.tween;
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      const e = tw.t;
      const prev = this.u;
      this.u = tw.from + (tw.to - tw.from) * e;
      du = this.u - prev;
      if (tw.t >= 1) this.tween = null;
    }
    const moving = dt > 0 && Math.abs(du) > 1e-7 ? 1 : 0;
    this.walkAmount += (moving - this.walkAmount) * damp(4, realDt);
    const count = this.mode === 'messenger' ? 1 : GROUP;
    this.mesh.count = count;
    this.centre.set(0, 0, 0);
    let shown = 0;
    for (let i = 0; i < count; i++) {
      const slot = this.mode === 'messenger' ? { back: 0, side: 0 } : this.slots[i];
      // The messenger walks from the cave towards the city; the group walks up towards the cave.
      const dir = this.mode === 'messenger' ? -1 : 1;
      const ui = alongRoute(this.u, -dir * slot.back);
      const r = routePoint(ui);
      const fx = r.dirX * dir;
      const fz = r.dirZ * dir;
      const len = Math.hypot(fx, fz) || 1;
      // The mouth is narrow: they draw closer together there, and so does the dog.
      const side = slot.side * (1 - 0.4 * smoothstep(-12, -4, r.z));
      const px = r.x + (-fz / len) * side;
      const pz = r.z + (fx / len) * side;
      // Hidden once well inside the dark of the cave.
      const hide = r.inside && pz > 1.6;
      this.p.set(px, this.ground(px, pz), pz);
      this.q.setFromAxisAngle(this.up, Math.atan2(-fx, -fz));
      this.s.setScalar(hide ? 0.0001 : 1);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.phases[i] += dt * 6.2 * this.walkAmount;
      this.walk.setXY(i, this.phases[i], this.walkAmount);
      if (!hide) {
        this.centre.add(this.p);
        shown++;
      }
      if (i === 0) {
        // The dog trots a little ahead and to the side.
        const d = routePoint(alongRoute(ui, dir * 1.6));
        const beside = 0.7 - 0.4 * smoothstep(-12, -4, d.z);
        this.dogPos.set(d.x + (fz / len) * beside, 0, d.z - (fx / len) * beside);
        this.dogPos.y = this.ground(this.dogPos.x, this.dogPos.z);
        this.dogYaw = Math.atan2(-fx, -fz);
      }
    }
    if (shown > 0) this.centre.multiplyScalar(1 / shown);
    else this.centre.set(0, this.ground(0, 2), 2);
    this.centre.y += 1.2;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walk.needsUpdate = true;
  }

  /** Where they are at this moment; `dog`: whether it walks with them. */
  enter(bodies: Bodies, dog: boolean): void {
    if (this.mode === 'hidden') return;
    for (let i = 0; i < this.mesh.count; i++) {
      this.mesh.getMatrixAt(i, this.m);
      this.m.decompose(this.p, this.q, this.s);
      if (this.s.x > 0.5) bodies.add(this, this.p.x, this.p.z, 0, PERSON_SHAPE, 1, this.p.y + 1.8);
    }
    if (dog) bodies.add(this, this.dogPos.x, this.dogPos.z, this.dogYaw, DOG_SHAPE, 1, this.dogPos.y + 0.9);
  }

  /** 0..1 walking intensity (for the dog's gait). */
  get walking(): number {
    return smoothstep(0.05, 0.6, this.walkAmount);
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
