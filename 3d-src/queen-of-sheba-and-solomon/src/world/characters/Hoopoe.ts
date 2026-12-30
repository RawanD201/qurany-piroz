import * as THREE from 'three';
import { clamp01, damp, smoothstep } from '../../core/math';
import type { Body, Embodied } from '../../controls/solid/bodies';
import type { FrameContext, HoopoeState, LetterState, WorldSystem } from '../../core/types';
import { HOOPOE_ARRIVE_PATH, HOOPOE_DELIVER_PATH, HOOPOE_DROP, PLACES, type P3, facingYaw } from '../layout';

const CINNAMON = new THREE.Color(0xd98a58);
const BLACK = new THREE.Color(0x1a1410);
const WHITE = new THREE.Color(0xf2ece0);
const NONE: readonly Body[] = [];
/** It hovers rather than fly closer than this to the camera (m). */
const KEEP_OFF = 0.8;

function coloured(g: THREE.BufferGeometry, fn: (x: number, y: number, z: number) => THREE.Color): THREE.BufferGeometry {
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const c = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

interface Flight {
  curve: THREE.CatmullRomCurve3;
  length: number;
  u: number;
  speed: number;
  /** Arc-length fraction at which the letter is released (or -1). */
  drop: number;
  then: HoopoeState;
}

/**
 * The hoopoe (27:20–28): a recognisable but simple model — cinnamon body, a
 * black-tipped crest, barred black-and-white wings and a long thin bill. It
 * never "speaks" in this experience: its report is shown only as the verses
 * (27:22–26).
 */
export class Hoopoe implements WorldSystem, Embodied {
  readonly object = new THREE.Group();
  private readonly body0: Body[] = [{ x: 0, z: 0, r: 0.16, y0: 0, y1: 0 }];
  readonly pickables: THREE.Object3D[] = [];
  state: HoopoeState = 'hidden';
  private readonly body = new THREE.Group();
  private readonly crest = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly wings: THREE.Object3D[] = [];
  private readonly mats: THREE.Material[] = [];
  private flight: Flight | null = null;
  private phase = 0;
  private flap = 0;
  private crestOpen = 0;
  private crestTimer = 2;
  private peckTimer = 3;
  private peck = 0;
  private readonly tmp = new THREE.Vector3();
  private readonly tan = new THREE.Vector3();
  /** Called when the letter is let fall, with the release position. */
  onDrop: (at: THREE.Vector3) => void = () => undefined;
  onFlap: () => void = () => undefined;

  constructor() {
    this.object.name = 'Hoopoe';
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
    this.mats.push(mat);
    const body = new THREE.SphereGeometry(0.07, 14, 10);
    body.scale(0.85, 0.8, 1.6);
    coloured(body, (_x, y, z) => (z < -0.06 && y > -0.02 ? BLACK.clone().lerp(CINNAMON, 0.3) : CINNAMON));
    const head = new THREE.SphereGeometry(0.048, 12, 10);
    coloured(head, () => CINNAMON);
    const bill = new THREE.CylinderGeometry(0.003, 0.009, 0.085, 6);
    bill.translate(0, 0.0425, 0);
    bill.rotateX(Math.PI / 2 + 0.25);
    coloured(bill, () => BLACK);
    const tail = new THREE.PlaneGeometry(0.075, 0.12, 1, 6);
    tail.rotateX(-Math.PI / 2);
    tail.translate(0, 0.01, -0.17);
    coloured(tail, (_x, _y, z) => (z > -0.2 && z < -0.17 ? WHITE : BLACK));
    const legs = new THREE.CylinderGeometry(0.006, 0.006, 0.06, 4);
    coloured(legs, () => BLACK);

    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(g, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    add(this.body, body, 0, 0, 0);
    add(this.body, tail, 0, 0, 0);
    add(this.body, legs, -0.025, -0.07, 0.01);
    add(this.body, legs, 0.025, -0.07, 0.01);
    this.head.position.set(0, 0.07, 0.1);
    add(this.head, head, 0, 0, 0);
    add(this.head, bill, 0, -0.005, 0.035);
    // Crest: a fan of feathers, orange with black tips.
    for (let k = 0; k < 8; k++) {
      const f = new THREE.ConeGeometry(0.012, 0.075, 4);
      f.translate(0, 0.0375, 0);
      f.scale(1, 1, 0.35);
      coloured(f, (_x, y) => (y > 0.058 ? BLACK : y > 0.05 ? WHITE : CINNAMON));
      const feather = new THREE.Mesh(f, mat);
      feather.userData.fan = (k / 7 - 0.5) * 1.5;
      feather.position.set(0, 0.03, -0.01 + (k - 3.5) * 0.008);
      this.crest.add(feather);
    }
    this.head.add(this.crest);
    this.body.add(this.head);
    // Wings: barred black and white.
    for (const s of [-1, 1]) {
      const g = new THREE.PlaneGeometry(0.2, 0.1, 8, 1);
      g.rotateX(-Math.PI / 2);
      g.translate((s * 0.2) / 2, 0, 0);
      coloured(g, (x) => (Math.floor(Math.abs(x) * 40) % 2 === 0 ? BLACK : WHITE));
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.045, 0.03, 0.0);
      const w = new THREE.Mesh(g, mat);
      w.castShadow = true;
      pivot.add(w);
      pivot.userData.side = s;
      this.body.add(pivot);
      this.wings.push(pivot);
    }
    this.body.scale.setScalar(1.35);
    this.object.add(this.body);
    this.object.traverse((o) => (o.userData.hotspot = 'hoopoe'));
    this.pickables.push(this.body);
    this.object.visible = false;
  }

  get flying(): boolean {
    return this.flight !== null;
  }

  focus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.object.position);
  }

  /** Where it sits; in the air it keeps out of the way itself. */
  get bodies(): readonly Body[] {
    if (!this.object.visible || this.flight) return NONE;
    const [b] = this.body0;
    const p = this.object.position;
    b.x = p.x;
    b.z = p.z;
    b.y0 = p.y - 0.12;
    b.y1 = p.y + 0.32;
    return this.body0;
  }

  /** Point under the bill where a carried letter hangs. */
  carryPoint(out: THREE.Vector3): THREE.Vector3 {
    this.tmp.set(0, -0.1, 0.12).applyQuaternion(this.object.quaternion);
    return out.copy(this.object.position).add(this.tmp);
  }

  private perch(p: P3, yaw: number, lift = 0.1): void {
    this.flight = null;
    this.object.position.set(p.x, p.y + lift, p.z);
    this.object.rotation.set(0, yaw, 0);
  }

  setState(s: HoopoeState): void {
    this.state = s;
    this.object.visible = s !== 'hidden';
    switch (s) {
      case 'court':
        this.perch({ x: PLACES.hoopoeCourtGarden.x, y: 0.16, z: PLACES.hoopoeCourtGarden.z }, 0.6);
        break;
      case 'sheba':
        this.perch(PLACES.shebaHoopoeGarden, -2.4);
        break;
      case 'report':
        this.perch(PLACES.hoopoeReportPerch, Math.PI);
        break;
      case 'watching': {
        const t = PLACES.shebaThrone;
        const l = PLACES.shebaHoopoeLedge;
        this.perch(l, facingYaw(t.x - l.x, t.z - l.z), 0.12);
        break;
      }
      case 'arrive':
        this.fly(HOOPOE_ARRIVE_PATH, 8.5, null, 'report');
        break;
      case 'deliver':
        this.fly(HOOPOE_DELIVER_PATH, 8, HOOPOE_DROP, 'watching');
        break;
      case 'hidden':
        this.flight = null;
        break;
    }
  }

  private fly(points: P3[], speed: number, drop: P3 | null, then: HoopoeState): void {
    const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(q.x, q.y, q.z)), false, 'centripetal');
    const length = curve.getLength();
    let dropU = -1;
    if (drop) {
      const target = new THREE.Vector3(drop.x, drop.y, drop.z);
      let best = Infinity;
      for (let i = 0; i <= 400; i++) {
        const u = i / 400;
        const d = curve.getPointAt(u, this.tmp).distanceTo(target);
        if (d < best) {
          best = d;
          dropU = u;
        }
      }
    }
    this.flight = { curve, length, u: 0, speed, drop: dropU, then };
    curve.getPointAt(0, this.tmp);
    this.object.position.copy(this.tmp);
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    const dt = ctx.dt;
    if (this.flight) {
      const f = this.flight;
      // Slow down near the end (landing).
      const remain = (1 - f.u) * f.length;
      const v = f.speed * (0.35 + 0.65 * smoothstep(0, 14, remain));
      const prevU = f.u;
      const next = Math.min(1, f.u + (v * dt) / f.length);
      const { position } = ctx.camera;
      const closer = f.curve.getPointAt(next, this.tmp).distanceTo(position);
      if (closer > KEEP_OFF || closer > this.object.position.distanceTo(position)) f.u = next;
      if (f.drop >= 0 && prevU < f.drop && f.u >= f.drop) {
        this.carryPoint(this.tmp);
        this.onDrop(this.tmp.clone());
        f.drop = -1;
      }
      f.curve.getPointAt(f.u, this.object.position);
      f.curve.getTangentAt(Math.min(0.999, f.u), this.tan);
      const yaw = facingYaw(this.tan.x, this.tan.z);
      let dy = yaw - this.object.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      this.object.rotation.y += dy * damp(8, dt);
      this.object.rotation.x = -this.tan.y * 0.6;
      // Bounding flight: bursts of wing beats, then short closed-wing glides.
      this.phase += dt;
      const cycle = this.phase % 1.0;
      const beating = cycle < 0.62 || remain < 6;
      this.flap += ((beating ? 1 : 0.05) - this.flap) * damp(10, dt);
      this.object.position.y += Math.sin(this.phase * Math.PI * 2) * 0.08 * (remain > 6 ? 1 : 0);
      if (beating && Math.floor((this.phase - dt) * 2) !== Math.floor(this.phase * 2)) this.onFlap();
      this.crestOpen += (0 - this.crestOpen) * damp(4, dt);
      if (f.u >= 1) {
        this.flight = null;
        this.object.rotation.x = 0;
        this.setState(f.then);
        this.crestOpen = 1;
        this.crestTimer = 2.5;
      }
    } else {
      this.flap += (0 - this.flap) * damp(6, dt);
      // Perched: raise the crest now and then; peck or bob the head.
      this.crestTimer -= dt;
      if (this.crestTimer <= 0) this.crestTimer = 3 + Math.random() * 5;
      const raise = this.crestTimer > 0 && this.crestTimer < 1.4 ? 1 : 0;
      this.crestOpen += (raise - this.crestOpen) * damp(6, dt);
      this.peckTimer -= dt;
      if (this.peckTimer <= 0) {
        this.peckTimer = 2 + Math.random() * 4;
        this.peck = 1;
      }
      this.peck = Math.max(0, this.peck - dt * 2.2);
    }
    // Wings.
    const t = ctx.time;
    for (const w of this.wings) {
      const s = w.userData.side as number;
      const beat = Math.sin(t * 15) * 1.0 * this.flap;
      const folded = (1 - this.flap) * 1.25;
      w.rotation.set(0, s * folded * 0.9, s * (beat + folded * 0.45));
    }
    // Crest fan.
    for (const f of this.crest.children) {
      const fan = f.userData.fan as number;
      const open = clamp01(this.crestOpen);
      f.rotation.x = -1.2 + fan * open + (1 - open) * -0.35;
    }
    const peckA = Math.sin(this.peck * Math.PI) * 0.9;
    this.head.rotation.x = peckA;
    this.head.rotation.y = this.flight ? 0 : Math.sin(t * 0.7) * 0.4;
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.mats) m.dispose();
    this.object.removeFromParent();
  }
}

/**
 * Solomon's letter (27:28–31). The Quran gives its words, not its form: the
 * sealed scroll here is a reconstruction.
 */
export class Letter implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  state: LetterState = 'hidden';
  private readonly mats: THREE.Material[] = [];
  private fall: { from: THREE.Vector3; t: number; duration: number } | null = null;
  private readonly to = new THREE.Vector3();
  /** Supplied by the App. */
  hoopoePoint: (out: THREE.Vector3) => THREE.Vector3 = (o) => o;
  handPoint: (out: THREE.Vector3) => THREE.Vector3 = (o) => o;
  handYaw: () => number = () => 0;
  onLanded: () => void = () => undefined;

  constructor() {
    this.object.name = 'Letter';
    const parchment = new THREE.MeshStandardMaterial({ color: 0xe9d7a6, roughness: 0.85 });
    const ends = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.7 });
    const seal = new THREE.MeshStandardMaterial({ color: 0x9a1c1c, roughness: 0.5 });
    this.mats.push(parchment, ends, seal);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.3, 14), parchment);
    roll.rotation.z = Math.PI / 2;
    const capA = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 12), ends);
    capA.rotation.z = Math.PI / 2;
    capA.position.x = 0.155;
    const capB = capA.clone();
    capB.position.x = -0.155;
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 6, 16), seal);
    cord.rotation.y = Math.PI / 2;
    const sealDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.01, 12), seal);
    sealDisc.rotation.x = Math.PI / 2;
    sealDisc.position.set(0, 0, 0.037);
    this.object.add(roll, capA, capB, cord, sealDisc);
    this.object.scale.setScalar(1.25);
    this.object.traverse((o) => {
      o.userData.hotspot = 'letter';
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    this.pickables.push(this.object);
    this.object.visible = false;
  }

  setState(s: LetterState, from?: THREE.Vector3): void {
    this.state = s;
    this.object.visible = s !== 'hidden';
    this.fall = null;
    const floor = PLACES.shebaLetterFloor;
    const stand = PLACES.shebaLetterStand;
    switch (s) {
      case 'falling':
        this.to.set(floor.x, floor.y + 0.04, floor.z);
        this.fall = { from: (from ?? new THREE.Vector3(HOOPOE_DROP.x, HOOPOE_DROP.y, HOOPOE_DROP.z)).clone(), t: 0, duration: 2.6 };
        this.object.position.copy(this.fall.from);
        break;
      case 'floor':
        this.object.position.set(floor.x, floor.y + 0.04, floor.z);
        this.object.rotation.set(0, 0.3, 0);
        break;
      case 'stand':
        this.object.position.set(stand.x, stand.y + 1.08, stand.z);
        this.object.rotation.set(-0.35, 0, 0);
        break;
      default:
        break;
    }
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    if (this.state === 'carried') {
      this.hoopoePoint(this.object.position);
      this.object.rotation.set(0, 0, 0);
    } else if (this.state === 'inHand') {
      this.handPoint(this.object.position);
      this.object.rotation.set(0.25, this.handYaw(), 0);
    } else if (this.fall) {
      const f = this.fall;
      f.t += ctx.dt;
      const u = clamp01(f.t / f.duration);
      const e = u * u * (3 - 2 * u);
      this.object.position.lerpVectors(f.from, this.to, e);
      // A light flutter on the way down.
      this.object.position.x += Math.sin(u * 9) * 0.25 * (1 - u);
      this.object.rotation.set(Math.sin(u * 7) * 0.6 * (1 - u), u * 2.4, Math.cos(u * 6) * 0.5 * (1 - u));
      if (u >= 1) {
        this.state = 'floor';
        this.fall = null;
        this.onLanded();
      }
    }
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.mats) m.dispose();
    this.object.removeFromParent();
  }
}

