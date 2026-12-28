// What the guided Umrah adds to the Haram while it is on: the marker over the next place to go, the
// trail of arrows along the way to it, and the barber's chair beside Marwah.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  RingGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BARBER_CHAIR } from '../data/journey-places';
import type { Vec2 } from '../data/layout';
import { PaintBatch, placeRotY, translation } from './geometry';
import { Pilgrim } from './pilgrim';

const GOLD = '#f0cf55';
const TRAIL_GAP = 1.7;
const TRAIL_MAX = 160;

/** A chevron lying on the floor, pointing along −Z. */
function chevron(): BufferGeometry {
  const g = new BufferGeometry();
  const w = 0.24;
  const l = 0.17;
  const t = 0.13;
  // prettier-ignore
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, -l, w, 0, l, w, 0, l + t, 0, 0, -l + t, -w, 0, l, -w, 0, l + t]), 3));
  g.setIndex([0, 3, 1, 1, 3, 2, 0, 4, 3, 3, 4, 5]);
  return g;
}

/** The place to go to next: a ring on the floor under a column of light, and the way there. */
export class JourneyMarkers {
  readonly group = new Group();
  private readonly goal = new Group();
  private readonly ring: Mesh;
  private readonly light: Mesh;
  private readonly arrow: Mesh;
  private readonly trail: InstancedMesh;
  private readonly materials: { dispose(): void }[] = [];
  private steps: { x: number; z: number; turn: number; along: number }[] = [];
  private length = 0;
  private seconds = 0;
  private floor: (x: number, z: number) => number = () => 0;

  constructor() {
    this.group.name = 'journey-markers';
    const flat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.95, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    this.ring = new Mesh(new RingGeometry(0.72, 0.86, 56).rotateX(-Math.PI / 2), flat);
    const inner = new Mesh(new RingGeometry(0.2, 0.26, 40).rotateX(-Math.PI / 2), flat);
    // The column of light, fading upwards.
    const column = new CylinderGeometry(0.72, 0.72, 5, 40, 1, true);
    const p = column.getAttribute('position');
    const colors = new Float32Array(p.count * 4);
    const tint = new Color(GOLD);
    for (let i = 0; i < p.count; i++) colors.set([tint.r, tint.g, tint.b, p.getY(i) < 0 ? 0.42 : 0], i * 4);
    column.setAttribute('color', new BufferAttribute(colors, 4));
    const glow = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, fog: false });
    this.light = new Mesh(column, glow);
    this.light.position.y = 2.5;
    const solid = new MeshBasicMaterial({ color: GOLD, fog: false });
    this.arrow = new Mesh(new CylinderGeometry(0.2, 0, 0.38, 4), solid);
    this.goal.add(this.ring, inner, this.light, this.arrow);
    const step = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    this.trail = new InstancedMesh(chevron(), step, TRAIL_MAX);
    this.trail.frustumCulled = false;
    this.trail.setColorAt(0, tint);
    this.trail.count = 0;
    this.goal.renderOrder = this.trail.renderOrder = 2;
    this.materials.push(flat, glow, solid, step);
    this.group.add(this.goal, this.trail);
    this.goal.visible = false;
  }

  /** Marks a place to go to and the way there (its waypoints, from the pilgrim's own place on), or nothing. */
  show(goal: Vec2 | null, way: readonly Vec2[] = [], floor: (x: number, z: number) => number = () => 0): void {
    this.floor = floor;
    this.goal.visible = goal !== null;
    if (goal) this.goal.position.set(goal.x, floor(goal.x, goal.z) + 0.03, goal.z);
    this.steps = [];
    this.strayed = 0;
    let along = 0;
    let next = 1.4;
    for (let i = 1; i < way.length; i++) {
      const a = way[i - 1];
      const b = way[i];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      if (length < 1e-3) continue;
      const turn = Math.atan2(-(b.x - a.x), -(b.z - a.z));
      while (next < along + length) {
        const t = (next - along) / length;
        this.steps.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, turn, along: next });
        next += TRAIL_GAP;
      }
      along += length;
    }
    this.length = along;
    this.trail.visible = this.steps.length > 0;
  }

  /** How far the pilgrim has strayed from the marked way, metres. */
  strayed = 0;

  get shown(): boolean {
    return this.goal.visible;
  }

  /** Moves the markers on; the trail shows only the way still ahead of `from`. */
  update(dt: number, from: Vec2, still: boolean): void {
    this.seconds += still ? 0 : dt;
    if (!this.goal.visible) return;
    const beat = Math.sin(this.seconds * 2.6);
    this.ring.scale.setScalar(1 + beat * 0.05);
    this.arrow.position.y = 2.35 + beat * 0.1;
    this.arrow.rotation.y = this.seconds * 1.4;
    if (!this.steps.length) return;
    // The step nearest the pilgrim: what lies behind it has been walked.
    let nearest = 0;
    let best = Infinity;
    this.steps.forEach((s, i) => {
      const d = (s.x - from.x) ** 2 + (s.z - from.z) ** 2;
      if (d < best) [nearest, best] = [i, d];
    });
    this.strayed = Math.max(0, Math.sqrt(best) - TRAIL_GAP);
    const m = new Matrix4();
    const color = new Color();
    let n = 0;
    for (let i = nearest + 1; i < this.steps.length && n < TRAIL_MAX; i++) {
      const s = this.steps[i];
      if (this.length - s.along < 1) continue;
      m.compose(new Vector3(s.x, this.floor(s.x, s.z) + 0.028, s.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), s.turn), new Vector3(1, 1, 1));
      this.trail.setMatrixAt(n, m);
      // A pulse of light runs along the trail towards the goal.
      const pulse = 0.5 + 0.5 * Math.sin(s.along * 0.9 - this.seconds * 5);
      this.trail.setColorAt(n, color.set(GOLD).multiplyScalar(0.62 + 0.38 * pulse));
      n++;
    }
    this.trail.count = n;
    this.trail.instanceMatrix.needsUpdate = true;
    if (this.trail.instanceColor) this.trail.instanceColor.needsUpdate = true;
  }

  dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    this.trail.dispose();
    for (const m of this.materials) m.dispose();
  }
}

/** The barber beside Marwah: a chair on a mat, a mirror, a small table with his things, and himself. */
export class Barber {
  readonly group = new Group();
  readonly figure: Pilgrim;
  private readonly material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: DoubleSide });

  constructor(light?: (material: MeshStandardMaterial) => void) {
    this.group.name = 'barber';
    light?.(this.material);
    const paint = new PaintBatch();
    // The chair faces −Z here; the whole is turned into place below. The seat is at 46 cm.
    const steel = '#b9bcc0';
    const leather = '#43292a';
    paint.add(new CylinderGeometry(0.34, 0.37, 0.05, 32), steel, translation(0, 0.03, 0.02));
    paint.add(new CylinderGeometry(0.06, 0.075, 0.3, 16), steel, translation(0, 0.2, 0.02));
    paint.add(new RoundedBoxGeometry(0.56, 0.12, 0.52, 3, 0.045), leather, translation(0, 0.4, 0.0));
    paint.add(new RoundedBoxGeometry(0.52, 0.6, 0.1, 3, 0.045), leather, placeRotY(0, 0.8, 0.31, 0).multiply(new Matrix4().makeRotationX(0.1)));
    for (const side of [-1, 1]) {
      paint.add(new RoundedBoxGeometry(0.075, 0.05, 0.42, 2, 0.02), leather, translation(side * 0.315, 0.66, 0.03));
      paint.add(new CylinderGeometry(0.018, 0.018, 0.24, 10), steel, translation(side * 0.315, 0.53, -0.1));
      paint.add(new CylinderGeometry(0.018, 0.018, 0.24, 10), steel, translation(side * 0.315, 0.53, 0.18));
    }
    paint.add(new BoxGeometry(0.4, 0.025, 0.2), steel, translation(0, 0.1, -0.47));
    paint.add(new CylinderGeometry(1.15, 1.15, 0.012, 48), '#d9d3c5', translation(0, 0.012, 0));
    paint.add(new TorusGeometry(1.1, 0.012, 6, 64), '#2f6b4f', translation(0, 0.018, 0).multiply(new Matrix4().makeRotationX(Math.PI / 2)));
    // The table: clippers, scissors, a comb, a brush and folded towels.
    paint.add(new RoundedBoxGeometry(0.62, 0.05, 0.42, 2, 0.015), '#8a6242', translation(1.02, 0.78, 0.3));
    for (const [x, z] of [[0.76, 0.14], [1.28, 0.14], [0.76, 0.46], [1.28, 0.46]]) paint.add(new CylinderGeometry(0.02, 0.016, 0.76, 10), '#6b4a31', translation(x, 0.38, z));
    paint.add(new RoundedBoxGeometry(0.05, 0.045, 0.17, 2, 0.018), '#24272a', translation(0.9, 0.827, 0.22));
    paint.add(new BoxGeometry(0.03, 0.006, 0.15), '#2f6b4f', placeRotY(1.02, 0.81, 0.24, 0.4));
    for (let k = 0; k < 3; k++) paint.add(new RoundedBoxGeometry(0.22, 0.04, 0.16, 2, 0.016), k % 2 ? '#dfe7ea' : '#fbfaf5', translation(1.16, 0.827 + k * 0.04, 0.38));
    const furniture = new Mesh(paint.build(), this.material);
    furniture.receiveShadow = true;
    this.group.add(furniture);
    this.group.position.set(BARBER_CHAIR.x, 0, BARBER_CHAIR.z);
    this.group.rotation.y = BARBER_CHAIR.facing;

    this.figure = new Pilgrim({ garb: 'thobe', hair: 'short', sandals: true, cloth: '#dfe6ea', beard: true }, light);
    // Behind the chair, a little to the right, facing the same way as whoever sits in it.
    this.figure.group.position.set(0.12, 0, 0.72);
    const clippers = new Mesh(new RoundedBoxGeometry(0.045, 0.16, 0.04, 2, 0.016), this.material.clone());
    (clippers.material as MeshStandardMaterial).vertexColors = false;
    (clippers.material as MeshStandardMaterial).color.set('#24272a');
    clippers.position.set(0, 0.1, -0.035);
    this.figure.hold3D(clippers);
    this.group.add(this.figure.group);
    this.group.updateMatrixWorld(true);
  }

  dispose(): void {
    this.figure.dispose();
    this.group.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    this.material.dispose();
  }
}
