import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { damp } from '../../core/math';
import type { Pose } from '../../core/types';

/**
 * A faceless, robed human figure (original low-poly model) with simple arm
 * joints, used to show the two men of the parable symbolically. No face or
 * individual features are modelled: the face is a shadowed hollow under the
 * head covering. Clothing and colours are artistic reconstruction.
 */

export interface FigureStyle {
  robe: number;
  /** Outer mantle (null = none). */
  mantle: number | null;
  sash: number;
  headCloth: number;
  /** Wrapped turban (the owner) instead of a plain head-cloth. */
  turban: boolean;
  hands: number;
  /** Overall height multiplier. */
  height: number;
}

export const OWNER_STYLE: FigureStyle = { robe: 0x7a2c26, mantle: 0x2e3756, sash: 0xb8913e, headCloth: 0xe0d6c0, turban: true, hands: 0x8a6448, height: 1.04 };
export const COMPANION_STYLE: FigureStyle = { robe: 0x8a7b64, mantle: null, sash: 0x4e4234, headCloth: 0xbfb39a, turban: false, hands: 0x7e5c42, height: 1 };

export interface PoseDef {
  /** [forward raise, outward raise] for each shoulder (radians). */
  ls: [number, number];
  rs: [number, number];
  le: number;
  re: number;
  /** Head pitch (+ looks up). */
  head: number;
  /** Forward lean of the whole body. */
  lean: number;
  kneel: number;
  /** Forearm twist amplitude (wringing the hands). */
  twist: number;
}

const POSES: Record<Pose, PoseDef> = {
  stand: { ls: [0.06, 0.1], rs: [0.06, 0.1], le: 0.18, re: 0.18, head: 0, lean: 0, kneel: 0, twist: 0 },
  walk: { ls: [0.05, 0.1], rs: [0.05, 0.1], le: 0.25, re: 0.25, head: 0, lean: 0.03, kneel: 0, twist: 0 },
  present: { ls: [1.15, 0.95], rs: [1.15, 0.95], le: 0.15, re: 0.15, head: 0.14, lean: -0.04, kneel: 0, twist: 0 },
  boast: { ls: [-0.15, 0.55], rs: [0.62, -0.2], le: 1.5, re: 2.05, head: 0.2, lean: -0.06, kneel: 0, twist: 0 },
  palmsUp: { ls: [0.55, 0.22], rs: [0.55, 0.22], le: 1.05, re: 1.05, head: 0.02, lean: 0.02, kneel: 0, twist: 0 },
  pointDown: { ls: [0.06, 0.1], rs: [0.75, 0.18], le: 0.18, re: 0.08, head: -0.32, lean: 0.06, kneel: 0, twist: 0 },
  pointUp: { ls: [0.1, 0.12], rs: [2.55, 0.25], le: 0.18, re: 0.12, head: 0.35, lean: -0.02, kneel: 0, twist: 0 },
  wring: { ls: [0.62, -0.32], rs: [0.62, -0.32], le: 1.45, re: 1.45, head: -0.38, lean: 0.1, kneel: 0, twist: 1 },
  bowed: { ls: [0.12, 0.04], rs: [0.12, 0.04], le: 0.3, re: 0.3, head: -0.6, lean: 0.12, kneel: 0, twist: 0 },
  kneel: { ls: [0.5, 0.1], rs: [0.5, 0.1], le: 0.7, re: 0.7, head: -0.55, lean: 0.16, kneel: 1, twist: 0.35 },
};

/** Static working poses for the labourers in the gardens (reconstruction). */
export const WORK_POSES = {
  pick: { ls: [1.75, 0.2], rs: [1.95, 0.1], le: 0.5, re: 0.7, head: 0.35, lean: -0.02, kneel: 0, twist: 0 },
  reap: { ls: [0.9, 0.15], rs: [1.1, 0.05], le: 0.35, re: 0.2, head: -0.5, lean: 0.55, kneel: 0, twist: 0 },
  carry: { ls: [2.6, 0.55], rs: [2.6, 0.55], le: 1.9, re: 1.9, head: 0, lean: 0, kneel: 0, twist: 0 },
  tend: { ls: [0.75, -0.1], rs: [0.95, -0.25], le: 0.6, re: 0.45, head: -0.35, lean: 0.3, kneel: 0, twist: 0 },
  walkBasket: { ls: [0.4, 0.35], rs: [0.05, 0.1], le: 1.6, re: 0.2, head: 0, lean: 0.02, kneel: 0, twist: 0 },
} satisfies Record<string, PoseDef>;

const tmpColor = new THREE.Color();

function material(color: number, roughness = 0.95): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
}

function robeGeometry(profile: Array<[number, number]>, open = 0): THREE.BufferGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  // Lathe angle 0 is +z (the back); an open mantle leaves a gap centred on the front (-z, angle PI).
  const g = new THREE.LatheGeometry(pts, 14, open ? Math.PI + open / 2 : 0, open ? Math.PI * 2 - open : Math.PI * 2);
  g.scale(1.15, 1, 0.85);
  g.computeVertexNormals();
  return g;
}

export class Figure {
  readonly root = new THREE.Group();
  /** Pivot used to lean the body (at the feet). */
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly shoulders: [THREE.Group, THREE.Group];
  private readonly elbows: [THREE.Group, THREE.Group];
  private readonly forearms: [THREE.Group, THREE.Group];
  private readonly robeMeshes: THREE.Mesh[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private pose: PoseDef = { ...POSES.stand, ls: [...POSES.stand.ls], rs: [...POSES.stand.rs] };
  private target: Pose = 'stand';
  private walkPhase = 0;
  /** 0..1 walking amount (drives arm swing and bob). */
  walking = 0;

  constructor(readonly style: FigureStyle, hotspot: string | null) {
    const st = style;
    this.root.add(this.body);
    const robeMat = material(st.robe);
    const mantleMat = st.mantle !== null ? material(st.mantle) : null;
    const sashMat = material(st.sash, 0.8);
    const clothMat = material(st.headCloth);
    const shadowMat = material(0x1c1714, 1);
    const handMat = material(st.hands, 0.8);
    this.materials.push(robeMat, sashMat, clothMat, shadowMat, handMat);
    if (mantleMat) this.materials.push(mantleMat);

    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh => {
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (hotspot) mesh.userData.hotspot = hotspot;
      parent.add(mesh);
      this.geometries.push(g);
      return mesh;
    };

    const robe = robeGeometry([
      [0.0, 0.0],
      [0.34, 0.0],
      [0.31, 0.3],
      [0.25, 0.78],
      [0.22, 1.0],
      [0.245, 1.26],
      [0.235, 1.38],
      [0.15, 1.46],
      [0.07, 1.5],
      [0.0, 1.5],
    ]);
    this.robeMeshes.push(add(this.body, robe, robeMat));
    if (mantleMat) {
      const mantle = robeGeometry(
        [
          [0.36, 0.22],
          [0.33, 0.6],
          [0.28, 1.0],
          [0.27, 1.27],
          [0.25, 1.4],
          [0.16, 1.48],
          [0.08, 1.52],
        ],
        0.9,
      );
      mantle.computeVertexNormals();
      const m = add(this.body, mantle, mantleMat);
      m.material = mantleMat;
      (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      this.robeMeshes.push(m);
    }
    const sash = new THREE.TorusGeometry(0.235, 0.035, 5, 16);
    sash.rotateX(Math.PI / 2);
    sash.scale(1.12, 1, 0.86);
    sash.translate(0, 0.98, 0);
    add(this.body, sash, sashMat);

    // Head: a shadowed hollow for the face, wrapped in a head-cloth or turban.
    this.head.position.set(0, 1.5, 0);
    this.body.add(this.head);
    const face = new THREE.SphereGeometry(0.115, 12, 10);
    face.scale(0.95, 1.1, 1);
    face.translate(0, 0.13, -0.005);
    add(this.head, face, shadowMat);
    // Open at the front (-z is at sphere angle 1.5 PI, cylinder angle PI).
    const hood = new THREE.SphereGeometry(0.15, 14, 10, Math.PI * 1.62, Math.PI * 1.76, 0, Math.PI * 0.62);
    hood.scale(1, 1.15, 1.05);
    hood.translate(0, 0.12, 0.012);
    const hoodMesh = add(this.head, hood, clothMat);
    (hoodMesh.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    const drape = new THREE.CylinderGeometry(0.15, 0.26, 0.34, 14, 1, true, Math.PI * 1.12, Math.PI * 1.76);
    drape.translate(0, -0.02, 0.03);
    add(this.head, drape, clothMat);
    if (st.turban) {
      const wrap = new THREE.TorusGeometry(0.125, 0.05, 6, 16);
      wrap.rotateX(Math.PI / 2);
      wrap.translate(0, 0.21, 0.01);
      add(this.head, wrap, clothMat);
      const dome = new THREE.SphereGeometry(0.135, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.scale(1, 0.8, 1);
      dome.translate(0, 0.22, 0.01);
      add(this.head, dome, clothMat);
    }

    // Arms: sleeve (upper), forearm and hand. Right arm on +x (the figure faces -z).
    const sl: THREE.Group[] = [];
    const el: THREE.Group[] = [];
    const fa: THREE.Group[] = [];
    const armMat = mantleMat ?? robeMat;
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.235, 1.37, 0.01);
      this.body.add(shoulder);
      const upper = new THREE.CylinderGeometry(0.06, 0.075, 0.31, 7, 1);
      upper.translate(0, -0.155, 0);
      add(shoulder, upper, armMat);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.3, 0);
      shoulder.add(elbow);
      const forearm = new THREE.Group();
      elbow.add(forearm);
      const lower = new THREE.CylinderGeometry(0.065, 0.055, 0.27, 7, 1);
      lower.translate(0, -0.135, 0);
      add(forearm, lower, armMat);
      const hand = new THREE.SphereGeometry(0.045, 7, 5);
      hand.scale(0.8, 1.25, 0.55);
      hand.translate(0, -0.31, 0);
      add(forearm, hand, handMat);
      sl.push(shoulder);
      el.push(elbow);
      fa.push(forearm);
    }
    this.shoulders = [sl[0], sl[1]];
    this.elbows = [el[0], el[1]];
    this.forearms = [fa[0], fa[1]];
    this.root.scale.setScalar(st.height);
    this.applyPose(0);
  }

  setPose(p: Pose, instant = false): void {
    this.target = p;
    if (instant) {
      const d = POSES[p];
      this.pose = { ...d, ls: [...d.ls], rs: [...d.rs] };
      this.applyPose(0);
    }
  }

  /** Sets an arbitrary pose immediately (used for the static workers before baking). */
  setPoseDef(d: PoseDef): void {
    this.pose = { ...d, ls: [...d.ls], rs: [...d.rs] };
    this.applyPose(0);
  }

  get currentPose(): Pose {
    return this.target;
  }

  /** Smoothly approaches the target pose and animates walking, idling and wringing. */
  update(dt: number, time: number): void {
    const d = POSES[this.target];
    const k = damp(3.2, dt);
    const p = this.pose;
    p.ls[0] += (d.ls[0] - p.ls[0]) * k;
    p.ls[1] += (d.ls[1] - p.ls[1]) * k;
    p.rs[0] += (d.rs[0] - p.rs[0]) * k;
    p.rs[1] += (d.rs[1] - p.rs[1]) * k;
    p.le += (d.le - p.le) * k;
    p.re += (d.re - p.re) * k;
    p.head += (d.head - p.head) * k;
    p.lean += (d.lean - p.lean) * k;
    p.kneel += (d.kneel - p.kneel) * damp(2, dt);
    p.twist += (d.twist - p.twist) * k;
    if (this.walking > 0.01) this.walkPhase += dt * 5.2 * this.walking;
    this.applyPose(time);
  }

  private applyPose(time: number): void {
    const p = this.pose;
    const swing = Math.sin(this.walkPhase) * 0.38 * this.walking;
    const breathe = Math.sin(time * 1.3) * 0.012;
    const [l, r] = this.shoulders;
    l.rotation.set(p.ls[0] - swing + breathe, 0, -p.ls[1]);
    r.rotation.set(p.rs[0] + swing + breathe, 0, p.rs[1]);
    this.elbows[0].rotation.set(p.le, 0, 0);
    this.elbows[1].rotation.set(p.re, 0, 0);
    // Wringing: the hands turn over and back (18:42 "yuqallibu kaffayhi").
    const tw = p.twist * Math.sin(time * 2.4) * 1.1;
    this.forearms[0].rotation.set(0, tw, 0);
    this.forearms[1].rotation.set(0, -tw, 0);
    this.head.rotation.set(p.head + Math.sin(time * 0.7) * 0.015, Math.sin(time * 0.4) * 0.03, 0);
    const bob = Math.abs(Math.sin(this.walkPhase)) * 0.03 * this.walking;
    // Kneeling: the figure sinks (the robe's hem disappears into the ground, as a robe pools when kneeling).
    this.body.position.y = bob - p.kneel * 0.5;
    this.body.rotation.x = -p.lean - p.kneel * 0.05;
    for (const m of this.robeMeshes) m.scale.set(1 + p.kneel * 0.1, 1, 1 + p.kneel * 0.2);
  }

  /**
   * Bakes the current pose into one geometry with vertex colours (used for
   * the static workers, which are merged into a single draw call).
   */
  bake(): THREE.BufferGeometry {
    this.root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    const parts: THREE.BufferGeometry[] = [];
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const g = (mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()) as THREE.BufferGeometry;
      if (g.attributes.uv) g.deleteAttribute('uv');
      const m = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld).premultiply(new THREE.Matrix4().makeScale(this.style.height, this.style.height, this.style.height));
      g.applyMatrix4(m);
      const c = tmpColor.copy((mesh.material as THREE.MeshStandardMaterial).color);
      const col = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < col.length; i += 3) {
        col[i] = c.r;
        col[i + 1] = c.g;
        col[i + 2] = c.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      parts.push(g);
    });
    const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    return merged;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.root.removeFromParent();
  }
}
