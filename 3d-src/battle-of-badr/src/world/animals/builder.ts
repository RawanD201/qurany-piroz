/**
 * Procedural camels and horses for the columns, the camps and the caravan,
 * built from smooth primitives, facing +Z, standing on y = 0. Original models
 * (adapted from the builder in the sibling Thamud and Noah's Flood projects).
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

/** A one-humped camel (dromedary), ~2.2 m to the top of the head. White body: tinted per instance. */
function camel(loaded: boolean): BufferGeometry {
  const coat = col(0xffffff);
  const pad = col(0x8f8070);
  const b = new Builder()
    .ellipsoid(0.38, 0.43, 0.95, 0, 1.55, 0, coat, 16)
    .ellipsoid(0.27, 0.44, 0.42, 0, 1.96, -0.04, coat, 14)
    .legs(0.2, 1.32, 0.55, -0.6, 0.09, 0.05, coat, pad)
    .segment([0, 1.66, 0.74], [0, 1.42, 1.22], 0.21, 0.16, coat)
    .segment([0, 1.42, 1.22], [0, 1.66, 1.42], 0.16, 0.14, coat)
    .segment([0, 1.66, 1.42], [0, 2.08, 1.55], 0.14, 0.12, coat)
    .ellipsoid(0.12, 0.14, 0.33, 0, 2.1, 1.74, coat, 12)
    .ellipsoid(0.09, 0.09, 0.12, 0, 2.03, 2.0, coat, 8)
    .segment([0.06, 2.2, 1.62], [0.08, 2.29, 1.58], 0.025, 0.012, coat)
    .segment([-0.06, 2.2, 1.62], [-0.08, 2.29, 1.58], 0.025, 0.012, coat)
    .segment([0, 1.62, -0.9], [0, 1.05, -1.0], 0.035, 0.02, coat);
  if (loaded) {
    // Saddle bags and bundles of trade goods on both flanks.
    const goods = col(0xb79a76);
    const cloth = col(0x7d4a32);
    b.ellipsoid(0.24, 0.3, 0.5, 0.46, 1.56, 0.05, goods, 10)
      .ellipsoid(0.24, 0.3, 0.5, -0.46, 1.56, 0.05, goods, 10)
      .ellipsoid(0.36, 0.1, 0.4, 0, 2.2, -0.06, cloth, 10);
  }
  return b.build();
}

/** A horse, ~1.6 m at the withers. White body: tinted per instance. */
function horse(): BufferGeometry {
  const coat = col(0xffffff);
  const mane = col(0x2b2420);
  return new Builder()
    .ellipsoid(0.31, 0.37, 0.82, 0, 1.25, 0, coat, 14)
    .legs(0.16, 1.02, 0.52, -0.52, 0.075, 0.045, coat, HOOF)
    .segment([0, 1.36, 0.66], [0, 1.82, 1.0], 0.17, 0.1, coat)
    .ellipsoid(0.1, 0.12, 0.29, 0, 1.82, 1.2, coat, 10)
    .segment([0, 1.62, 0.78], [0, 1.98, 0.98], 0.05, 0.035, mane)
    .segment([0.05, 1.96, 1.06], [0.06, 2.1, 1.04], 0.025, 0.01, coat)
    .segment([-0.05, 1.96, 1.06], [-0.06, 2.1, 1.04], 0.025, 0.01, coat)
    .segment([0, 1.4, -0.78], [0, 0.82, -0.98], 0.07, 0.04, mane)
    .ellipsoid(0.3, 0.06, 0.32, 0, 1.6, 0.05, col(0x6b3d2a), 10)
    .build();
}

export const MOUNT_KINDS = {
  camel: { name: 'camel', stride: 2.2, length: 2.4, build: () => camel(false) },
  loadedCamel: { name: 'loaded-camel', stride: 2.2, length: 2.4, build: () => camel(true) },
  horse: { name: 'horse', stride: 2.0, length: 2.0, build: horse },
} as const satisfies Record<string, AnimalKind>;

/** GLSL injected into the animal material: diagonal-gait leg swing and a body bob. */
export const GAIT_VERTEX = /* glsl */ `
  if (aLeg > 0.5) {
    // Diagonal pairs move together: front-left with back-right, front-right with back-left.
    float legPhase = (aLeg < 1.5 || aLeg > 3.5) ? 0.0 : 3.14159265;
    #ifdef PACING
    // Camels pace: the two legs on the same side move together.
    legPhase = (aLeg < 1.5 || (aLeg > 2.5 && aLeg < 3.5)) ? 0.0 : 3.14159265;
    #endif
    float swing = sin(aGait.x + legPhase) * aGait.y * 0.5;
    float dy = transformed.y - aHip.x;
    float dz = transformed.z - aHip.y;
    transformed.y = aHip.x + dy * cos(swing) - dz * sin(swing);
    transformed.z = aHip.y + dy * sin(swing) + dz * cos(swing);
  } else {
    transformed.y += abs(sin(aGait.x)) * aGait.y * 0.035;
  }
`;
