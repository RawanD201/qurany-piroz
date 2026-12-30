import * as THREE from 'three';
import { clamp01, damp } from '../../core/math';
import { createRng } from '../../core/noise';
import { CAMEL, CAMEL_TOP, PERSON, inTheWay, type Body, type Embodied, type Visitor } from '../../controls/solid/bodies';
import type { FrameContext, GroupId, GroupStates, WorldSystem } from '../../core/types';
import { COURT, ENVOY_PATH, SHEBA, alongPath, beyondPath, cx, facingYaw, pathLength, sx } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { CAMEL_HIP, CAMEL_LEGS, camelParts } from './camel';
import { COUNCIL_ROBES, COURT_ROBES, SHEBA_ROBES, chestGeometry, figureMaterial, seatedGeometry, staffGeometry, standingGeometry } from './figures';

interface Member {
  x: number;
  z: number;
  /** Height of the ground under the feet. */
  y: number;
  yaw: number;
  seated: boolean;
  color: THREE.Color;
  walk: number;
  phase: number;
  bow: number;
  /** 0..1 slow bowing oscillation amplitude (people facing the sunrise). */
  bowCycle: number;
  carry: boolean;
  staff: boolean;
  /** Patrol between two points (with pauses), or null. */
  patrol: { ax: number; az: number; bx: number; bz: number; t: number; speed: number; pause: number; toB: boolean; waited: number } | null;
  /** Follow a path: distance behind the leader and lateral offset. */
  follow: { behind: number; side: number } | null;
}

interface Camel {
  root: THREE.Group;
  legs: THREE.Object3D[];
  behind: number;
  side: number;
  x: number;
  z: number;
  yaw: number;
  walk: number;
  phase: number;
}

/** Envoys walk this far along their route in a chapter. */
const ENVOY_WALK = 72;
const ENVOY_SPEED = 1.5;
/** Those on the way walk side by side, each on a line of their own (m from its middle). */
const LANE = { first: 1.5, apart: 0.6 };
/** Who finds the visitor in front of them turns back after this long (s). */
const PATIENCE = 2;

/**
 * All silhouette groups: the people of Sheba, the Queen's chieftains, Solomon's
 * courtiers, the envoys with their present, and the Queen's attendants. Every
 * figure is a faceless silhouette; numbers, positions, dress and movement are
 * artistic reconstruction. (The Quran mentions the chieftains (27:29, 27:32),
 * the envoys and the present (27:35–36) and Solomon's chiefs (27:38) without
 * describing them.)
 */
export class Crowds implements WorldSystem, Embodied {
  readonly object = new THREE.Group();
  /** Everybody who is there now, the camels and the chests on the ground included. */
  readonly bodies: Body[] = [];
  readonly pickables: THREE.Object3D[] = [];
  private readonly standing: THREE.InstancedMesh;
  private readonly seated: THREE.InstancedMesh;
  private readonly chests: THREE.InstancedMesh;
  private readonly staffs: THREE.InstancedMesh;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly bowAttr: THREE.InstancedBufferAttribute;
  private readonly seatWalkAttr: THREE.InstancedBufferAttribute;
  private readonly seatBowAttr: THREE.InstancedBufferAttribute;
  private readonly groups: { [G in GroupId]?: Member[] } = {};
  private readonly states: GroupStates = { sheba: 'hidden', advisers: 'hidden', courtiers: 'hidden', envoys: 'hidden', attendants: 'hidden', birds: 'scattered' };
  private readonly camels: Camel[] = [];
  private readonly dummy = new THREE.Object3D();
  private envoyU = 0;
  private envoyDir: 1 | -1 = 1;
  private envoyMoving = false;
  private readonly envoyLen = pathLength(ENVOY_PATH);
  private readonly returnPath: Array<[number, number]>;
  /** Supplied by the App: where the Queen is along the procession route and the route. */
  attendantsLeader: () => { path: Array<[number, number]>; u: number; moving: boolean } | null = () => null;
  /** Supplied by the App: whether there is room to stand there. */
  room: (x: number, z: number) => boolean = () => true;
  /** Supplied by the App: the visitor on foot. People stop before them. */
  visitor: Visitor | null = null;
  /** Supplied by the App: walkable height. */
  private readonly ground: (x: number, z: number) => number;
  private readonly chestSpots: Array<[number, number]> = [
    [cx(-3), 10],
    [cx(-1), 10.4],
    [cx(1), 10.4],
    [cx(3), 10],
  ];

  constructor(opts: { shared: SharedUniforms; ground: (x: number, z: number) => number }) {
    this.object.name = 'Crowds';
    this.ground = opts.ground;
    const max = 90;
    this.standing = new THREE.InstancedMesh(standingGeometry(), figureMaterial(opts.shared, 'Figures'), max);
    this.seated = new THREE.InstancedMesh(seatedGeometry(), figureMaterial(opts.shared, 'SeatedFigures'), 24);
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2);
    this.bowAttr = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
    this.seatWalkAttr = new THREE.InstancedBufferAttribute(new Float32Array(24 * 2), 2);
    this.seatBowAttr = new THREE.InstancedBufferAttribute(new Float32Array(24), 1);
    this.standing.geometry.setAttribute('aWalk', this.walkAttr);
    this.standing.geometry.setAttribute('aBow', this.bowAttr);
    this.seated.geometry.setAttribute('aWalk', this.seatWalkAttr);
    this.seated.geometry.setAttribute('aBow', this.seatBowAttr);
    this.chests = new THREE.InstancedMesh(chestGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), 8);
    this.staffs = new THREE.InstancedMesh(staffGeometry(), new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.8 }), 16);
    for (const m of [this.standing, this.seated, this.chests, this.staffs]) {
      m.frustumCulled = false;
      m.castShadow = true;
      m.receiveShadow = true;
      m.count = 0;
      this.object.add(m);
    }
    this.standing.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.seated.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(24 * 3), 3);
    this.standing.userData.hotspot = 'courtiers';
    this.standing.userData.resolveHotspot = (p: THREE.Vector3) => this.hotspotAt(p.x, p.z);
    this.seated.userData.hotspot = 'advisers';
    this.chests.userData.hotspot = 'gift';
    this.pickables.push(this.standing, this.seated, this.chests);
    // Back the way they came, and on along the road.
    const [endX, endZ] = COURT.road[COURT.road.length - 1];
    this.returnPath = [...[...ENVOY_PATH].reverse(), [cx(endX), endZ]];
    this.buildCamels();
  }

  // ---------------------------------------------------------------- camels

  private buildCamels(): void {
    const hide = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    const shape = camelParts();
    for (let k = 0; k < 2; k++) {
      const root = new THREE.Group();
      root.name = 'Camel';
      const add = (g: THREE.BufferGeometry, to: THREE.Object3D) => {
        const mesh = new THREE.Mesh(g, hide);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        to.add(mesh);
      };
      add(shape.body, root);
      const legs = CAMEL_LEGS.map(([lx, lz]) => {
        const pivot = new THREE.Group();
        pivot.position.set(lx, CAMEL_HIP, lz);
        add(lz > 0 ? shape.front : shape.back, pivot);
        root.add(pivot);
        return pivot;
      });
      root.traverse((o) => (o.userData.hotspot = 'gift'));
      root.visible = false;
      this.object.add(root);
      this.pickables.push(root);
      this.camels.push({ root, legs, behind: 8 + k * 4, side: k === 0 ? -0.9 : 0.9, x: 0, z: 0, yaw: 0, walk: 0, phase: k });
    }
  }

  // ---------------------------------------------------------------- formations

  get envoysVisible(): boolean {
    return this.states.envoys !== 'hidden';
  }

  get crowdLevel(): number {
    let n = 0;
    for (const list of Object.values(this.groups)) for (const m of list ?? []) if (m.walk > 0.3) n++;
    return clamp01(n / 8);
  }

  /** Centre of the envoys' column (for the camera). */
  envoyFocus(out: THREE.Vector3): THREE.Vector3 {
    const p = this.envoyDir > 0 ? alongPath(ENVOY_PATH, this.envoyU - 3) : alongPath(this.returnPath, this.envoyU - 3);
    return out.set(p.x, this.ground(p.x, p.z) + 1.4, p.z);
  }

  setState<G extends GroupId>(group: G, state: GroupStates[G]): void {
    if (group === 'birds') return; // handled by Birds
    this.states[group] = state;
    const rng = createRng(group.length * 97 + String(state).length * 13);
    const list: Member[] = [];
    const robes = group === 'advisers' ? COUNCIL_ROBES : group === 'sheba' || group === 'attendants' ? SHEBA_ROBES : COURT_ROBES;
    const mk = (x: number, z: number, yaw: number, extra: Partial<Member> = {}): Member => ({
      x,
      z,
      y: this.ground(x, z),
      yaw,
      seated: false,
      color: robes[Math.floor(rng() * robes.length)],
      walk: 0,
      phase: rng() * 6.28,
      bow: 0,
      bowCycle: 0,
      carry: false,
      staff: false,
      patrol: null,
      follow: null,
      ...extra,
    });
    const S = SHEBA;
    switch (group) {
      case 'sheba': {
        if (state === 'hidden') break;
        for (const s of [-1, 1]) {
          list.push(mk(sx(s * 6), 36, 0, { staff: true }));
          list.push(mk(sx(s * 8.6), 11.6, 0, { staff: true }));
        }
        if (state === 'sunrise') {
          for (let row = 0; row < 2; row++) {
            for (let k = 0; k < 8; k++) {
              list.push(mk(sx(27 + row * 2.2), -24 + k * 2.4 + row * 0.6, Math.PI / 2, { bowCycle: 0.5 + rng() * 0.4, phase: rng() * 6 }));
            }
          }
        } else {
          for (let k = 0; k < 14; k++) {
            const side = k % 2 === 0 ? -1 : 1;
            rng();
            const ax = sx(side * (LANE.first + Math.floor(k / 2) * LANE.apart));
            const az = 64 + rng() * 120;
            const bz = az + 30 + rng() * 80;
            list.push(mk(ax, az, 0, { patrol: { ax, az, bx: ax, bz, t: rng(), speed: 0.8 + rng() * 0.4, pause: rng() * 3, toB: rng() < 0.5, waited: 0 } }));
          }
          for (let k = 0; k < 8; k++) {
            const side = k % 2 === 0 ? -1 : 1;
            list.push(mk(sx(side * (16 + rng() * 120)), 70 + rng() * 220, rng() * 6.28, { bow: 0.55 + rng() * 0.3 }));
          }
          list.push(mk(sx(-12), 22, 0.8), mk(sx(-10.9), 22.7, -2.3), mk(sx(14), 18, -0.6), mk(sx(15.1), 18.9, 2.4));
        }
        break;
      }
      case 'advisers': {
        if (state === 'hidden') break;
        const zs = [-31, -27, -23, -19, -15];
        for (const z of zs) {
          list.push(mk(sx(S.benchX[0]), z, Math.PI / 2, { seated: true }));
          list.push(mk(sx(S.benchX[1]), z, -Math.PI / 2, { seated: true }));
        }
        list.push(mk(sx(-7.6), -36.6, 0.3, { staff: true }), mk(sx(7.6), -36.6, -0.3, { staff: true }));
        list.push(mk(sx(-5.5), 7, Math.PI, { staff: true }), mk(sx(5.5), 7, Math.PI, { staff: true }));
        break;
      }
      case 'courtiers': {
        if (state === 'courtyard') {
          for (let k = 0; k < 8; k++) {
            list.push(mk(cx(-5.5), 6 + k * 2.2, Math.PI / 2), mk(cx(5.5), 6 + k * 2.2, -Math.PI / 2));
          }
          list.push(mk(cx(-11), -5.5, 0), mk(cx(11), -5.5, 0), mk(cx(-16), -5.5, 0), mk(cx(16), -5.5, 0));
        } else if (state === 'hall') {
          for (let z = -52; z <= -20; z += 4) {
            list.push(mk(cx(-8.2), z, Math.PI / 2), mk(cx(8.2), z + 1.2, -Math.PI / 2));
          }
          list.push(mk(cx(-5), -15, Math.PI, { staff: true }), mk(cx(5), -15, Math.PI, { staff: true }));
        } else if (state === 'glassHall') {
          for (let k = 0; k < 7; k++) {
            const x = cx(-117 + k * 5.4);
            list.push(mk(x, 64.4, Math.PI), mk(x + 2, 13.6, 0));
          }
        }
        break;
      }
      case 'envoys': {
        if (state === 'hidden') break;
        for (let k = 0; k < 8; k++) {
          const row = Math.floor(k / 2);
          const side = k % 2 === 0 ? -0.8 : 0.8;
          const m = mk(0, 0, 0, { follow: { behind: row * 1.7, side }, carry: k < 4 && state !== 'presenting' });
          if (state === 'presenting') {
            m.x = cx(-3 + (k % 4) * 2);
            m.z = 18 + Math.floor(k / 4) * 3;
            m.yaw = Math.PI;
            m.follow = null;
          }
          list.push(m);
        }
        this.envoyDir = state === 'returning' ? -1 : 1;
        this.envoyMoving = state === 'arriving' || state === 'returning';
        this.envoyU = state === 'arriving' ? this.envoyLen - ENVOY_WALK : state === 'returning' ? this.envoyLen - 96 : this.envoyLen;
        break;
      }
      case 'attendants': {
        if (state === 'hidden') break;
        for (let k = 0; k < 8; k++) {
          const row = Math.floor(k / 2);
          const side = k % 2 === 0 ? -0.9 : 0.9;
          const m = mk(0, 0, 0, { follow: { behind: 3.2 + row * 1.6, side } });
          if (state === 'glassHall') {
            m.x = cx(-72.6 + Math.floor(k / 4) * 1.4);
            m.z = 34.5 + (k % 4) * 2.2;
            m.yaw = -Math.PI / 2;
            m.follow = null;
          }
          list.push(m);
        }
        break;
      }
    }
    for (const m of list) if (!m.seated && !m.patrol && !m.follow) this.settle(m);
    this.groups[group] = list;
    // Settled formations: place followers now.
    if (group === 'envoys' || group === 'attendants') this.updateFollowers(0, true);
    this.enter();
  }

  /** Moves somebody to the nearest place where they have room: not in a tree, against a column or on a kerb. */
  private settle(m: Member): void {
    const { x, z } = m;
    for (let r = 0; r < 4; r += 0.15) {
      for (let k = 0; k < (r > 0 ? 16 : 1); k++) {
        const a = (k / 16) * Math.PI * 2;
        const [px, pz] = [x + Math.cos(a) * r, z + Math.sin(a) * r];
        if (!this.room(px, pz)) continue;
        m.x = px;
        m.z = pz;
        m.y = this.ground(px, pz);
        return;
      }
    }
  }

  /** Whether the visitor stands before any of the Queen's attendants, so that she waits too. */
  get attendantsHeld(): boolean {
    const lead = this.attendantsLeader();
    if (!lead || !this.visitor) return false;
    return (this.groups.attendants ?? []).some((m) => {
      if (!m.follow) return false;
      const p = beyondPath(lead.path, lead.u - m.follow.behind);
      return inTheWay(this.visitor, m.x, m.z, p.dx, p.dz);
    });
  }

  /** The same for the envoys and their camels. */
  private envoysHeld(path: Array<[number, number]>): boolean {
    const v = this.visitor;
    if (!v) return false;
    for (const m of this.groups.envoys ?? []) {
      if (!m.follow) continue;
      const p = beyondPath(path, this.envoyU - m.follow.behind);
      if (inTheWay(v, m.x, m.z, p.dx, p.dz)) return true;
    }
    return this.camels.some((c) => {
      const [dx, dz] = [Math.sin(c.yaw), Math.cos(c.yaw)];
      return CAMEL.some(([ahead, r]) => inTheWay(v, c.x + dx * ahead, c.z + dz * ahead, dx, dz, r));
    });
  }

  /** Enters everybody with the room they take up. */
  private enter(): void {
    const { bodies } = this;
    let n = 0;
    const post = (x: number, z: number, r: number, y0: number, h: number): void => {
      const b = (bodies[n++] ??= { x, z, r, y0, y1: 0 });
      b.x = x;
      b.z = z;
      b.r = r;
      b.y0 = y0;
      b.y1 = y0 + h;
    };
    for (const list of Object.values(this.groups)) {
      for (const m of list ?? []) {
        // Whoever sits has the knees in front.
        if (m.seated) post(m.x + Math.sin(m.yaw) * 0.42, m.z + Math.cos(m.yaw) * 0.42, 0.26, m.y, 0.7);
        post(m.x, m.z, PERSON.r, m.y, m.seated ? 1.45 : m.carry ? 2.25 : PERSON.h);
      }
    }
    for (const c of this.camels) {
      if (!c.root.visible) continue;
      for (const [ahead, r] of CAMEL) post(c.x + Math.sin(c.yaw) * ahead, c.z + Math.cos(c.yaw) * ahead, r, c.root.position.y, CAMEL_TOP);
    }
    if (this.states.envoys === 'presenting') for (const [x, z] of this.chestSpots) post(x, z, 0.3, this.ground(x, z), 0.42);
    bodies.length = n;
  }

  private updateFollowers(dt: number, snap: boolean): void {
    // Envoys.
    const env = this.groups.envoys ?? [];
    const path = this.envoyDir > 0 ? ENVOY_PATH : this.returnPath;
    const end = this.envoyDir > 0 ? this.envoyLen : pathLength(this.returnPath);
    const arrived = this.envoyU >= end - 0.01;
    const underway = this.envoyMoving && !arrived && !this.envoysHeld(path);
    if (underway) this.envoyU = Math.min(end, this.envoyU + ENVOY_SPEED * dt);
    for (const m of env) {
      if (!m.follow) continue;
      const p = beyondPath(path, this.envoyU - m.follow.behind);
      const tx = p.x - p.dz * m.follow.side;
      const tz = p.z + p.dx * m.follow.side;
      this.moveTo(m, tx, tz, p.dx, p.dz, dt, snap, underway);
    }
    for (const c of this.camels) {
      c.root.visible = env.length > 0;
      if (!c.root.visible) continue;
      if (this.states.envoys === 'presenting') {
        // On the paved way, clear of the grass and the cypresses.
        c.x = cx(c.side < 0 ? -4.5 : 4.5);
        c.z = 26;
        c.yaw = Math.PI;
        c.walk = 0;
      } else {
        const p = beyondPath(path, this.envoyU - c.behind);
        c.walk += ((underway ? 1 : 0) - c.walk) * damp(4, dt || 1);
        c.x = p.x - p.dz * c.side;
        c.z = p.z + p.dx * c.side;
        c.yaw = facingYaw(p.dx, p.dz);
        c.phase += dt * 3.2 * c.walk;
      }
      c.root.position.set(c.x, this.ground(c.x, c.z), c.z);
      c.root.rotation.y = c.yaw;
      c.root.position.y += Math.abs(Math.sin(c.phase)) * 0.05 * c.walk;
      c.legs.forEach((leg, i) => {
        // Camels pace: both legs of one side go forward together, the hind one a little ahead.
        const side = i % 2 === 0 ? 0 : Math.PI;
        leg.rotation.x = Math.sin(c.phase + side + (i > 1 ? 0.5 : 0)) * 0.3 * c.walk;
      });
    }
    // Attendants follow the Queen.
    const att = this.groups.attendants ?? [];
    const lead = this.attendantsLeader();
    for (const m of att) {
      if (!m.follow) continue;
      if (!lead) continue;
      const p = beyondPath(lead.path, lead.u - m.follow.behind);
      const tx = p.x - p.dz * m.follow.side;
      const tz = p.z + p.dx * m.follow.side;
      this.moveTo(m, tx, tz, p.dx, p.dz, dt, snap, lead.moving);
    }
  }

  private moveTo(m: Member, tx: number, tz: number, dx: number, dz: number, dt: number, snap: boolean, moving: boolean): void {
    if (snap) {
      m.x = tx;
      m.z = tz;
    } else {
      const k = damp(6, dt);
      m.x += (tx - m.x) * k;
      m.z += (tz - m.z) * k;
    }
    m.yaw = facingYaw(dx, dz);
    m.walk += ((moving ? 1 : 0) - m.walk) * (snap ? 1 : damp(5, dt));
    m.phase += dt * 5.2 * m.walk;
  }

  /** To and fro on the way, with pauses. */
  private patrol(m: Member, p: NonNullable<Member['patrol']>, dt: number): void {
    const [dx, dz] = [p.bx - p.ax, p.bz - p.az];
    const way = p.toB ? 1 : -1;
    const held = p.pause <= 0 && inTheWay(this.visitor, m.x, m.z, dx * way, dz * way);
    p.waited = held ? p.waited + dt : 0;
    if (p.waited > PATIENCE) p.toB = !p.toB;
    if (p.pause > 0) p.pause -= dt;
    if (held || p.pause > 0) {
      m.walk += (0 - m.walk) * damp(5, dt);
      return;
    }
    p.t += (way * p.speed * dt) / Math.max(1, Math.hypot(dx, dz));
    if (p.t >= 1 || p.t <= 0) {
      p.t = Math.min(1, Math.max(0, p.t));
      p.toB = !p.toB;
      p.pause = 2 + Math.random() * 4;
    }
    m.x = p.ax + dx * p.t;
    m.z = p.az + dz * p.t;
    m.yaw = facingYaw(dx * (p.toB ? 1 : -1), dz * (p.toB ? 1 : -1));
    m.walk += (1 - m.walk) * damp(5, dt);
    m.phase += dt * 5.2 * p.speed;
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    this.updateFollowers(dt, false);
    const camX = ctx.camera.position.x;
    let ni = 0;
    let si = 0;
    let ci = 0;
    let ti = 0;
    const d = this.dummy;
    for (const [gid, list] of Object.entries(this.groups) as Array<[GroupId, Member[] | undefined]>) {
      if (!list) continue;
      for (const m of list) {
        // Only the place the camera is in.
        if ((m.x < 0) !== (camX < 0)) continue;
        if (m.patrol) this.patrol(m, m.patrol, dt);
        const bow = m.bowCycle > 0 ? m.bowCycle * (0.5 + 0.5 * Math.sin(ctx.time * 0.35 + m.phase)) : m.bow;
        const y = (m.y = this.ground(m.x, m.z));
        d.position.set(m.x, y, m.z);
        d.rotation.set(0, m.yaw, 0);
        d.updateMatrix();
        if (m.seated) {
          if (si >= this.seated.instanceMatrix.count) continue;
          this.seated.setMatrixAt(si, d.matrix);
          this.seated.setColorAt(si, m.color);
          this.seatWalkAttr.setXY(si, m.phase, 0);
          this.seatBowAttr.setX(si, bow);
          si++;
        } else {
          if (ni >= this.standing.instanceMatrix.count) continue;
          this.standing.setMatrixAt(ni, d.matrix);
          this.standing.setColorAt(ni, m.color);
          this.walkAttr.setXY(ni, m.phase, m.walk);
          this.bowAttr.setX(ni, bow);
          ni++;
        }
        if (m.carry && ci < this.chests.instanceMatrix.count) {
          // On the head, on a ring of cloth.
          d.position.set(m.x, y + 1.91, m.z);
          d.updateMatrix();
          this.chests.setMatrixAt(ci++, d.matrix);
        }
        if (m.staff && ti < this.staffs.instanceMatrix.count) {
          d.position.set(m.x, y, m.z);
          d.rotation.set(0, m.yaw, 0);
          d.translateX(0.3);
          d.translateZ(0.12);
          d.updateMatrix();
          this.staffs.setMatrixAt(ti++, d.matrix);
        }
      }
      if (gid === 'envoys' && this.states.envoys === 'presenting' && (camX < 0) === (cx(0) < 0)) {
        for (const [x, z] of this.chestSpots) {
          if (ci >= this.chests.instanceMatrix.count) break;
          d.position.set(x, this.ground(x, z) + 0.14, z);
          d.rotation.set(0, 0, 0);
          d.updateMatrix();
          this.chests.setMatrixAt(ci++, d.matrix);
        }
      }
    }
    this.standing.count = ni;
    this.seated.count = si;
    this.chests.count = ci;
    this.staffs.count = ti;
    this.standing.instanceMatrix.needsUpdate = true;
    this.seated.instanceMatrix.needsUpdate = true;
    this.chests.instanceMatrix.needsUpdate = true;
    this.staffs.instanceMatrix.needsUpdate = true;
    if (this.standing.instanceColor) this.standing.instanceColor.needsUpdate = true;
    if (this.seated.instanceColor) this.seated.instanceColor.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
    this.bowAttr.needsUpdate = true;
    this.seatWalkAttr.needsUpdate = true;
    this.seatBowAttr.needsUpdate = true;
    const visibleCamels = this.camels.some((c) => c.root.visible);
    if (visibleCamels && camX < 0) for (const c of this.camels) c.root.visible = false;
    this.enter();
  }

  /** The information panel for the figure nearest to (x, z) (used by picking). */
  hotspotAt(x: number, z: number): 'courtiers' | 'advisers' | 'gift' | 'sheba' | 'queen' {
    const map: Record<GroupId, 'courtiers' | 'advisers' | 'gift' | 'sheba' | 'queen'> = {
      sheba: 'sheba',
      advisers: 'advisers',
      courtiers: 'courtiers',
      envoys: 'gift',
      attendants: 'queen',
      birds: 'courtiers',
    };
    let best: GroupId = x < 0 ? 'sheba' : 'courtiers';
    let bd = Infinity;
    for (const [gid, list] of Object.entries(this.groups) as Array<[GroupId, Member[] | undefined]>) {
      for (const m of list ?? []) {
        const dd = Math.hypot(m.x - x, m.z - z);
        if (dd < bd) {
          bd = dd;
          best = gid;
        }
      }
    }
    return map[best];
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    for (const m of [this.standing, this.seated, this.chests, this.staffs]) m.dispose();
    this.object.removeFromParent();
  }
}

