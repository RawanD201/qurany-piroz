import * as THREE from 'three';
import { damp, smoothstep, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { EnvoyParty, EnvoyState, FrameContext } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, ROAD_EAST, meetingSeats, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { COAT_COLORS, camelGeometry, camelMaterial } from './camelModel';
import type { ColumnPose } from './column';
import { CAMEL, type Crowd, type Group, type Mover, SEATED, mover } from './crowd';
import { ROBE_COLORS, figureMaterial } from './figures';
import { seatedGeometry, travellerGeometry } from './pilgrim';

type Mode = 'hidden' | 'ride' | 'dismount' | 'seated' | 'leave' | 'away' | 'walk' | 'come' | 'fallen';

/** A rider on his camel, or somebody on foot. */
interface Actor extends Mover {
  party: EnvoyParty;
  /** Index into the camel and rider meshes (riders), or the walker mesh (on foot). */
  slot: number;
  onFoot: boolean;
  mode: Mode;
  /** Arc length along the road (0 at the meeting place, increasing eastwards). */
  s: number;
  lateral: number;
  /** The rider at his seat, once he has got down. */
  guest: Mover;
  speed: number;
  phase: number;
  walking: number;
  kneel: number;
  /** Seat at the meeting place (riders) or resting place (on foot). */
  seatX: number;
  seatZ: number;
  seatFace: number;
  /** Where the camel kneels while its rider sits. */
  restX: number;
  restZ: number;
  timer: number;
}

const START_S: Record<EnvoyParty, number> = { small: 110, suhayl: 110, abuJandal: 40 };
const ARRIVE_S = 14;
/** Where those who leave come onto the road. */
const LEAVE_S = 24;
const FADE_FROM = 150;
const FADE_TO = 230;

/**
 * Envoys and visitors coming from the direction of Makkah: shown as faceless,
 * robed riders on camels and, for Abu Jandal, a single figure on foot (the
 * fetters mentioned in Bukhari 2731 are not shown). The reports name several
 * envoys who came in turn; here one small party stands for them. All staging
 * is reconstruction.
 */
export class Envoys implements Group {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly camels: THREE.InstancedMesh;
  private readonly riders: THREE.InstancedMesh;
  private readonly walkers: THREE.InstancedMesh;
  private readonly camelGait: THREE.InstancedBufferAttribute;
  private readonly camelKneel: THREE.InstancedBufferAttribute;
  private readonly walkerWalk: THREE.InstancedBufferAttribute;
  private readonly actors: Actor[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly sc = new THREE.Vector3();
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly euler = new THREE.Euler();
  private readonly focus = new THREE.Vector3();
  private readonly pose: ColumnPose = { x: 0, z: 0, heading: 0, moving: true };

  constructor(private readonly opts: { shared: SharedUniforms; grid: HeightGrid }) {
    this.object.name = 'Envoys';
    const rng = createRng(2731);
    const riders = 6;
    const cg = camelGeometry(false, true);
    this.camelGait = new THREE.InstancedBufferAttribute(new Float32Array(riders * 2), 2);
    this.camelKneel = new THREE.InstancedBufferAttribute(new Float32Array(riders), 1);
    cg.setAttribute('aGait', this.camelGait);
    cg.setAttribute('aKneel', this.camelKneel);
    this.camels = new THREE.InstancedMesh(cg, camelMaterial(opts.shared, 'EnvoyCamels'), riders);
    const rg = seatedGeometry(false, true);
    rg.setAttribute('aWalk', new THREE.InstancedBufferAttribute(new Float32Array(riders * 2), 2));
    this.riders = new THREE.InstancedMesh(rg, figureMaterial(opts.shared, 'EnvoyRiders'), riders);
    const wg = travellerGeometry(false);
    this.walkerWalk = new THREE.InstancedBufferAttribute(new Float32Array(2 * 2), 2);
    wg.setAttribute('aWalk', this.walkerWalk);
    this.walkers = new THREE.InstancedMesh(wg, figureMaterial(opts.shared, 'EnvoyWalkers'), 2);
    for (const mesh of [this.camels, this.riders, this.walkers]) {
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.hotspot = 'envoys';
      // Instances move far from where they started: keep the raycast bounds global.
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, this.zero);
      this.object.add(mesh);
      this.pickables.push(mesh);
    }
    for (let i = 0; i < riders; i++) {
      this.camels.setColorAt(i, COAT_COLORS[(i * 3 + 1) % COAT_COLORS.length]);
      this.riders.setColorAt(i, ROBE_COLORS[(i * 5 + 2) % ROBE_COLORS.length]);
    }
    this.walkers.setColorAt(0, ROBE_COLORS[0]);
    this.walkers.setColorAt(1, ROBE_COLORS[3]);
    const { guests } = meetingSeats();
    const m = LOCATIONS.meeting;
    const mk = (party: EnvoyParty, slot: number, onFoot: boolean, k: number): Actor => ({
      party, slot, onFoot, mode: 'hidden', s: START_S[party], lateral: onFoot ? 0 : (k - 1) * 2.2, ...(onFoot ? mover() : mover(CAMEL, 0.2)), guest: mover(SEATED, 0.05),
      speed: onFoot ? 1.1 : 3.4, phase: rng() * 10, walking: 0, kneel: 0,
      seatX: onFoot ? m.x - 4.5 : guests[k].x, seatZ: onFoot ? m.z + 3.5 : guests[k].z, seatFace: onFoot ? Math.PI / 2 : guests[k].face,
      restX: m.x + 11 + k * 0.6, restZ: m.z - 7 + k * 3.6, timer: 0,
    });
    for (let k = 0; k < 3; k++) this.actors.push(mk('small', k, false, k));
    for (let k = 0; k < 3; k++) this.actors.push(mk('suhayl', 3 + k, false, k));
    this.actors.push(mk('abuJandal', 0, true, 0));
  }

  shown(): readonly Mover[] {
    return this.actors.flatMap((a): Mover[] => (a.mode === 'hidden' ? [] : a.mode === 'seated' ? [a, a.guest] : [a]));
  }

  /** Changes the state of one party (Suhayl's party takes Abu Jandal back with it when it departs). */
  setState(state: EnvoyState, party: EnvoyParty = 'small'): void {
    for (const a of this.actors) {
      if (a.party !== party && !(party === 'suhayl' && state === 'depart' && a.party === 'abuJandal' && a.mode !== 'hidden')) continue;
      switch (state) {
        case 'hidden':
          a.mode = 'hidden';
          break;
        case 'arrive':
          a.s = START_S[a.party] + (a.onFoot ? 0 : Math.abs(a.lateral) * 1.5);
          a.mode = a.onFoot ? 'walk' : 'ride';
          a.kneel = 0;
          this.onRoad(a);
          Object.assign(a.body, { x: this.pose.x, z: this.pose.z, yaw: this.pose.heading });
          a.fresh = true;
          break;
        case 'atMeeting':
          a.mode = a.onFoot ? 'fallen' : 'seated';
          a.kneel = 1;
          // On foot: at the resting place; riders: the camel kneels at its resting place, the rider sits.
          Object.assign(a.body, { x: a.onFoot ? a.seatX : a.restX, z: a.onFoot ? a.seatZ : a.restZ, yaw: a.onFoot ? a.seatFace : -Math.PI / 2 });
          Object.assign(a.guest.body, { x: a.seatX, z: a.seatZ, yaw: a.seatFace });
          a.fresh = a.guest.fresh = true;
          break;
        case 'depart':
          if (a.mode === 'hidden') break;
          a.mode = 'leave';
          a.s = LEAVE_S;
          a.timer = a.onFoot ? 0.8 : (Math.abs(a.lateral) / 2.2) * 0.8;
          break;
      }
    }
  }

  /** Clears every party. */
  hideAll(): void {
    for (const a of this.actors) a.mode = 'hidden';
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    let x = 0;
    let z = 0;
    let n = 0;
    for (const a of this.actors) {
      if (a.mode === 'hidden') continue;
      x += a.body.x;
      z += a.body.z;
      n++;
    }
    if (n) {
      x /= n;
      z /= n;
    } else ({ x, z } = LOCATIONS.meeting);
    this.focus.set(x, sampleGrid(this.opts.grid, x, z) + 1.8, z);
    return out.copy(this.focus);
  }

  step(ctx: FrameContext, crowd: Crowd): void {
    const dt = ctx.dt;
    const { throng } = crowd;
    for (const a of this.actors) {
      if (a.mode === 'hidden') continue;
      const b = a.body;
      // Whoever kneels stays where he is.
      b.yields = a.kneel > 0.5 || a.mode === 'fallen' ? 0.02 : a.onFoot ? 1 : 0.2;
      let moving = false;
      if (a.mode === 'ride' || a.mode === 'walk') {
        a.s = Math.max(ARRIVE_S, a.s - a.speed * dt);
        this.onRoad(a);
        moving = a.s > ARRIVE_S;
        if (moving) crowd.keepUp(b, this.pose, a.speed, dt);
        else {
          a.mode = a.onFoot ? 'come' : 'dismount';
          a.timer = 0;
        }
      } else if (a.mode === 'come') {
        moving = this.go(a, a.seatX, a.seatZ, 2, dt, crowd);
        if (!moving) a.mode = 'fallen';
      } else if (a.mode === 'fallen') throng.turn(b, b.yaw + wrapAngle(a.seatFace - b.yaw) * damp(3, dt));
      else if (a.mode === 'dismount') {
        // The camel walks to its resting place and kneels; the rider takes a seat.
        moving = a.kneel === 0 && this.go(a, a.restX, a.restZ, 1.3, dt, crowd);
        if (!moving) {
          throng.turn(b, b.yaw + wrapAngle(-Math.PI / 2 - b.yaw) * damp(2, dt));
          a.kneel = Math.min(1, a.kneel + dt * 0.5);
          if (a.kneel >= 1) {
            a.mode = 'seated';
            Object.assign(a.guest.body, { x: a.seatX, z: a.seatZ, yaw: a.seatFace });
          }
        }
      } else if (a.mode === 'leave') {
        // The camel gets up, and goes onto the road from where it is.
        if (a.timer > 0) a.timer -= dt;
        else if (a.kneel > 0) a.kneel = Math.max(0, a.kneel - dt * 0.6);
        else {
          moving = true;
          this.onRoad(a, true);
          if (Math.hypot(this.pose.x - b.x, this.pose.z - b.z) < 1.4 || !this.go(a, this.pose.x, this.pose.z, 1.4, dt, crowd)) a.mode = 'away';
        }
      } else if (a.mode === 'away') {
        a.s += (a.onFoot ? 1.2 : 1.3) * dt;
        this.onRoad(a, true);
        moving = crowd.keepUp(b, this.pose, a.onFoot ? 1.2 : 1.3, dt);
        if (a.s >= FADE_TO) a.mode = 'hidden';
      }
      a.walking += ((moving ? 1 : 0) - a.walking) * damp(5, dt);
      if (moving) a.phase += dt * (a.onFoot ? 5 : 4.2);
    }
  }

  write(): void {
    const g = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    for (let i = 0; i < this.camels.count; i++) {
      this.camels.setMatrixAt(i, this.zero);
      this.riders.setMatrixAt(i, this.zero);
    }
    for (let i = 0; i < this.walkers.count; i++) this.walkers.setMatrixAt(i, this.zero);
    for (const a of this.actors) {
      if (a.mode === 'hidden') continue;
      const { x, z, yaw } = a.body;
      const y = g(x, z);
      const alpha = a.mode === 'away' ? 1 - smoothstep(FADE_FROM, FADE_TO, a.s) : 1;
      this.sc.setScalar(Math.max(0.001, alpha));
      if (a.onFoot) {
        const fallen = a.mode === 'fallen';
        // On foot: an unsteady walk; once arrived, he is shown kneeling low among the believers.
        const stagger = a.walking > 0.5 ? Math.sin(a.phase * 0.5) * 0.08 : 0;
        this.euler.set(fallen ? 0.35 : 0, yaw, stagger, 'YXZ');
        this.q.setFromEuler(this.euler);
        this.v.set(x, y - (fallen ? 0.45 : 0), z);
        this.m.compose(this.v, this.q, this.sc);
        this.walkers.setMatrixAt(a.slot, this.m);
        this.walkerWalk.setXY(a.slot, a.phase, a.walking);
        continue;
      }
      this.q.setFromAxisAngle(this.up, yaw);
      this.v.set(x, y, z);
      this.m.compose(this.v, this.q, this.sc);
      this.camels.setMatrixAt(a.slot, this.m);
      this.camelGait.setXY(a.slot, a.phase, a.walking);
      this.camelKneel.setX(a.slot, a.kneel);
      if (a.mode === 'seated') {
        const s = a.guest.body;
        this.q.setFromAxisAngle(this.up, s.yaw);
        this.v.set(s.x, g(s.x, s.z), s.z);
      } else this.v.set(x, y + 1.93 - a.kneel * 1.0, z);
      this.m.compose(this.v, this.q, this.sc);
      this.riders.setMatrixAt(a.slot, this.m);
    }
    this.camels.instanceMatrix.needsUpdate = true;
    this.riders.instanceMatrix.needsUpdate = true;
    this.walkers.instanceMatrix.needsUpdate = true;
    this.camelGait.needsUpdate = true;
    this.camelKneel.needsUpdate = true;
    this.walkerWalk.needsUpdate = true;
  }

  /** Goes to (x, z) round whoever and whatever is in the way; returns true while still on the way. */
  private go(a: Actor, x: number, z: number, speed: number, dt: number, crowd: Crowd): boolean {
    const b = a.body;
    const d = Math.hypot(x - b.x, z - b.z);
    if (d < 0.3 || (d < 3 && b.stuck > 2) || b.stuck > 15) {
      crowd.throng.rest(b);
      return false;
    }
    const [x0, z0] = [b.x, b.z];
    crowd.throng.walk(b, x, z, speed, dt);
    if (a.onFoot && Math.hypot(b.x - x0, b.z - z0) > dt * 0.2) crowd.throng.turn(b, b.yaw + wrapAngle(Math.atan2(b.x - x0, b.z - z0) - b.yaw) * damp(6, dt));
    return true;
  }

  /** The place on the road at arc length a.s from the meeting place, facing the direction of travel. */
  private onRoad(a: Actor, outward = false): void {
    const p = pointOnPolyline(ROAD_EAST, a.s);
    this.pose.x = p.x - p.tz * a.lateral;
    this.pose.z = p.z + p.tx * a.lateral;
    this.pose.heading = outward ? Math.atan2(p.tx, p.tz) : Math.atan2(-p.tx, -p.tz);
  }

  dispose(): void {
    for (const mesh of [this.camels, this.riders, this.walkers]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    }
    this.object.removeFromParent();
  }
}
