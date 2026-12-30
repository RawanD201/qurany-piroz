/**
 * The shape of the great fish in numbers, shared by what is drawn (Whale.ts) and by the bodies
 * that keep the visitor and the camera out of it. Local frame: head towards +z.
 */
import * as THREE from 'three';
import { clamp } from '../../core/math';
import { type Body, Plate, nearestOf, type Nearest } from '../solids';
import { CAVITY, WHALE_LENGTH, WHALE_NOSE } from '../story';

/** Height radius of the body along s (0 = nose, 1 = tail stock). */
const PROFILE: Array<[number, number]> = [
  [0, 0.25],
  [0.015, 0.95],
  [0.05, 1.55],
  [0.11, 2.05],
  [0.2, 2.42],
  [0.3, 2.6],
  [0.42, 2.62],
  [0.55, 2.38],
  [0.68, 1.88],
  [0.8, 1.22],
  [0.9, 0.72],
  [0.97, 0.48],
  [1, 0.4],
];

export function bodyRadius(s: number): number {
  const c = clamp(s, 0, 1);
  for (let i = 1; i < PROFILE.length; i++) {
    const [s1, r1] = PROFILE[i];
    const [s0, r0] = PROFILE[i - 1];
    if (c <= s1) {
      const u = (c - s0) / (s1 - s0);
      const e = u * u * (3 - 2 * u);
      return r0 + (r1 - r0) * e;
    }
  }
  return PROFILE[PROFILE.length - 1][1];
}

/** Width / height ratio: the tail stock is flattened sideways. */
export const widthRatio = (s: number): number => 0.9 - 0.36 * smooth(0.6, 1, s);
/** Rise of the body axis towards the tail. */
export const axisY = (s: number): number => 0.25 * smooth(0.7, 1, s) - 0.15 * (1 - smooth(0, 0.25, s));
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export const zOf = (s: number): number => WHALE_NOSE - s * WHALE_LENGTH;

/** Outline of the flukes (x across, y forward). */
export const FLUKES: Array<[number, number]> = [
  [0, 0.6],
  [1.4, 0.2],
  [3.2, -0.6],
  [5.2, -1.6],
  [5.7, -2.3],
  [4.6, -2.6],
  [2.6, -2.5],
  [0.9, -2.9],
  [0, -2.3],
  [-0.9, -2.9],
  [-2.6, -2.5],
  [-4.6, -2.6],
  [-5.7, -2.3],
  [-5.2, -1.6],
  [-3.2, -0.6],
  [-1.4, 0.2],
];

/** Outline of a pectoral fin (x outward, y forward). */
export const FIN: Array<[number, number]> = [
  [0, 0.5],
  [1.2, 0.3],
  [2.6, -0.3],
  [3.8, -1.2],
  [4.2, -1.8],
  [3.6, -1.9],
  [2.2, -1.4],
  [0.8, -0.9],
  [0, -0.6],
];

/** How far the swimming stroke lifts the body at `s` (the twin of the shader's). */
export function strokeY(s: number, phase: number, stroke: number): number {
  return 1.7 * stroke * Math.pow(smooth(0.3, 1.05, s), 1.6) * Math.sin(phase - 5 * s);
}

/** The body as a chain of round cones, pressed flat sideways, and its fins as boards; all of them follow the stroke. */
export class FishBody {
  private readonly z: number[] = [];
  private readonly axis: number[] = [];
  private readonly r: number[] = [];
  private readonly y: number[] = [];
  private readonly flukes: Plate;
  private readonly dorsal: Plate;
  private readonly parts: Body[];
  private phase = 0;
  private stroke = 0;

  constructor() {
    const add = (s: number, z: number, r: number): void => {
      this.z.push(z);
      this.axis.push(s);
      this.r.push(r);
    };
    add(0, WHALE_NOSE + 0.2, 0.05);
    for (const s of [0.004, 0.012, 0.025, 0.05, 0.08, 0.12, 0.17, 0.23, 0.3, 0.38, 0.46, 0.54, 0.6, 0.66, 0.72, 0.78, 0.84, 0.9, 0.96, 1]) add(s, zOf(s), bodyRadius(s) * 1.02 + 0.02);
    const fins = [1, -1].map((side) => {
      const a = -0.55 * side;
      const u = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      return new Plate(FIN.map(([x, y]) => [x * side, y]), new THREE.Vector3(side * 1.95, -1.25, zOf(0.29)), u, new THREE.Vector3(0, 0, 1), 0.15, 0.08);
    });
    this.flukes = new Plate(FLUKES, new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), 0.28, 0.14);
    // Its cone is flat and leans back; seen from the side a triangle.
    const lean = -0.5;
    this.dorsal = new Plate(
      [[-0.88, -0.6], [0.88, -0.6], [0, 0.6]],
      new THREE.Vector3(),
      new THREE.Vector3(0, -Math.sin(lean), Math.cos(lean)),
      new THREE.Vector3(0, Math.cos(lean), Math.sin(lean)),
      0.2,
    );
    const trunk: Body = {
      lo: [-2.7, -4.2, zOf(1) - 0.8],
      hi: [2.7, 4.2, WHALE_NOSE + 0.4],
      distance: (x, y, z) => this.toTrunk(x, y, z),
    };
    this.parts = [trunk, ...fins, this.flukes, this.dorsal];
    this.pose(0, 0.6);
  }

  /** Takes the bend of this moment. */
  pose(phase: number, stroke: number): void {
    this.phase = phase;
    this.stroke = stroke;
    const lift = (s: number): number => strokeY(s, phase, stroke);
    for (const [i, s] of this.axis.entries()) this.y[i] = axisY(s) + lift(s);
    const root = zOf(1) + 0.7;
    const [front, back] = [0, -2.6];
    const [a, b] = [lift((WHALE_NOSE - root - front) / WHALE_LENGTH), lift((WHALE_NOSE - root - back) / WHALE_LENGTH)];
    this.flukes.at.set(0, axisY(1) + 0.05 + a, root);
    this.flukes.v.set(0, (a - b) / (front - back), 1).normalize();
    this.flukes.turned();
    this.dorsal.at.set(0, axisY(0.68) + bodyRadius(0.68) + 0.25 + lift(0.68), zOf(0.68));
    this.dorsal.turned();
  }

  private toTrunk(x: number, y: number, z: number): number {
    const { z: zs, y: ys, r } = this;
    const flat = widthRatio(clamp((WHALE_NOSE - z) / WHALE_LENGTH, 0, 1));
    const px = x / flat;
    let d = Infinity;
    for (let i = 0; i + 1 < zs.length; i++) {
      const [ey, ez] = [ys[i + 1] - ys[i], zs[i + 1] - zs[i]];
      const t = clamp(((y - ys[i]) * ey + (z - zs[i]) * ez) / (ey * ey + ez * ez), 0, 1);
      d = Math.min(d, Math.hypot(px, y - ys[i] - ey * t, z - zs[i] - ez * t) - (r[i] + (r[i + 1] - r[i]) * t));
    }
    return d * flat;
  }

  /** How much room there is around a point of the enclosed space, up to its folds; below 0 beyond them. */
  roomWithin(x: number, y: number, z: number): number {
    const ex = (x - CAVITY.x) / (CAVITY.rx * 0.9);
    const ey = (y - CAVITY.y - strokeY(clamp((WHALE_NOSE - z) / WHALE_LENGTH, 0, 1), this.phase, this.stroke)) / (CAVITY.ry * 0.9);
    const ez = (z - CAVITY.z) / (CAVITY.rz * 0.97);
    const k = Math.hypot(ex, ey, ez);
    const slope = Math.hypot(ex / (CAVITY.rx * 0.9), ey / (CAVITY.ry * 0.9), ez / (CAVITY.rz * 0.97));
    return slope < 1e-6 ? CAVITY.ry * 0.9 : (k * (1 - k)) / slope;
  }

  nearest(x: number, y: number, z: number, r: number, out: Nearest): void {
    nearestOf(this.parts, x, y, z, r, out);
  }
}
