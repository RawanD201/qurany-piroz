/**
 * Original procedural animals — dromedary camels (plain and loaded), cows
 * (fat and lean, for the king's dream) and sheep — described as smooth unions
 * of signed-distance primitives and meshed with Surface Nets at load time.
 *
 * Every vertex carries the leg it belongs to and that leg's hip and knee, so a
 * vertex shader can swing legs, bend knees and lower the head for grazing: the
 * animals are drawn as InstancedMeshes (one draw call per species) and animated
 * entirely on the GPU. Facing +Z, standing on y = 0.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { BEAST_SHAPES, type Shape } from '../../controls/solid/bodies';
import { surfaceNets } from './surfaceNets';
import type { SharedUniforms } from '../../core/uniforms';

type V3 = readonly [number, number, number];

/** Part ids: 0 body, 1..4 legs (FL, FR, HL, HR), 5 neck & head, 6 tail. */
interface Prim {
  kind: 'ell' | 'cap' | 'box';
  a: V3;
  /** ell: radii; cap: end point; box: half size. */
  b: V3;
  /** cap: radius at a and b; box: rounding. */
  r0: number;
  r1: number;
  color: number;
  part: number;
  /** Union smoothness (m). */
  k: number;
}

const ell = (c: V3, r: V3, color: number, part = 0, k = 0.08): Prim => ({ kind: 'ell', a: c, b: r, r0: 0, r1: 0, color, part, k });
const cap = (a: V3, b: V3, r0: number, r1: number, color: number, part = 0, k = 0.06): Prim => ({ kind: 'cap', a, b, r0, r1, color, part, k });
const box = (c: V3, h: V3, round: number, color: number, part = 0, k = 0.02): Prim => ({ kind: 'box', a: c, b: h, r0: round, r1: 0, color, part, k });

function primDist(p: Prim, x: number, y: number, z: number): number {
  if (p.kind === 'ell') {
    const dx = (x - p.a[0]) / p.b[0];
    const dy = (y - p.a[1]) / p.b[1];
    const dz = (z - p.a[2]) / p.b[2];
    const k0 = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const k1 = Math.sqrt((dx / p.b[0]) ** 2 + (dy / p.b[1]) ** 2 + (dz / p.b[2]) ** 2);
    return k1 > 0 ? (k0 * (k0 - 1)) / k1 : -Math.min(p.b[0], p.b[1], p.b[2]);
  }
  if (p.kind === 'cap') {
    const ax = p.a[0], ay = p.a[1], az = p.a[2];
    const bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az;
    const px = x - ax, py = y - ay, pz = z - az;
    const len2 = bx * bx + by * by + bz * bz;
    let t = len2 > 0 ? (px * bx + py * by + pz * bz) / len2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r0 + (p.r1 - p.r0) * t);
  }
  const qx = Math.abs(x - p.a[0]) - p.b[0] + p.r0;
  const qy = Math.abs(y - p.a[1]) - p.b[1] + p.r0;
  const qz = Math.abs(z - p.a[2]) - p.b[2] + p.r0;
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, qy, qz), 0) - p.r0;
}

function smin(a: number, b: number, k: number): number {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

interface LegDef {
  hip: V3;
  knee: V3;
  /** Phase offset of this leg in the gait cycle. */
  phase: number;
}

interface Species {
  prims: Prim[];
  legs: [LegDef, LegDef, LegDef, LegDef];
  /** Base of the neck (pivot for grazing). */
  neckBase: V3;
  /** Metres per gait cycle. */
  stride: number;
}

// ---------------------------------------------------------------------------
// Species
// ---------------------------------------------------------------------------

function legPrims(hip: V3, knee: V3, foot: V3, rHip: number, rKnee: number, rFoot: number, color: number, hoof: number, part: number, big = false): Prim[] {
  return [
    cap(hip, knee, rHip, rKnee, color, part, 0.05),
    cap(knee, foot, rKnee * 0.9, rFoot, color, part, 0.03),
    big ? ell([foot[0], 0.06, foot[2] + 0.04], [rFoot * 1.7, 0.06, rFoot * 2.0], hoof, part, 0.03) : cap([foot[0], 0.05, foot[2]], [foot[0], 0.0, foot[2] + 0.04], rFoot * 1.25, rFoot * 1.1, hoof, part, 0.02),
  ];
}

function camel(loaded: boolean): Species {
  const coat = 0xb88d5c;
  const dark = 0x94704a;
  const pad = 0x5a4632;
  const FX = 0.2;
  const HX = 0.19;
  const legs: Species['legs'] = [
    { hip: [FX, 1.38, 0.55], knee: [FX, 0.62, 0.6], phase: 0 },
    { hip: [-FX, 1.38, 0.55], knee: [-FX, 0.62, 0.6], phase: Math.PI },
    { hip: [HX, 1.36, -0.66], knee: [HX, 0.6, -0.78], phase: 0.25 },
    { hip: [-HX, 1.36, -0.66], knee: [-HX, 0.6, -0.78], phase: Math.PI + 0.25 },
  ];
  const prims: Prim[] = [
    ell([0, 1.5, -0.02], [0.4, 0.38, 0.86], coat, 0, 0.12),
    ell([0, 1.62, 0.42], [0.37, 0.36, 0.42], coat, 0, 0.14),
    ell([0, 1.42, -0.62], [0.34, 0.34, 0.4], coat, 0, 0.14),
    ell([0, 1.98, -0.08], [0.3, 0.36, 0.45], loaded ? dark : coat, 0, 0.18),
    cap([0, 1.72, 0.74], [0, 1.52, 1.12], 0.17, 0.13, coat, 5, 0.1),
    cap([0, 1.52, 1.12], [0, 1.82, 1.46], 0.13, 0.1, coat, 5, 0.08),
    cap([0, 1.82, 1.46], [0, 2.08, 1.58], 0.1, 0.095, coat, 5, 0.06),
    ell([0, 2.1, 1.72], [0.1, 0.11, 0.2], coat, 5, 0.06),
    ell([0, 2.04, 1.9], [0.075, 0.075, 0.1], dark, 5, 0.04),
    ell([0.06, 2.22, 1.64], [0.025, 0.04, 0.02], dark, 5, 0.02),
    ell([-0.06, 2.22, 1.64], [0.025, 0.04, 0.02], dark, 5, 0.02),
    cap([0, 1.48, -1.0], [0, 1.1, -1.08], 0.05, 0.03, dark, 6, 0.04),
    ...legPrims([FX, 1.38, 0.55], [FX, 0.62, 0.6], [FX, 0.08, 0.6], 0.12, 0.07, 0.06, coat, pad, 1, true),
    ...legPrims([-FX, 1.38, 0.55], [-FX, 0.62, 0.6], [-FX, 0.08, 0.6], 0.12, 0.07, 0.06, coat, pad, 2, true),
    ...legPrims([HX, 1.36, -0.66], [HX, 0.6, -0.78], [HX, 0.08, -0.72], 0.14, 0.07, 0.06, coat, pad, 3, true),
    ...legPrims([-HX, 1.36, -0.66], [-HX, 0.6, -0.78], [-HX, 0.08, -0.72], 0.14, 0.07, 0.06, coat, pad, 4, true),
  ];
  if (loaded) {
    prims.push(
      box([0, 2.18, -0.08], [0.5, 0.06, 0.5], 0.04, 0x7a3e2a, 0, 0.03),
      box([0.5, 1.72, -0.1], [0.16, 0.32, 0.36], 0.1, 0x6e5a3a, 0, 0.02),
      box([-0.5, 1.72, -0.1], [0.16, 0.32, 0.36], 0.1, 0x6a5236, 0, 0.02),
      ell([0, 2.34, -0.1], [0.3, 0.14, 0.3], 0x8a7650, 0, 0.04),
    );
  }
  return { prims, legs, neckBase: [0, 1.75, 0.7], stride: 2.6 };
}

function cow(fat: boolean): Species {
  const coat = fat ? 0x9a5a34 : 0x8a7058;
  const light = fat ? 0xe9d8bc : 0xb8a58a;
  const hoof = 0x2a221c;
  const horn = 0xe2d6bc;
  const bw = fat ? 0.42 : 0.27;
  const bh = fat ? 0.42 : 0.3;
  const FX = fat ? 0.19 : 0.15;
  const legs: Species['legs'] = [
    { hip: [FX, 1.0, 0.62], knee: [FX, 0.46, 0.64], phase: 0 },
    { hip: [-FX, 1.0, 0.62], knee: [-FX, 0.46, 0.64], phase: Math.PI },
    { hip: [FX, 1.04, -0.62], knee: [FX, 0.5, -0.7], phase: Math.PI + 0.15 },
    { hip: [-FX, 1.04, -0.62], knee: [-FX, 0.5, -0.7], phase: 0.15 },
  ];
  const prims: Prim[] = [
    ell([0, 1.12, 0], [bw, bh, 0.85], coat, 0, 0.14),
    ell([0, 1.12, 0.5], [bw * 0.96, bh * 1.05, 0.46], coat, 0, 0.14),
    ell([0, 1.12, -0.52], [bw * 0.95, bh * 0.98, 0.42], coat, 0, 0.14),
    ell([0, fat ? 0.82 : 0.9, 0.05], [bw * 0.8, 0.16, 0.55], light, 0, 0.12),
    cap([0, 1.18, 0.82], [0, 1.24, 1.12], fat ? 0.2 : 0.13, fat ? 0.15 : 0.1, coat, 5, 0.1),
    ell([0, 1.2, 1.3], [0.13, 0.15, 0.22], coat, 5, 0.06),
    ell([0, 1.1, 1.47], [0.1, 0.09, 0.09], light, 5, 0.05),
    cap([0.1, 1.35, 1.22], [0.24, 1.5, 1.14], 0.03, 0.012, horn, 5, 0.02),
    cap([-0.1, 1.35, 1.22], [-0.24, 1.5, 1.14], 0.03, 0.012, horn, 5, 0.02),
    ell([0.16, 1.3, 1.16], [0.07, 0.03, 0.04], coat, 5, 0.02),
    ell([-0.16, 1.3, 1.16], [0.07, 0.03, 0.04], coat, 5, 0.02),
    cap([0, 1.24, -0.92], [0, 0.6, -1.0], 0.035, 0.02, coat, 6, 0.04),
    ell([0, 0.58, -1.0], [0.05, 0.08, 0.05], 0x2e2620, 6, 0.03),
    ...legPrims([FX, 1.0, 0.62], [FX, 0.46, 0.64], [FX, 0.06, 0.64], fat ? 0.12 : 0.08, fat ? 0.065 : 0.05, 0.05, coat, hoof, 1),
    ...legPrims([-FX, 1.0, 0.62], [-FX, 0.46, 0.64], [-FX, 0.06, 0.64], fat ? 0.12 : 0.08, fat ? 0.065 : 0.05, 0.05, coat, hoof, 2),
    ...legPrims([FX, 1.04, -0.62], [FX, 0.5, -0.7], [FX, 0.06, -0.66], fat ? 0.15 : 0.09, fat ? 0.065 : 0.05, 0.05, coat, hoof, 3),
    ...legPrims([-FX, 1.04, -0.62], [-FX, 0.5, -0.7], [-FX, 0.06, -0.66], fat ? 0.15 : 0.09, fat ? 0.065 : 0.05, 0.05, coat, hoof, 4),
  ];
  if (fat) {
    prims.push(ell([0.3, 1.2, 0.1], [0.12, 0.2, 0.32], light, 0, 0.1));
  } else {
    // Hip bones, spine and ribs showing (12:43 "seven lean").
    prims.push(
      ell([0.2, 1.36, -0.6], [0.06, 0.06, 0.06], coat, 0, 0.05),
      ell([-0.2, 1.36, -0.6], [0.06, 0.06, 0.06], coat, 0, 0.05),
      cap([0, 1.43, -0.7], [0, 1.43, 0.6], 0.04, 0.04, coat, 0, 0.05),
    );
    for (let i = 0; i < 5; i++) {
      const z = 0.36 - i * 0.12;
      prims.push(cap([0.25, 1.28, z], [0.24, 0.95, z + 0.04], 0.018, 0.018, coat, 0, 0.035));
      prims.push(cap([-0.25, 1.28, z], [-0.24, 0.95, z + 0.04], 0.018, 0.018, coat, 0, 0.035));
    }
  }
  return { prims, legs, neckBase: [0, 1.2, 0.8], stride: 1.8 };
}

function sheep(): Species {
  const wool = 0xe0d8c6;
  const face = 0x3a332c;
  const hoof = 0x2a241f;
  const legs: Species['legs'] = [
    { hip: [0.13, 0.55, 0.3], knee: [0.13, 0.28, 0.31], phase: 0 },
    { hip: [-0.13, 0.55, 0.3], knee: [-0.13, 0.28, 0.31], phase: Math.PI },
    { hip: [0.13, 0.55, -0.3], knee: [0.13, 0.28, -0.32], phase: Math.PI },
    { hip: [-0.13, 0.55, -0.3], knee: [-0.13, 0.28, -0.32], phase: 0 },
  ];
  const prims: Prim[] = [
    ell([0, 0.7, 0], [0.3, 0.3, 0.48], wool, 0, 0.1),
    ell([0, 0.78, 0.2], [0.26, 0.25, 0.25], wool, 0, 0.1),
    cap([0, 0.8, 0.42], [0, 0.86, 0.55], 0.1, 0.08, wool, 5, 0.06),
    ell([0, 0.86, 0.64], [0.08, 0.1, 0.15], face, 5, 0.05),
    ell([0.09, 0.9, 0.58], [0.06, 0.02, 0.03], face, 5, 0.02),
    ell([-0.09, 0.9, 0.58], [0.06, 0.02, 0.03], face, 5, 0.02),
    ...legPrims([0.13, 0.55, 0.3], [0.13, 0.28, 0.31], [0.13, 0.05, 0.31], 0.05, 0.035, 0.03, face, hoof, 1),
    ...legPrims([-0.13, 0.55, 0.3], [-0.13, 0.28, 0.31], [-0.13, 0.05, 0.31], 0.05, 0.035, 0.03, face, hoof, 2),
    ...legPrims([0.13, 0.55, -0.3], [0.13, 0.28, -0.32], [0.13, 0.05, -0.31], 0.05, 0.035, 0.03, face, hoof, 3),
    ...legPrims([-0.13, 0.55, -0.3], [-0.13, 0.28, -0.32], [-0.13, 0.05, -0.31], 0.05, 0.035, 0.03, face, hoof, 4),
  ];
  return { prims, legs, neckBase: [0, 0.8, 0.4], stride: 0.95 };
}

export type SpeciesId = 'camel' | 'camelLoaded' | 'fatCow' | 'leanCow' | 'sheep';

/** How much room they take up: circles along the back, neck and head (see controls/solid/bodies). */
const SHAPES: Record<SpeciesId, Shape> = {
  camel: BEAST_SHAPES[0],
  camelLoaded: BEAST_SHAPES[5],
  fatCow: [[-0.6, 0.42], [0, 0.44], [0.6, 0.4], [1.2, 0.26]],
  leanCow: [[-0.65, 0.3], [0, 0.3], [0.6, 0.28], [1.2, 0.24]],
  sheep: BEAST_SHAPES[1],
};

const SPECIES: Record<SpeciesId, () => Species> = {
  camel: () => camel(false),
  camelLoaded: () => camel(true),
  fatCow: () => cow(true),
  leanCow: () => cow(false),
  sheep,
};

// ---------------------------------------------------------------------------
// Meshing
// ---------------------------------------------------------------------------

const geoCache = new Map<string, BufferGeometry>();

export function animalGeometry(id: SpeciesId, cell: number): BufferGeometry {
  const key = `${id}:${cell}`;
  const cached = geoCache.get(key);
  if (cached) return cached;
  const sp = SPECIES[id]();
  const prims = sp.prims;
  const sdf = (x: number, y: number, z: number): number => {
    let d = 1e9;
    for (const p of prims) d = smin(d, primDist(p, x, y, z), p.k);
    return d;
  };
  // Bounds.
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const p of prims) {
    const ext = p.kind === 'ell' ? Math.max(...p.b) : p.kind === 'cap' ? Math.max(p.r0, p.r1) : Math.max(...p.b) + p.r0;
    const pts = p.kind === 'cap' ? [p.a, p.b] : [p.a];
    for (const q of pts) {
      x0 = Math.min(x0, q[0] - ext); x1 = Math.max(x1, q[0] + ext);
      y0 = Math.min(y0, q[1] - ext); y1 = Math.max(y1, q[1] + ext);
      z0 = Math.min(z0, q[2] - ext); z1 = Math.max(z1, q[2] + ext);
    }
  }
  const m = cell * 2;
  const min: [number, number, number] = [x0 - m, Math.max(-0.05, y0 - m), z0 - m];
  const size: [number, number, number] = [Math.ceil((x1 - x0 + 2 * m) / cell) + 1, Math.ceil((y1 - min[1] + m) / cell) + 1, Math.ceil((z1 - z0 + 2 * m) / cell) + 1];
  const mesh = surfaceNets({ min, size, cell }, sdf);
  const pos = mesh.positions;
  const n = pos.length / 3;
  const normals = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  const aLeg = new Float32Array(n);
  const aHip = new Float32Array(n * 2);
  const aKnee = new Float32Array(n * 2);
  const aLegPhase = new Float32Array(n);
  const eps = cell * 0.5;
  const c = new Color();
  const tmp = new Color();
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    const gx = sdf(x + eps, y, z) - sdf(x - eps, y, z);
    const gy = sdf(x, y + eps, z) - sdf(x, y - eps, z);
    const gz = sdf(x, y, z + eps) - sdf(x, y, z - eps);
    const gl = Math.hypot(gx, gy, gz) || 1;
    normals.set([gx / gl, gy / gl, gz / gl], v * 3);
    // Colour: weighted by closeness to each primitive; part: the nearest primitive.
    let best = Infinity;
    let part = 0;
    let wsum = 0;
    c.setRGB(0, 0, 0);
    for (const p of prims) {
      const d = primDist(p, x, y, z);
      if (d < best) {
        best = d;
        part = p.part;
      }
      const w = Math.exp(-Math.max(0, d) / 0.03);
      tmp.setHex(p.color);
      c.r += tmp.r * w;
      c.g += tmp.g * w;
      c.b += tmp.b * w;
      wsum += w;
    }
    if (wsum > 0) c.multiplyScalar(1 / wsum);
    // Slightly darker underside and lower legs.
    const shade = 0.82 + 0.18 * Math.min(1, Math.max(0, (y - 0.2) / 1.2));
    colors.set([c.r * shade, c.g * shade, c.b * shade], v * 3);
    aLeg[v] = part;
    if (part >= 1 && part <= 4) {
      const L = sp.legs[part - 1];
      aHip.set([L.hip[1], L.hip[2]], v * 2);
      aKnee.set([L.knee[1], L.knee[2]], v * 2);
      aLegPhase[v] = L.phase;
    } else {
      aHip.set([sp.neckBase[1], sp.neckBase[2]], v * 2);
      aKnee.set([0, 0], v * 2);
      aLegPhase[v] = 0;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(normals, 3));
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.setAttribute('aLeg', new BufferAttribute(aLeg, 1));
  g.setAttribute('aHip', new BufferAttribute(aHip, 2));
  g.setAttribute('aKnee', new BufferAttribute(aKnee, 2));
  g.setAttribute('aLegPhase', new BufferAttribute(aLegPhase, 1));
  g.setIndex(new BufferAttribute(mesh.indices, 1));
  g.computeBoundingSphere();
  g.userData.stride = sp.stride;
  geoCache.set(key, g);
  return g;
}

export function disposeAnimalGeometries(): void {
  for (const g of geoCache.values()) g.dispose();
  geoCache.clear();
}

// ---------------------------------------------------------------------------
// Herd: an instanced group of one species with a GPU gait
// ---------------------------------------------------------------------------

const GAIT_VERTEX = /* glsl */ `
  float jjSwing = sin(aGait.x + aLegPhase) * aGait.y;
  if (aLeg > 0.5 && aLeg < 4.5) {
    // Knee bends backward on the forward swing; then the whole leg swings at the hip.
    float bend = max(0.0, sin(aGait.x + aLegPhase + 1.3)) * aGait.y * 0.8;
    if (transformed.y < aKnee.x) {
      float dy = transformed.y - aKnee.x;
      float dz = transformed.z - aKnee.y;
      transformed.y = aKnee.x + dy * cos(bend) - dz * sin(bend);
      transformed.z = aKnee.y + dy * sin(bend) + dz * cos(bend);
    }
    float sw = -jjSwing * 0.42;
    float hy = transformed.y - aHip.x;
    float hz = transformed.z - aHip.y;
    transformed.y = aHip.x + hy * cos(sw) - hz * sin(sw);
    transformed.z = aHip.y + hy * sin(sw) + hz * cos(sw);
  } else if (aLeg > 4.5 && aLeg < 5.5) {
    // Neck and head: graze (lower toward the ground) and nod while walking.
    float g = aGraze * 1.05 + sin(aGait.x * 2.0) * 0.05 * aGait.y + sin(uTime * 1.7 + aGait.z * 9.0) * 0.03 * aGraze;
    float hy = transformed.y - aHip.x;
    float hz = transformed.z - aHip.y;
    transformed.y = aHip.x + hy * cos(g) - hz * sin(g);
    transformed.z = aHip.y + hy * sin(g) + hz * cos(g);
  } else if (aLeg > 5.5) {
    transformed.x += sin(uTime * 2.3 + aGait.z * 7.0) * 0.06 * (aHip.x - transformed.y);
  }
  transformed.y += abs(cos(aGait.x)) * aGait.y * 0.04;
`;

export interface HerdOptions {
  species: SpeciesId;
  count: number;
  cell: number;
  uniforms: SharedUniforms;
  shadows: boolean;
  /** Emissive glow colour for highlighting (dream symbols). */
  glow?: number;
}

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpP = new Vector3();
const tmpS = new Vector3();
const UP = new Vector3(0, 1, 0);

export class Herd {
  readonly mesh: InstancedMesh;
  readonly stride: number;
  private readonly gait: InstancedBufferAttribute;
  private readonly fade: InstancedBufferAttribute;
  private readonly graze: InstancedBufferAttribute;
  private readonly glow: InstancedBufferAttribute;
  private readonly mat: MeshStandardMaterial;
  readonly count: number;
  readonly shape: Shape;
  /** How high they reach, for a scale of 1. */
  readonly tall: number;
  /** Where each one stands: x, y, z, yaw, scale, fade. */
  readonly at: Float32Array;

  constructor(o: HerdOptions) {
    this.shape = SHAPES[o.species];
    this.tall = { camel: 2.4, camelLoaded: 2.4, fatCow: 1.6, leanCow: 1.6, sheep: 1.1 }[o.species];
    this.at = new Float32Array(o.count * 6);
    const base = animalGeometry(o.species, o.cell);
    // Instanced attributes live on a lightweight clone sharing the vertex buffers.
    const g = new BufferGeometry();
    for (const name of Object.keys(base.attributes)) g.setAttribute(name, base.getAttribute(name));
    g.setIndex(base.getIndex());
    g.boundingSphere = base.boundingSphere?.clone() ?? null;
    this.stride = base.userData.stride as number;
    this.count = o.count;
    this.gait = new InstancedBufferAttribute(new Float32Array(o.count * 3), 3);
    this.fade = new InstancedBufferAttribute(new Float32Array(o.count).fill(1), 1);
    this.graze = new InstancedBufferAttribute(new Float32Array(o.count), 1);
    this.glow = new InstancedBufferAttribute(new Float32Array(o.count), 1);
    for (const a of [this.gait, this.fade, this.graze, this.glow]) a.setUsage(DynamicDrawUsage);
    g.setAttribute('aGait', this.gait);
    g.setAttribute('aFade', this.fade);
    g.setAttribute('aGraze', this.graze);
    g.setAttribute('aGlow', this.glow);

    const glowCol = new Color().setHex(o.glow ?? 0xffe6a8);
    const U = o.uniforms;
    this.mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
    this.mat.customProgramCacheKey = () => 'jj-herd';
    this.mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uTime = U.uTime;
      shader.uniforms.uDream = U.uDream;
      shader.uniforms.uGlowColor = { value: glowCol };
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aLeg; attribute vec2 aHip; attribute vec2 aKnee; attribute float aLegPhase;
attribute vec3 aGait; attribute float aFade; attribute float aGraze; attribute float aGlow;
uniform float uTime;
varying float vFade; varying float vGlow; varying vec3 vLocal;`,
        )
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFade = aFade;\nvGlow = aGlow;\nvLocal = position;\n${GAIT_VERTEX}`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade; varying float vGlow; varying vec3 vLocal;\nuniform vec3 uGlowColor;\nuniform float uDream;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
float jjD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (jjD > vFade) discard;`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
{
  vec3 jjV = normalize(vViewPosition);
  float jjR = pow(1.0 - abs(dot(normalize(normal), jjV)), 2.5);
  totalEmissiveRadiance += uGlowColor * (jjR * 0.75 + 0.05) * vGlow;
  totalEmissiveRadiance += diffuseColor.rgb * uDream * 0.3;
}`,
        );
    };
    this.mesh = new InstancedMesh(g, this.mat, o.count);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.castShadow = o.shadows;
    this.mesh.receiveShadow = o.shadows;
    this.mesh.frustumCulled = false;
    this.mesh.name = `herd-${o.species}`;
  }

  /** Place animal i. `phase` in radians of the gait cycle, `amount` 0..1 of walking. */
  set(i: number, x: number, y: number, z: number, yaw: number, scale: number, phase: number, amount: number, fade: number, graze = 0, glow = 0): void {
    tmpQ.setFromAxisAngle(UP, yaw);
    tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS.set(scale, scale, scale));
    this.mesh.setMatrixAt(i, tmpM);
    this.at.set([x, y, z, yaw, scale, fade], i * 6);
    this.gait.setXYZ(i, phase, amount, i * 0.37);
    this.fade.setX(i, fade);
    this.graze.setX(i, graze);
    this.glow.setX(i, glow);
  }

  commit(): void {
    this.mesh.instanceMatrix.needsUpdate = true;
    this.gait.needsUpdate = true;
    this.fade.needsUpdate = true;
    this.graze.needsUpdate = true;
    this.glow.needsUpdate = true;
  }

  dispose(): void {
    this.mat.dispose();
    this.mesh.geometry.dispose();
    this.mesh.removeFromParent();
  }
}
