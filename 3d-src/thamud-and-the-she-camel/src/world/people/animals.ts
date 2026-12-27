/**
 * Small procedural flock animals (goats, sheep, donkeys) for everyday life in
 * the settlement, built from smooth primitives, facing +Z, standing on y = 0.
 * (Adapted from the Noah's Flood project's animal builder.)
 *
 * Every vertex carries:
 *   color — part colour (body, legs, horns...)
 *   aLeg  — 0 body, 1 front-left, 2 front-right, 3 back-left, 4 back-right
 *   aHip  — (hip height, hip z) the leg swings around (used by the gait shader)
 */
import {
  BufferAttribute,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Quaternion,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface AnimalKind {
  name: string;
  /** Metres covered by one full gait cycle. */
  stride: number;
  /** Rough body length, for spacing in the procession. */
  length: number;
  build(): BufferGeometry;
}

const col = (hex: number): Color => new Color().setHex(hex);
const UP = new Vector3(0, 1, 0);

function finish(g: BufferGeometry, color: Color, leg = 0, hipY = 0, hipZ = 0): BufferGeometry {
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  const n = ng.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  const l = new Float32Array(n);
  const hp = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    c[i * 3] = color.r;
    c[i * 3 + 1] = color.g;
    c[i * 3 + 2] = color.b;
    l[i] = leg;
    hp[i * 2] = hipY;
    hp[i * 2 + 1] = hipZ;
  }
  ng.setAttribute('color', new BufferAttribute(c, 3));
  ng.setAttribute('aLeg', new BufferAttribute(l, 1));
  ng.setAttribute('aHip', new BufferAttribute(hp, 2));
  return ng;
}

class Builder {
  private readonly parts: BufferGeometry[] = [];

  ellipsoid(rx: number, ry: number, rz: number, x: number, y: number, z: number, color: Color, detail = 14): this {
    const g = new SphereGeometry(1, detail, Math.max(6, Math.round(detail * 0.7)));
    g.scale(rx, ry, rz);
    g.translate(x, y, z);
    this.parts.push(finish(g, color));
    return this;
  }

  /** Cylinder between two points (radius r0 at a, r1 at b). */
  segment(a: [number, number, number], b: [number, number, number], r0: number, r1: number, color: Color, leg = 0, hipY = 0, hipZ = 0): this {
    const va = new Vector3(...a);
    const vb = new Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const g = new CylinderGeometry(r1, r0, len, 8, 1, false);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()));
    g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
    this.parts.push(finish(g, color, leg, hipY, hipZ));
    return this;
  }

  cone(a: [number, number, number], b: [number, number, number], r: number, color: Color): this {
    const va = new Vector3(...a);
    const vb = new Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const g = new ConeGeometry(r, len, 7);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()));
    g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
    this.parts.push(finish(g, color));
    return this;
  }

  /** Four legs with hooves/paws; hips at (±x, hipY, ±z). */
  legs(x: number, hipY: number, zFront: number, zBack: number, rTop: number, rBottom: number, color: Color, foot: Color): this {
    const spec: Array<[number, number, number]> = [
      [1, -x, zFront],
      [2, x, zFront],
      [3, -x, zBack],
      [4, x, zBack],
    ];
    for (const [leg, lx, lz] of spec) {
      this.segment([lx, 0.08, lz], [lx, hipY + 0.08, lz], rBottom, rTop, color, leg, hipY, lz);
      this.segment([lx, 0, lz + 0.02], [lx, 0.1, lz + 0.02], rBottom * 1.15, rBottom * 1.05, foot, leg, hipY, lz);
    }
    return this;
  }

  build(): BufferGeometry {
    const g = mergeGeometries(this.parts);
    for (const p of this.parts) p.dispose();
    if (!g) throw new Error('animal geometry merge failed');
    g.computeBoundingSphere();
    return g;
  }
}

const HOOF = col(0x2a241f);

export const FLOCK_KINDS: readonly AnimalKind[] = [
  {
    name: 'goat',
    stride: 1.1,
    length: 1.1,
    build() {
      const c = col(0x5c4636);
      const h = col(0x3b2e25);
      return new Builder()
        .ellipsoid(0.23, 0.28, 0.46, 0, 0.74, 0, c)
        .legs(0.13, 0.58, 0.3, -0.3, 0.055, 0.04, c, HOOF)
        .segment([0, 0.82, 0.36], [0, 1.02, 0.5], 0.09, 0.07, c)
        .ellipsoid(0.08, 0.1, 0.18, 0, 1.05, 0.62, c)
        .cone([0.04, 1.14, 0.58], [0.08, 1.34, 0.42], 0.03, h)
        .cone([-0.04, 1.14, 0.58], [-0.08, 1.34, 0.42], 0.03, h)
        .cone([0, 0.96, 0.72], [0, 0.84, 0.74], 0.03, h)
        .build();
    },
  },  {
    name: 'sheep',
    stride: 1.0,
    length: 1.1,
    build() {
      const wool = col(0xe0d9c9);
      const dark = col(0x3a332c);
      return new Builder()
        .ellipsoid(0.31, 0.33, 0.5, 0, 0.7, 0, wool, 12)
        .legs(0.15, 0.5, 0.3, -0.3, 0.05, 0.04, dark, HOOF)
        .ellipsoid(0.1, 0.12, 0.18, 0, 0.84, 0.56, dark)
        .ellipsoid(0.12, 0.03, 0.05, 0, 0.9, 0.5, dark)
        .build();
    },
  },  {
    name: 'donkey',
    stride: 1.6,
    length: 1.7,
    build() {
      const c = col(0x8b8379);
      const l = col(0xcfc8bb);
      return new Builder()
        .ellipsoid(0.28, 0.33, 0.62, 0, 0.98, 0, c)
        .legs(0.16, 0.84, 0.42, -0.42, 0.075, 0.05, c, HOOF)
        .segment([0, 1.07, 0.48], [0, 1.42, 0.74], 0.13, 0.09, c)
        .ellipsoid(0.09, 0.12, 0.26, 0, 1.43, 0.94, c)
        .ellipsoid(0.07, 0.07, 0.07, 0, 1.36, 1.15, l)
        .segment([0.05, 1.52, 0.88], [0.09, 1.82, 0.84], 0.035, 0.02, c)
        .segment([-0.05, 1.52, 0.88], [-0.09, 1.82, 0.84], 0.035, 0.02, c)
        .segment([0, 1.08, -0.62], [0, 0.62, -0.72], 0.03, 0.02, c)
        .build();
    },
  },
];

/** GLSL injected into the animal material: diagonal-gait leg swing and a body bob. */
export const GAIT_VERTEX = /* glsl */ `
  if (aLeg > 0.5) {
    // Diagonal pairs move together: front-left with back-right, front-right with back-left.
    float legPhase = (aLeg < 1.5 || aLeg > 3.5) ? 0.0 : 3.14159265;
    float swing = sin(aGait.x + legPhase) * aGait.y * 0.5;
    float dy = transformed.y - aHip.x;
    float dz = transformed.z - aHip.y;
    transformed.y = aHip.x + dy * cos(swing) - dz * sin(swing);
    transformed.z = aHip.y + dy * sin(swing) + dz * cos(swing);
  } else {
    transformed.y += abs(sin(aGait.x)) * aGait.y * 0.035;
  }
`;
