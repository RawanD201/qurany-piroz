import * as THREE from 'three';
import { clamp01, damp, smoothstep, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { EnvoyParty, EnvoyState, FrameContext } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, ROAD_EAST, meetingSeats, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { COAT_COLORS, camelGeometry, camelMaterial } from './camelModel';
import { ROBE_COLORS, figureMaterial } from './figures';
import { seatedGeometry, travellerGeometry } from './pilgrim';

type Mode = 'hidden' | 'ride' | 'dismount' | 'seated' | 'leave' | 'walk' | 'fallen';

interface Actor {
  party: EnvoyParty;
  /** Index into the camel and rider meshes (riders), or the walker mesh (on foot). */
  slot: number;
  onFoot: boolean;
  mode: Mode;
  /** Arc length along the road (0 at the meeting place, increasing eastwards). */
  s: number;
  lateral: number;
  x: number;
  z: number;
  heading: number;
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
const FADE_FROM = 150;
const FADE_TO = 230;

/**
 * Envoys and visitors coming from the direction of Makkah: shown as faceless,
 * robed riders on camels and, for Abu Jandal, a single figure on foot (the
 * fetters mentioned in Bukhari 2731 are not shown). The reports name several
 * envoys who came in turn; here one small party stands for them. All staging
 * is reconstruction.
 */
export class Envoys {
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
      party, slot, onFoot, mode: 'hidden', s: START_S[party], lateral: onFoot ? 0 : (k - 1) * 2.2, x: 0, z: 0, heading: 0,
      speed: onFoot ? 1.1 : 3.4, phase: rng() * 10, walking: 0, kneel: 0,
      seatX: onFoot ? m.x - 4.5 : guests[k].x, seatZ: onFoot ? m.z + 3.5 : guests[k].z, seatFace: onFoot ? Math.PI / 2 : guests[k].face,
      restX: m.x + 11 + k * 0.6, restZ: m.z - 7 + k * 3.6, timer: 0,
    });
    for (let k = 0; k < 3; k++) this.actors.push(mk('small', k, false, k));
    for (let k = 0; k < 3; k++) this.actors.push(mk('suhayl', 3 + k, false, k));
    this.actors.push(mk('abuJandal', 0, true, 0));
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
          break;
        case 'atMeeting':
          a.mode = a.onFoot ? 'fallen' : 'seated';
          a.kneel = 1;
          // On foot: at the resting place; riders: the camel kneels at its resting place, the rider sits.
          a.x = a.onFoot ? a.seatX : a.restX;
          a.z = a.onFoot ? a.seatZ : a.restZ;
          a.heading = a.onFoot ? a.seatFace : -Math.PI / 2;
          break;
        case 'depart':
          if (a.mode === 'hidden') break;
          a.mode = 'leave';
          a.s = ARRIVE_S;
          a.kneel = 0;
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
    return out.copy(this.focus);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const g = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    let fx = 0;
    let fz = 0;
    let n = 0;
    for (let i = 0; i < this.camels.count; i++) {
      this.camels.setMatrixAt(i, this.zero);
      this.riders.setMatrixAt(i, this.zero);
    }
    for (let i = 0; i < this.walkers.count; i++) this.walkers.setMatrixAt(i, this.zero);

    for (const a of this.actors) {
      if (a.mode === 'hidden') continue;
      let moving = false;
      let alpha = 1;
      if (a.mode === 'ride' || a.mode === 'walk') {
        a.s = Math.max(ARRIVE_S, a.s - a.speed * dt);
        this.placeOnRoad(a);
        moving = a.s > ARRIVE_S;
        if (!moving) {
          a.mode = a.onFoot ? 'fallen' : 'dismount';
          a.timer = 0;
        }
      } else if (a.mode === 'dismount') {
        // The camel walks to its resting place and kneels; the rider takes a seat.
        const dx = a.restX - a.x;
        const dz = a.restZ - a.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.3) {
          const st = Math.min(d, 1.3 * dt);
          a.x += (dx / d) * st;
          a.z += (dz / d) * st;
          a.heading += wrapAngle(Math.atan2(dx, dz) - a.heading) * damp(3, dt);
          moving = true;
        } else {
          a.kneel = Math.min(1, a.kneel + dt * 0.5);
          if (a.kneel >= 1) a.mode = 'seated';
        }
      } else if (a.mode === 'leave') {
        if (a.timer > 0) a.timer -= dt;
        else {
          a.s += (a.onFoot ? 1.2 : 1.3) * dt;
          this.placeOnRoad(a, true);
          moving = true;
          alpha = 1 - smoothstep(FADE_FROM, FADE_TO, a.s);
          if (alpha <= 0.001) {
            a.mode = 'hidden';
            continue;
          }
        }
      }
      a.walking += ((moving ? 1 : 0) - a.walking) * damp(5, dt);
      if (moving) a.phase += dt * (a.onFoot ? 5 : 4.2);
      const y = g(a.x, a.z);
      const scale = Math.max(0.001, alpha);
      this.sc.setScalar(scale);
      if (a.onFoot) {
        const fallen = a.mode === 'fallen';
        // On foot: an unsteady walk; once arrived, he is shown kneeling low among the believers.
        const stagger = moving ? Math.sin(a.phase * 0.5) * 0.08 : 0;
        this.euler.set(fallen ? 0.35 : 0, fallen ? a.seatFace : a.heading, stagger, 'YXZ');
        this.q.setFromEuler(this.euler);
        if (fallen) {
          a.x += (a.seatX - a.x) * damp(1.5, dt);
          a.z += (a.seatZ - a.z) * damp(1.5, dt);
        }
        this.v.set(a.x, y - (fallen ? 0.45 : 0), a.z);
        this.m.compose(this.v, this.q, this.sc);
        this.walkers.setMatrixAt(a.slot, this.m);
        this.walkerWalk.setXY(a.slot, a.phase, a.walking);
      } else {
        const seated = a.mode === 'seated';
        this.q.setFromAxisAngle(this.up, a.heading);
        this.v.set(a.x, y, a.z);
        this.m.compose(this.v, this.q, this.sc);
        this.camels.setMatrixAt(a.slot, this.m);
        this.camelGait.setXY(a.slot, a.phase, a.walking);
        this.camelKneel.setX(a.slot, a.kneel);
        if (seated) {
          this.q.setFromAxisAngle(this.up, a.seatFace);
          this.v.set(a.seatX, g(a.seatX, a.seatZ), a.seatZ);
          this.m.compose(this.v, this.q, this.sc);
        } else {
          this.v.set(a.x, y + 1.93 - a.kneel * 1.0, a.z);
          this.m.compose(this.v, this.q, this.sc);
        }
        this.riders.setMatrixAt(a.slot, this.m);
      }
      fx += a.x;
      fz += a.z;
      n++;
    }
    if (n) this.focus.set(fx / n, g(fx / n, fz / n) + 1.8, fz / n);
    else this.focus.set(LOCATIONS.meeting.x, g(LOCATIONS.meeting.x, LOCATIONS.meeting.z) + 1.8, LOCATIONS.meeting.z);
    this.camels.instanceMatrix.needsUpdate = true;
    this.riders.instanceMatrix.needsUpdate = true;
    this.walkers.instanceMatrix.needsUpdate = true;
    this.camelGait.needsUpdate = true;
    this.camelKneel.needsUpdate = true;
    this.walkerWalk.needsUpdate = true;
  }

  /** Position on the road (arc length a.s from the meeting place), facing the direction of travel. */
  private placeOnRoad(a: Actor, outward = false): void {
    const p = pointOnPolyline(ROAD_EAST, a.s);
    const lat = a.lateral * clamp01((a.s - ARRIVE_S) / 20 + 0.3);
    a.x = p.x - p.tz * lat;
    a.z = p.z + p.tx * lat;
    a.heading = outward ? Math.atan2(p.tx, p.tz) : Math.atan2(-p.tx, -p.tz);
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
